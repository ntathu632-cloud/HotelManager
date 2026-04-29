import { inject, PLATFORM_ID } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID); 

  if (isPlatformBrowser(platformId)) {
    const token = localStorage.getItem('token');
    const expiry = localStorage.getItem('expiry');
    const now = new Date();

    // 1. Kiểm tra Token có tồn tại không
    if (!token) {
      router.navigate(['/login']);
      return false;
    }

    // 2. Kiểm tra thời hạn (Expiry)
    if (expiry) {
      const expiryDate = new Date(expiry);
      
      // So sánh: Nếu thời gian hiện tại đã vượt quá thời gian hết hạn
      if (now > expiryDate) {
        localStorage.clear(); // Xóa sạch token cũ đã hết hạn
        alert('Phiên làm việc đã hết hạn, vui lòng đăng nhập lại!');
        router.navigate(['/login']);
        return false;
      }
    }

    // Nếu mọi thứ ổn, cho phép truy cập
    return true;
  }

  return true;
};