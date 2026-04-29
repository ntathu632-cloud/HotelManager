import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core'; 
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router'; 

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

  // SỬA: Đổi tên biến từ userName thành fullName cho khớp với {{fullName}} trong HTML
  fullName: string = ''; 
  
  // THÊM: Khai báo biến này để hết lỗi gạch đỏ {{currentPageName}}
  currentPageName: string = 'Tổng quan'; 

  ngOnInit(): void {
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

  onLogout() {
    if (isPlatformBrowser(this.platformId)) {
      // Xóa sạch để bảo mật khi đăng xuất
      localStorage.clear(); 
      this.router.navigate(['/login']);
    }
  }
}