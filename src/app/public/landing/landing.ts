import { Component, OnInit, OnDestroy, HostListener, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './landing.html',
  styleUrl: './landing.css'
})
export class LandingPage implements OnInit, OnDestroy {
  private router      = inject(Router);
  private platformId  = inject(PLATFORM_ID);
  private http        = inject(HttpClient);
  private auth        = inject(AuthService);
  private cdr         = inject(ChangeDetectorRef);
  private subs        = new Subscription();

  private readonly roomTypeApi = 'http://ntathu.runasp.net/api/RoomType';
  private readonly rankApi     = 'http://ntathu.runasp.net/api/User/my-rank';

  isScrolled      = false;
  mobileMenuOpen  = false;
  isLoggedIn      = false;
  userRole        = '';
  userName        = '';
  userRankName    = '';
  userDropdownOpen = false;
  roomsLoading    = true;

  checkInDate  = '';
  checkOutDate = '';
  guestCount   = 1;
  nightsCount  = 0;

  rooms: any[] = [];

  private readonly catMeta: Record<string, { desc: string; badge: string; features: string[]; img: string }> = {
    'Standard': {
      desc: 'Không gian ấm cúng, tiện nghi đầy đủ. Lựa chọn hoàn hảo cho những chuyến đi ngắn ngày tiết kiệm.',
      badge: '',
      features: ['WiFi tốc độ cao', 'Smart TV 43"', 'Minibar', 'Phòng tắm riêng'],
      img: '/assets/images/room-standard.jpg'
    },
    'Superior': {
      desc: 'Rộng rãi hơn với nội thất sang trọng và tầm nhìn đẹp. Lý tưởng cho cặp đôi và gia đình nhỏ.',
      badge: 'Phổ biến nhất',
      features: ['Smart TV 50"', 'Ban công riêng', 'Bồn tắm', 'View thành phố'],
      img: '/assets/images/room-superior.jpg'
    },
    'Luxury': {
      desc: 'Đỉnh cao sang trọng — không gian rộng, nội thất cao cấp và dịch vụ tận tâm suốt thời gian lưu trú.',
      badge: 'Cao cấp',
      features: ['Smart TV 65"', 'Bồn tắm Jacuzzi', 'Phòng khách riêng', 'Tầm nhìn panorama'],
      img: '/assets/images/room-luxury.jpg'
    }
  };

  amenities = [
    { icon: 'fa-water-ladder', label: 'Hồ bơi vô cực', color: 'am-blue' },
    { icon: 'fa-spa',           label: 'Spa & Wellness',   color: 'am-rose' },
    { icon: 'fa-utensils',      label: 'Nhà hàng & Bar',   color: 'am-brown' },
    { icon: 'fa-dumbbell',      label: 'Phòng Gym',        color: 'am-green' },
    { icon: 'fa-wifi',          label: 'WiFi 1Gbps',       color: 'am-indigo' },
    { icon: 'fa-car',           label: 'Đưa đón sân bay',  color: 'am-gold' },
    { icon: 'fa-martini-glass', label: 'Rooftop Bar',      color: 'am-purple' },
    { icon: 'fa-person-chalkboard', label: 'Phòng hội nghị', color: 'am-teal' }
  ];

