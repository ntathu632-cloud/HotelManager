import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-customer-hang-thanh-vien',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hang-thanh-vien.html',
  styleUrl: './hang-thanh-vien.css'
})
export class CustomerHangThanhVien implements OnInit {
  data: any = null;
  loading = false;
  errorMessage = '';
  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly api = 'http://ntathu.runasp.net/api/User/my-rank';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadRank();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  loadRank(): void {
    this.loading = true;
    this.errorMessage = '';
    this.http.get<any>(this.api, { headers: this.getHeaders() }).subscribe({
      next: (res) => {
        this.data = res;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Không thể tải thông tin hạng thành viên.';
        this.cdr.detectChanges();
      }
    });
  }

  formatMoney(v: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(v || 0)) + 'đ';
  }

  // % tiến trình đến rank tiếp theo (dựa theo số lần ở)
  getVisitProgress(): number {
    if (!this.data?.NextRank) return 100;
    const from = this.data.CurrentRank?.MinVisit ?? 0;
    const to   = this.data.NextRank.MinVisit;
    const cur  = this.data.VisitCount;
    if (to === from) return 100;
    return Math.min(100, Math.round(((cur - from) / (to - from)) * 100));
  }

  getSpentProgress(): number {
    if (!this.data?.NextRank) return 100;
    const from = Number(this.data.CurrentRank?.MinSpent ?? 0);
    const to   = Number(this.data.NextRank.MinSpent);
    const cur  = Number(this.data.TotalSpent);
    if (to === from) return 100;
    return Math.min(100, Math.round(((cur - from) / (to - from)) * 100));
  }

  isCurrentRank(rank: any): boolean {
    return rank.RankID === this.data?.CurrentRank?.RankID;
  }

  isAchieved(rank: any): boolean {
    return this.data?.VisitCount >= rank.MinVisit && Number(this.data?.TotalSpent) >= Number(rank.MinSpent);
  }
}
