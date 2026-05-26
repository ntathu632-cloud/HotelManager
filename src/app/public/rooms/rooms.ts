import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './rooms.html',
  styleUrl: './rooms.css'
})
export class RoomsPage implements OnInit {
  private http       = inject(HttpClient);
  private auth       = inject(AuthService);
  private router     = inject(Router);
  private route      = inject(ActivatedRoute);
  private cdr        = inject(ChangeDetectorRef);
  private platformId = inject(PLATFORM_ID);

  private readonly roomsApi    = 'http://ntathu.runasp.net/api/User/all-rooms';
  private readonly vouchersApi = 'http://ntathu.runasp.net/api/User/my-vouchers';
  private readonly servicesApi = 'http://ntathu.runasp.net/api/User/services';
  private readonly bookingApi  = 'http://ntathu.runasp.net/api/User/create-booking';
  private readonly svcOrderApi = 'http://ntathu.runasp.net/api/User/add-service-to-booking';

  isEmbedded      = false;
  rooms: any[]    = [];
  loadingRooms    = true;
  activeFloor: string | number = 'all';
  filterCat       = 'all';

  checkIn  = '';
  checkOut = '';
  guests   = 1;

  // Detail modal
  detailRoom: any = null;

  // Booking modal
  selectedRoom:     any    = null;
  bookingType       = 'overnight';
  bookingIn         = '';
  bookingOut        = '';
  vouchers:         any[]  = [];
  selectedVoucher:  any    = null;
  services:         any[]  = [];
  selectedServices: Record<number, number> = {};
  submitting        = false;
  bookingSuccess    = '';
  bookingError      = '';
  loadingVouchers   = false;
  loadingServices   = false;

  private readonly catDetails: Record<string, { area: string; desc: string; amenities: string[] }> = {
    Standard: {
      area: '25m²',
      desc: 'Không gian ấm cúng, tiện nghi đầy đủ. Lựa chọn hoàn hảo cho những chuyến đi ngắn ngày tiết kiệm.',
      amenities: ['WiFi tốc độ cao', 'Smart TV 43"', 'Minibar', 'Phòng tắm riêng', 'Điều hòa trung tâm', 'Két an toàn']
    },
    Superior: {
      area: '35m²',
      desc: 'Rộng rãi hơn với nội thất sang trọng và tầm nhìn đẹp. Lý tưởng cho cặp đôi và gia đình nhỏ.',
      amenities: ['Smart TV 50"', 'Ban công riêng', 'Bồn tắm đứng', 'View thành phố', 'WiFi tốc độ cao', 'Minibar cao cấp']
    },
    Luxury: {
      area: '60m²',
      desc: 'Đỉnh cao sang trọng — không gian rộng, nội thất cao cấp và dịch vụ tận tâm suốt thời gian lưu trú.',
      amenities: ['Smart TV 65"', 'Bồn tắm Jacuzzi', 'Phòng khách riêng', 'Tầm nhìn panorama', 'Dịch vụ Butler', 'Minibar VIP']
    }
  };

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (!this.auth.isLoggedIn) { this.router.navigate(['/login']); return; }
    this.isEmbedded = this.router.url.startsWith('/tai-khoan');

    this.route.queryParams.subscribe(p => {
      if (p['checkin'])  this.checkIn  = p['checkin'];
      if (p['checkout']) this.checkOut = p['checkout'];
      if (p['guests'])   this.guests   = +p['guests'];
      if (p['cat'])      this.filterCat = p['cat'];
      this.bookingIn  = this.checkIn  ? this.checkIn  + 'T14:00' : '';
      this.bookingOut = this.checkOut ? this.checkOut + 'T12:00' : '';
    });

