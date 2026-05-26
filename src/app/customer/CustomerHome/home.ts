import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-customer-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class CustomerHome implements OnInit {
  info: any = null;
  loading = false;
  activeBookings: any[] = [];
  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly api        = 'http://ntathu.runasp.net/api/User/my-info';
  private readonly bookingApi = 'http://ntathu.runasp.net/api/User/my-bookings';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadInfo();
      this.loadActiveBookings();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  loadInfo(): void {
    this.loading = true;
    this.http.get<any>(this.api, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        this.info = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadActiveBookings(): void {
    this.http.get<any[]>(this.bookingApi, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        this.activeBookings = (data || []).filter(b =>
          b.StatusRoom?.toLowerCase() === 'active' ||
          b.StatusRoom?.toLowerCase() === 'reserved'
        ).slice(0, 3);
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  formatDate(d: string | Date | null): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('vi-VN');
  }

  getStatusLabel(s: string): string {
    const map: any = { active: 'Đang ở', reserved: 'Đã đặt' };
    return map[s?.toLowerCase()] || s;
  }

  getStatusClass(s: string): string {
    return s?.toLowerCase() === 'active' ? 'sb-active' : 'sb-reserved';
  }

  get todayDate(): string {
    return new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  get greeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Chào buổi sáng';
    if (h < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }

  getSegmentLabel(s: string): string {
    const map: any = { new: 'Thành viên mới', loyal: 'Khách thân thiết', vip: 'VIP' };
    return map[s] || s;
  }

  getSegmentIcon(s: string): string {
    const map: any = { new: 'fa-star', loyal: 'fa-heart', vip: 'fa-crown' };
    return map[s] || 'fa-medal';
  }

  formatMoney(v: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(v || 0)) + 'đ';
  }
}
