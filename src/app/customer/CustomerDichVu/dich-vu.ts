import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-customer-dich-vu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dich-vu.html',
  styleUrl: './dich-vu.css'
})
export class CustomerDichVu implements OnInit {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private cdr  = inject(ChangeDetectorRef);

  services: any[] = [];
  loading = true;
  activeBooking: any = null;
  checkingBooking = true;

  quantities: Record<number, number> = {};
  submitting: Record<number, boolean> = {};
  successMsg: Record<number, string> = {};
  errorMsg: Record<number, string> = {};

  private readonly serviceApi      = 'http://ntathu.runasp.net/api/User/services';
  private readonly activeBookingApi = 'http://ntathu.runasp.net/api/User/active-booking';
  private readonly orderApi        = 'http://ntathu.runasp.net/api/User/order-service';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadActiveBooking();
      this.loadServices();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  loadActiveBooking(): void {
    this.http.get<any>(this.activeBookingApi, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        this.activeBooking = data.hasActiveBooking ? data : null;
        this.checkingBooking = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.activeBooking = null;
        this.checkingBooking = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadServices(): void {
    this.http.get<any[]>(this.serviceApi, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        this.services = data || [];
        this.services.forEach(s => { this.quantities[s.ServiceID] = 1; });
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getQty(serviceId: number): number {
    return this.quantities[serviceId] ?? 1;
  }

  changeQty(serviceId: number, delta: number): void {
    const current = this.quantities[serviceId] ?? 1;
    this.quantities[serviceId] = Math.max(1, current + delta);
  }

  order(service: any): void {
    if (!this.activeBooking) return;
    const sid = service.ServiceID;
    this.submitting[sid] = true;
    this.successMsg[sid] = '';
    this.errorMsg[sid] = '';

    this.http.post<any>(this.orderApi, {
      BookingID: this.activeBooking.bookingId,
      ServiceID: sid,
      Quantity: this.quantities[sid] ?? 1
    }, { headers: this.getHeaders() }).subscribe({
      next: (res) => {
        this.submitting[sid] = false;
        this.successMsg[sid] = res.message;
        this.quantities[sid] = 1;
        this.cdr.detectChanges();
        this.loadServices();
      },
      error: (err) => {
        this.submitting[sid] = false;
        this.errorMsg[sid] = err.error?.message || 'Đặt dịch vụ thất bại.';
        this.cdr.detectChanges();
      }
    });
  }

  formatMoney(amount: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  }

  getServiceIcon(name: string): string {
    const n = (name || '').toLowerCase();
    if (n.includes('spa') || n.includes('massage')) return 'fa-spa';
    if (n.includes('ăn') || n.includes('bữa') || n.includes('thức')) return 'fa-utensils';
    if (n.includes('bar') || n.includes('rượu') || n.includes('bia') || n.includes('nước')) return 'fa-martini-glass';
    if (n.includes('xe') || n.includes('đưa') || n.includes('đón')) return 'fa-car';
    if (n.includes('gym') || n.includes('tập')) return 'fa-dumbbell';
    if (n.includes('giặt') || n.includes('sấy')) return 'fa-shirt';
    if (n.includes('phòng hội') || n.includes('họp')) return 'fa-person-chalkboard';
    if (n.includes('bể') || n.includes('hồ bơi')) return 'fa-water-ladder';
    return 'fa-concierge-bell';
  }
}
