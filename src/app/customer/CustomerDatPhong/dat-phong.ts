import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-customer-dat-phong',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dat-phong.html',
  styleUrl: './dat-phong.css'
})
export class CustomerDatPhong implements OnInit {
  rooms: any[] = [];
  loading = false;
  errorMessage = '';
  activeFloor = 'all';
  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly roomsApi   = 'http://ntathu.runasp.net/api/User/available-rooms';
  private readonly bookingApi = 'http://ntathu.runasp.net/api/User/create-booking';
  private readonly infoApi    = 'http://ntathu.runasp.net/api/User/my-info';

  selectedRoom: any = null;
  customerInfo: any = null;
  bookingType = 'overnight';
  checkIn  = '';
  checkOut = '';
  voucherCode = '';
  paymentMethod = 'cash';
  submitting = false;
  successMsg = '';
  errorMsg = '';
  showForm = false;

  readonly paymentMethods = [
    { value: 'cash',     label: 'Tiền mặt',         icon: 'fa-money-bill-wave' },
    { value: 'card',     label: 'Thẻ ngân hàng',    icon: 'fa-credit-card' },
    { value: 'transfer', label: 'Chuyển khoản',     icon: 'fa-building-columns' },
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadRooms();
      this.loadCustomerInfo();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  loadCustomerInfo(): void {
    this.http.get<any>(this.infoApi, { headers: this.getHeaders() }).subscribe({
      next: (data) => { this.customerInfo = data; this.cdr.detectChanges(); },
      error: () => {}
    });
  }

  loadRooms(): void {
    this.loading = true;
    this.http.get<any[]>(this.roomsApi, { headers: this.getHeaders() }).subscribe({
      next: (data) => { this.rooms = data || []; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; this.errorMessage = 'Không thể tải danh sách phòng.'; this.cdr.detectChanges(); }
    });
  }

  get floors(): number[] {
    return [...new Set(this.rooms.map(r => r.Floor))].sort((a, b) => a - b);
  }

  get filteredRooms(): any[] {
    if (this.activeFloor === 'all') return this.rooms;
    return this.rooms.filter(r => r.Floor === Number(this.activeFloor));
  }

  countByFloor(floor: number): number {
    return this.rooms.filter(r => r.Floor === floor).length;
  }

  selectRoom(room: any): void {
    this.selectedRoom = room;
    this.successMsg = ''; this.errorMsg = '';
    this.checkIn = ''; this.checkOut = ''; this.voucherCode = '';
    this.showForm = true;
    this.cdr.detectChanges();
  }

  closeForm(): void {
    this.showForm = false;
    this.selectedRoom = null;
    this.successMsg = ''; this.errorMsg = '';
  }

  getRoomImage(typeName: string | null): string {
    const name = (typeName || '').toLowerCase();
    if (name.includes('luxury'))   return '/assets/images/room-luxury.jpg';
    if (name.includes('superior')) return '/assets/images/room-superior.jpg';
    return '/assets/images/room-standard.jpg';
  }

  get estimatedPrice(): number {
    if (!this.selectedRoom || !this.checkIn || !this.checkOut) return 0;
    const inT  = new Date(this.checkIn).getTime();
    const outT = new Date(this.checkOut).getTime();
    if (outT <= inT) return 0;
    if (this.bookingType === 'hourly') {
      return Math.ceil((outT - inT) / 3600000) * Number(this.selectedRoom.PricePerHour);
    }
    return Math.ceil((outT - inT) / 86400000) * Number(this.selectedRoom.PricePerNight);
  }

  formatMoney(v: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(v || 0)) + 'đ';
  }

  get minDateTime(): string {
    const now = new Date();
    now.setSeconds(0, 0);
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  onCheckInChange(): void {
    // Nếu user gõ tay hoặc browser trả về giá trị quá khứ → reset về hiện tại
    if (this.checkIn && new Date(this.checkIn) < new Date()) {
      this.checkIn = this.minDateTime;
    }
    // Check-out phải sau check-in
    if (this.checkOut && this.checkIn && new Date(this.checkOut) <= new Date(this.checkIn)) {
      this.checkOut = '';
    }
  }

  onCheckOutChange(): void {
    if (this.checkOut && this.checkIn && new Date(this.checkOut) <= new Date(this.checkIn)) {
      this.checkOut = '';
      this.errorMsg = 'Check-out phải sau check-in.';
    } else {
      this.errorMsg = '';
    }
  }

  submit(): void {
    this.errorMsg = ''; this.successMsg = '';
    if (!this.checkIn || !this.checkOut) { this.errorMsg = 'Vui lòng nhập thời gian check-in và check-out.'; return; }
    if (new Date(this.checkIn) < new Date()) { this.errorMsg = 'Thời gian check-in không thể là thời điểm đã qua.'; return; }
    if (new Date(this.checkIn) >= new Date(this.checkOut)) { this.errorMsg = 'Check-out phải sau check-in.'; return; }

    this.submitting = true;
    this.http.post<any>(this.bookingApi, {
      RoomID: this.selectedRoom.RoomID,
      BookingType: this.bookingType,
      ExpectedCheckInTime: this.checkIn,
      ExpectedCheckOutTime: this.checkOut,
      VoucherCode: this.voucherCode || null
    }, { headers: this.getHeaders() }).subscribe({
      next: (res) => {
        this.submitting = false;
        this.successMsg = res.message;
        this.loadRooms();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.submitting = false;
        this.errorMsg = err.error?.message || 'Đặt phòng thất bại.';
        this.cdr.detectChanges();
      }
    });
  }
}
