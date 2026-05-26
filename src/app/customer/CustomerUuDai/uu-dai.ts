import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-customer-uu-dai',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './uu-dai.html',
  styleUrl: './uu-dai.css'
})
export class CustomerUuDai implements OnInit {
  vouchers: any[] = [];
  loading = false;
  errorMessage = '';
  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly api = 'http://ntathu.runasp.net/api/User/my-vouchers';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadVouchers();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  loadVouchers(): void {
    this.loading = true;
    this.errorMessage = '';
    this.http.get<any[]>(this.api, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        this.vouchers = data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Không thể tải ưu đãi.';
        this.cdr.detectChanges();
      }
    });
  }

  copiedCode = '';

  formatDate(d: string | Date | null): string {
    if (!d) return 'Không giới hạn';
    return new Date(d).toLocaleDateString('vi-VN');
  }

  formatDiscount(v: any): string {
    if (v.DiscountType === 'percent') return `-${v.DiscountValue}%`;
    return `-${new Intl.NumberFormat('vi-VN').format(Number(v.DiscountValue))}đ`;
  }

  formatMoney(v: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(v || 0)) + 'đ';
  }

  copyCode(code: string): void {
    navigator.clipboard.writeText(code).then(() => {
      this.copiedCode = code;
      this.cdr.detectChanges();
      setTimeout(() => { this.copiedCode = ''; this.cdr.detectChanges(); }, 2000);
    });
  }
}
