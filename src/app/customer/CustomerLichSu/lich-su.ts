import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-customer-lich-su',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lich-su.html',
  styleUrl: './lich-su.css'
})
export class CustomerLichSu implements OnInit {
  bookings: any[] = [];
  loading = false;
  errorMessage = '';
  activeFilter = 'all';
  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  readonly filters = [
    { key: 'all',       label: 'Tất cả' },
    { key: 'active',    label: 'Đang ở' },
    { key: 'reserved',  label: 'Đã đặt' },
    { key: 'completed', label: 'Đã hoàn tất' },
    { key: 'cancelled', label: 'Đã hủy' }
  ];

  get filteredBookings(): any[] {
    if (this.activeFilter === 'all') return this.bookings;
    return this.bookings.filter(b => b.StatusRoom?.toLowerCase() === this.activeFilter);
  }

  setFilter(key: string): void {
    this.activeFilter = key;
  }

  countByStatus(key: string): number {
    if (key === 'all') return this.bookings.length;
    return this.bookings.filter(b => b.StatusRoom?.toLowerCase() === key).length;
  }

  private readonly api        = 'http://ntathu.runasp.net/api/User/my-bookings';
  private readonly invoiceApi = 'http://ntathu.runasp.net/api/User/my-invoice';
  private readonly reviewApi  = 'http://ntathu.runasp.net/api/User/submit-review';
  private readonly myReviews  = 'http://ntathu.runasp.net/api/User/my-reviews';

  showModal = false;
  modalLoading = false;
  modalData: any = null;

  reviews: { [bookingId: number]: any } = {};
  reviewRating = 0;
  reviewComment = '';
  reviewLoading = false;
  reviewSuccess = '';
  reviewError = '';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadBookings();
      this.loadMyReviews();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  loadBookings(): void {
    this.loading = true;
    this.errorMessage = '';
    this.http.get<any[]>(this.api, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        this.bookings = data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.status === 404 ? 'Bạn chưa có lịch sử đặt phòng.' : 'Không thể tải dữ liệu.';
        this.cdr.detectChanges();
      }
    });
  }

  getStatusLabel(s: string): string {
    const map: any = {
      active: 'Đang ở',
      completed: 'Đã hoàn tất',
      reserved: 'Đã đặt',
      cancelled: 'Đã hủy'
    };
    return map[s?.toLowerCase()] || s;
  }

  getStatusClass(s: string): string {
    const map: any = {
      active: 'status-active',
      completed: 'status-done',
      reserved: 'status-reserved',
      cancelled: 'status-cancelled'
    };
    return map[s?.toLowerCase()] || '';
  }

  formatDate(d: string | Date | null): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('vi-VN');
  }

  formatMoney(v: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(v || 0)) + 'đ';
  }

  loadMyReviews(): void {
    this.http.get<any[]>(this.myReviews, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        (data || []).forEach(r => this.reviews[r.BookingID] = r);
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  stars = [1, 2, 3, 4, 5];

  setRating(n: number): void { this.reviewRating = n; }

  submitReview(bookingId: number): void {
    if (this.reviewRating === 0) { this.reviewError = 'Vui lòng chọn số sao.'; return; }
    this.reviewLoading = true; this.reviewSuccess = ''; this.reviewError = '';
    this.http.post<any>(this.reviewApi,
      { BookingID: bookingId, Rating: this.reviewRating, Comment: this.reviewComment },
      { headers: this.getHeaders() }
    ).subscribe({
      next: (res) => {
        this.reviewLoading = false;
        this.reviewSuccess = res.message;
        this.reviews[bookingId] = { BookingID: bookingId, Rating: this.reviewRating, Comment: this.reviewComment };
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.reviewLoading = false;
        this.reviewError = err.error?.message || 'Gửi đánh giá thất bại.';
        this.cdr.detectChanges();
      }
    });
  }

  openDetail(bookingId: number): void {
    this.showModal = true;
    this.modalLoading = true;
    this.modalData = null;
    this.http.get<any>(`${this.invoiceApi}/${bookingId}`, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        this.modalData = data;
        this.modalLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.modalLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  closeModal(): void {
    this.showModal = false;
    this.modalData = null;
    this.reviewRating = 0;
    this.reviewComment = '';
    this.reviewSuccess = '';
    this.reviewError = '';
  }
}
