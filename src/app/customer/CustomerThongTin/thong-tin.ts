import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-customer-thong-tin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './thong-tin.html',
  styleUrl: './thong-tin.css'
})
export class CustomerThongTin implements OnInit {
  info: any = null;
  loading = false;
  errorMessage = '';
  rankName = '';

  pwOld = '';
  pwNew = '';
  pwConfirm = '';
  pwLoading = false;
  pwSuccess = '';
  pwError = '';

  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly api   = 'http://ntathu.runasp.net/api/User/my-info';
  private readonly pwApi = 'http://ntathu.runasp.net/api/User/change-password';

  private readonly rankApi = 'http://ntathu.runasp.net/api/User/my-rank';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.rankName = sessionStorage.getItem('user_rank') || '';
      if (!this.rankName) {
        this.http.get<any>(this.rankApi, { headers: this.getHeaders() }).subscribe({
          next: (d) => {
            this.rankName = d?.RankName || d?.rankName || '';
            if (this.rankName) sessionStorage.setItem('user_rank', this.rankName);
            this.cdr.detectChanges();
          }
        });
      }
      this.loadInfo();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  loadInfo(): void {
    this.loading = true;
    this.errorMessage = '';
    this.http.get<any>(this.api, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        this.info = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Không thể tải thông tin.';
        this.cdr.detectChanges();
      }
    });
  }

  get loginUsername(): string {
    if (!isPlatformBrowser(this.platformId)) return '';
    const token = localStorage.getItem('token');
    if (!token) return '';
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload['unique_name']
        || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name']
        || payload['name']
        || '';
    } catch { return ''; }
  }

  formatDate(d: string | Date | null): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('vi-VN');
  }

  formatMoney(v: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(v || 0)) + 'đ';
  }

  submitChangePassword(): void {
    this.pwSuccess = ''; this.pwError = '';
    if (!this.pwOld || !this.pwNew || !this.pwConfirm) {
      this.pwError = 'Vui lòng điền đầy đủ các trường.'; return;
    }
    if (this.pwNew !== this.pwConfirm) {
      this.pwError = 'Mật khẩu mới không khớp.'; return;
    }
    this.pwLoading = true;
    const token = localStorage.getItem('token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    this.http.put<any>(this.pwApi, { OldPassword: this.pwOld, NewPassword: this.pwNew }, { headers }).subscribe({
      next: (res) => {
        this.pwLoading = false;
        this.pwSuccess = res.message || 'Đổi mật khẩu thành công.';
        this.pwOld = ''; this.pwNew = ''; this.pwConfirm = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.pwLoading = false;
        this.pwError = err.error?.message || 'Đổi mật khẩu thất bại.';
        this.cdr.detectChanges();
      }
    });
  }
}
