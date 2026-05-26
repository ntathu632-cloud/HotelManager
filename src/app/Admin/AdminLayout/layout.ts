import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  // Thêm RouterOutlet, RouterLink để các thẻ điều hướng trong HTML hoạt động
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive], 
  templateUrl: './layout.html', 
  styleUrl: './layout.css',
})
export class AdminLayout implements OnInit {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private auth = inject(AuthService);

  // SỬA: Đổi tên biến từ userName thành fullName cho khớp với {{fullName}} trong HTML
  fullName: string = ''; 
  
  // THÊM: Khai báo biến này để hết lỗi gạch đỏ {{currentPageName}}
  currentPageName: string = 'Dashboard'; 
  private pageMap: { [key: string]: string } = {
  'dashboard': 'Dashboard',
  'so-do-phong': 'Sơ đồ phòng',
  'rooms': 'Danh sách phòng',
  'cap-nhat-trang-thai': 'Cập nhật trạng thái',
  'quan-ly-dich-vu': 'Quản lý dịch vụ',
  'quan-ly-nhan-vien': 'Quản lý nhân viên',
  'danh-sach-khach': 'Danh sách khách',
  'chuong-trinh-giam-gia': 'Chương trình giảm giá',
  'hang-thanh-vien': 'Hạng thành viên'
};

  ngOnInit(): void {
    this.router.events
  .pipe(filter(event => event instanceof NavigationEnd))
  .subscribe(() => {
    const url = this.router.url;
    const lastSegment = url.split('/').pop() || 'dashboard';
    this.currentPageName = this.pageMap[lastSegment] || 'Tổng quan';
  });
    if (isPlatformBrowser(this.platformId)) {
      // Ưu tiên lấy từ 'fullnames' như các file khác ông đang dùng
      const nameFromStorage = localStorage.getItem('fullnames');
      
      if (nameFromStorage && nameFromStorage !== 'null') {
        this.fullName = nameFromStorage;
      } else {
        this.fullName = 'Quản trị viên';
      }
    }
  }

  onLogout(): void {
    this.auth.logout();
  }
}