  reviews = [
    { name: 'Nguyễn Minh Tuấn', date: 'Tháng 4, 2025', rating: 5, avatar: 'N', color: '',
      text: '"Phòng rộng rãi, view tuyệt đẹp. Nhân viên lễ tân nhiệt tình và chuyên nghiệp. Sẽ quay lại lần sau chắc chắn!"' },
    { name: 'Lê Thị Hương', date: 'Tháng 3, 2025', rating: 5, avatar: 'L', color: 'rv-rose',
      text: '"Spa tuyệt vời, hồ bơi sạch sẽ và yên tĩnh. Bữa sáng phong phú, chất lượng vượt kỳ vọng. Đáng từng đồng!"' },
    { name: 'Trần Quốc Bảo', date: 'Tháng 2, 2025', rating: 4, avatar: 'T', color: 'rv-green',
      text: '"Check-in nhanh, phòng sạch và thơm. Dịch vụ đưa đón sân bay đúng giờ. Cinnamon là lựa chọn hàng đầu của tôi!"' }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.subs.add(this.auth.loggedIn$.subscribe(v => {
        this.isLoggedIn = v;
        if (v) {
          this.userName = this.auth.userName;
          this.userRole = this.auth.userRole;
          this.loadUserRank();
        } else {
          this.userRankName = '';
          this.userName = '';
          this.userRole = '';
        }
        this.cdr.detectChanges();
      }));

      const today    = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      this.checkInDate  = today.toISOString().split('T')[0];
      this.checkOutDate = tomorrow.toISOString().split('T')[0];
      this.calcNights();
      this.loadRoomTypes();
    }
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  loadUserRank(): void {
    const cached = sessionStorage.getItem('user_rank');
    if (cached) { this.userRankName = cached; this.cdr.detectChanges(); return; }
    this.http.get<any>(this.rankApi, { headers: this.auth.getHeaders() }).subscribe({
      next: (res) => {
        this.userRankName = res.CurrentRank?.RankName || '';
        sessionStorage.setItem('user_rank', this.userRankName);
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  get minDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  calcNights(): void {
    if (!this.checkInDate || !this.checkOutDate) { this.nightsCount = 0; return; }
    const diff = new Date(this.checkOutDate).getTime() - new Date(this.checkInDate).getTime();
    this.nightsCount = Math.max(0, Math.ceil(diff / 86400000));
  }

  private buildRooms(all: any[]): void {
    this.rooms = ['Standard', 'Superior', 'Luxury'].map(cat => {
      const single = all.find(rt => rt.TypeName.includes(cat) && rt.TypeName.includes('Đơn'));
      const double = all.find(rt => rt.TypeName.includes(cat) && rt.TypeName.includes('Đôi'));
      const meta   = this.catMeta[cat];
      return {
        name: `Phòng ${cat}`,
        desc: meta.desc,
        badge: meta.badge,
        features: meta.features,
        img: meta.img,
        priceNightSingle: single ? Number(single.PricePerNight) : 0,
        priceNightDouble: double ? Number(double.PricePerNight) : 0,
        priceHourSingle:  single ? Number(single.PricePerHour)  : 0,
        priceHourDouble:  double ? Number(double.PricePerHour)  : 0,
        catKey: cat
      };
    });
    this.roomsLoading = false;
  }

  loadRoomTypes(): void {
    const cacheKey = 'landing_roomtypes';
    const cached   = sessionStorage.getItem(cacheKey);
    if (cached) { this.buildRooms(JSON.parse(cached)); return; }
    this.http.get<any[]>(this.roomTypeApi).subscribe({
      next: (data) => {
        const all = data || [];
        sessionStorage.setItem(cacheKey, JSON.stringify(all));
        this.buildRooms(all);
      },
      error: () => { this.roomsLoading = false; }
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    if (isPlatformBrowser(this.platformId)) this.isScrolled = window.scrollY > 60;
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event): void {
    if (!(e.target as HTMLElement).closest('.nav-user-menu')) {
      this.userDropdownOpen = false;
    }
  }

  toggleDropdown(): void {
    this.userDropdownOpen = !this.userDropdownOpen;
  }

  logout(): void {
    this.userDropdownOpen = false;
    this.auth.logout();
  }

  scrollTo(sectionId: string): void {
    if (isPlatformBrowser(this.platformId)) {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      this.mobileMenuOpen = false;
    }
  }

  searchRooms(): void {
    if (!this.isLoggedIn) { this.router.navigate(['/login']); return; }
    this.router.navigate(['/phong'], {
      queryParams: { checkin: this.checkInDate, checkout: this.checkOutDate, guests: this.guestCount }
    });
  }

  bookRoom(catKey: string): void {
    if (!this.isLoggedIn) { this.router.navigate(['/login']); return; }
    this.router.navigate(['/phong'], {
      queryParams: { checkin: this.checkInDate, checkout: this.checkOutDate, guests: this.guestCount, cat: catKey }
    });
  }

  formatMoney(amount: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  getRatingArr(r: number): number[] {
    return Array.from({ length: 5 }, (_, i) => i < r ? 1 : 0);
  }
}