    this.loadRooms();
  }

  loadRooms(): void {
    this.loadingRooms = true;
    this.http.get<any[]>(this.roomsApi, { headers: this.auth.getHeaders() }).subscribe({
      next:  (data) => { this.rooms = data || []; this.loadingRooms = false; this.cdr.detectChanges(); },
      error: ()     => { this.loadingRooms = false; this.cdr.detectChanges(); }
    });
  }

  get floors(): number[] {
    return [...new Set(this.rooms.map(r => r.Floor))].sort((a, b) => a - b);
  }

  get filteredRooms(): any[] {
    let list = this.rooms;
    if (this.activeFloor !== 'all') list = list.filter(r => r.Floor === this.activeFloor);
    if (this.filterCat   !== 'all') list = list.filter(r => (r.RoomTypeName || '').includes(this.filterCat));
    return list;
  }

  getCategory(typeName: string | null): string {
    const n = typeName || '';
    if (n.includes('Luxury'))   return 'Luxury';
    if (n.includes('Superior')) return 'Superior';
    return 'Standard';
  }

  getCatDetail(typeName: string | null) {
    return this.catDetails[this.getCategory(typeName)];
  }

  getRoomImage(typeName: string | null): string {
    const n = (typeName || '').toLowerCase();
    if (n.includes('luxury'))   return '/assets/images/room-luxury.jpg';
    if (n.includes('superior')) return '/assets/images/room-superior.jpg';
    return '/assets/images/room-standard.jpg';
  }

  formatMoney(v: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(v || 0)) + 'đ';
  }

  // ── Detail modal ──────────────────────────────
  openDetail(room: any): void  { this.detailRoom = room; }
  closeDetail(): void          { this.detailRoom = null; }

  // ── Booking modal ─────────────────────────────
  openBooking(room: any): void {
    this.selectedRoom     = room;
    this.bookingError     = '';
    this.bookingSuccess   = '';
    this.selectedVoucher  = null;
    this.selectedServices = {};
    this.detailRoom       = null;
    if (!this.bookingIn)  this.bookingIn  = new Date().toISOString().slice(0, 16);
    if (!this.bookingOut) {
      const t = new Date(Date.now() + 86400000);
      this.bookingOut = t.toISOString().slice(0, 16);
    }
    this.loadVouchersAndServices();
    this.cdr.detectChanges();
  }

  closeBooking(): void {
    this.selectedRoom   = null;
    this.bookingSuccess = '';
    this.bookingError   = '';
  }

  openBookingFromDetail(): void {
    const room = this.detailRoom;
    this.closeDetail();
    this.openBooking(room);
  }

  loadVouchersAndServices(): void {
    const h = this.auth.getHeaders();
    this.loadingVouchers = true;
    this.loadingServices = true;

    this.http.get<any[]>(this.vouchersApi, { headers: h }).subscribe({
      next:  d => { this.vouchers = d || []; this.loadingVouchers = false; this.cdr.detectChanges(); },
      error: () => { this.loadingVouchers = false; }
    });

    this.http.get<any[]>(this.servicesApi, { headers: h }).subscribe({
      next:  d => { this.services = d || []; this.loadingServices = false; this.cdr.detectChanges(); },
      error: () => { this.loadingServices = false; }
    });
  }

  // ── Price calculations ────────────────────────
  get estimatedUnits(): number {
    if (!this.bookingIn || !this.bookingOut) return 0;
    const diff = new Date(this.bookingOut).getTime() - new Date(this.bookingIn).getTime();
    if (diff <= 0) return 0;
    return this.bookingType === 'hourly' ? Math.ceil(diff / 3600000) : Math.ceil(diff / 86400000);
  }

  get unitLabel(): string { return this.bookingType === 'hourly' ? 'giờ' : 'đêm'; }

  get basePrice(): number {
    if (!this.selectedRoom || this.estimatedUnits <= 0) return 0;
    const p = this.bookingType === 'hourly' ? this.selectedRoom.PricePerHour : this.selectedRoom.PricePerNight;
    return this.estimatedUnits * Number(p);
  }

  get discountAmount(): number {
    if (!this.selectedVoucher || this.basePrice <= 0) return 0;
    if (this.selectedVoucher.DiscountType === 'percent')
      return Math.round(this.basePrice * this.selectedVoucher.DiscountValue / 100);
    return Math.min(Number(this.selectedVoucher.DiscountValue), this.basePrice);
  }

  get finalRoomPrice(): number { return Math.max(0, this.basePrice - this.discountAmount); }

  get servicesTotal(): number {
    return Object.entries(this.selectedServices).reduce((sum, [id, qty]) => {
      const s = this.services.find(x => x.ServiceID === +id);
      return sum + (s ? Number(s.Price) * qty : 0);
    }, 0);
  }

  // ── Voucher handling ──────────────────────────
  toggleVoucher(v: any): void {
    this.selectedVoucher = this.selectedVoucher?.VoucherCode === v.VoucherCode ? null : v;
  }

  formatDiscount(v: any): string {
    return v.DiscountType === 'percent' ? `-${v.DiscountValue}%` : `-${this.formatMoney(v.DiscountValue)}`;
  }

  // ── Service handling ──────────────────────────
  getServiceQty(id: number): number { return this.selectedServices[id] || 0; }

  toggleService(svc: any): void {
    if (this.selectedServices[svc.ServiceID]) delete this.selectedServices[svc.ServiceID];
    else this.selectedServices[svc.ServiceID] = 1;
  }

  adjustQty(svcId: number, delta: number): void {
    const cur = (this.selectedServices[svcId] || 0) + delta;
    if (cur <= 0) delete this.selectedServices[svcId];
    else this.selectedServices[svcId] = cur;
  }

  isServiceSelected(id: number): boolean { return !!this.selectedServices[id]; }

  // ── Submit ────────────────────────────────────
  submitBooking(): void {
    this.bookingError = ''; this.bookingSuccess = '';
    if (!this.bookingIn || !this.bookingOut) {
      this.bookingError = 'Vui lòng chọn thời gian check-in và check-out.'; return;
    }
    if (new Date(this.bookingIn) >= new Date(this.bookingOut)) {
      this.bookingError = 'Check-out phải sau check-in.'; return;
    }

    this.submitting = true;
    const h = this.auth.getHeaders();

    this.http.post<any>(this.bookingApi, {
      RoomID: this.selectedRoom.RoomID,
      BookingType: this.bookingType,
      ExpectedCheckInTime:  this.bookingIn,
      ExpectedCheckOutTime: this.bookingOut,
      VoucherCode: this.selectedVoucher?.VoucherCode || null
    }, { headers: h }).subscribe({
      next: (res) => {
        const bookingId    = res.BookingID;
        const svcEntries   = Object.entries(this.selectedServices);

        if (!svcEntries.length || !bookingId) {
          this.finishBooking(res.message); return;
        }

        let pending = svcEntries.length;
        svcEntries.forEach(([svcId, qty]) => {
          this.http.post<any>(this.svcOrderApi,
            { BookingID: bookingId, ServiceID: +svcId, Quantity: qty },
            { headers: h }
          ).subscribe({
            next:  () => { if (--pending === 0) this.finishBooking(res.message); },
            error: () => { if (--pending === 0) this.finishBooking(res.message); }
          });
        });
      },
      error: (err) => {
        this.submitting   = false;
        this.bookingError = err.error?.message || 'Đặt phòng thất bại.';
        this.cdr.detectChanges();
      }
    });
  }

  private finishBooking(msg: string): void {
    this.submitting = false;
    const svcNote   = Object.keys(this.selectedServices).length > 0
      ? ' Dịch vụ đi kèm đã được ghi nhận — nhân viên sẽ liên hệ xác nhận.' : '';
    this.bookingSuccess = (msg || 'Đặt phòng thành công!') + svcNote;
    this.loadRooms();
    this.cdr.detectChanges();
  }

  isAvailable(room: any): boolean {
    return (room.RoomStatus || '').toLowerCase() === 'available';
  }

  getRoomStatusLabel(room: any): string {
    const s = (room.RoomStatus || '').toLowerCase();
    if (s === 'occupied')    return 'Đang có khách';
    if (s === 'maintenance') return 'Đang bảo trì';
    if (s === 'reserved')    return 'Đã được đặt';
    return 'Không khả dụng';
  }

  @HostListener('document:keydown.escape')
  onEsc(): void { this.closeDetail(); this.closeBooking(); }
}
