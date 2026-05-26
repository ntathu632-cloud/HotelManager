import { inject, PLATFORM_ID } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

function isJwtExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    // exp là Unix timestamp (giây, UTC) — so sánh trực tiếp, không phụ thuộc timezone
    return Date.now() > (payload.exp ?? 0) * 1000;
  } catch {
    return true;
  }
}

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (isPlatformBrowser(platformId)) {
    const token = localStorage.getItem('token');
    const role  = localStorage.getItem('Roles');

    // 1. Kiểm tra token tồn tại
    if (!token) {
      router.navigate(['/login']);
      return false;
    }

    // 2. Kiểm tra hạn token từ JWT exp claim (UTC, không bị lệch timezone)
    if (isJwtExpired(token)) {
      localStorage.clear();
      alert('Phiên làm việc đã hết hạn, vui lòng đăng nhập lại!');
      router.navigate(['/login']);
      return false;
    }

    // 3. Kiểm tra quyền truy cập theo role
    const targetUrl = state.url;

    if (targetUrl.startsWith('/admin-dashboard') && role !== 'Admin') {
      router.navigate(['/unauthorized']);
      return false;
    }

    if (targetUrl.startsWith('/reception-dashboard') && role !== 'Receptionist' && role !== 'Admin') {
      router.navigate(['/unauthorized']);
      return false;
    }

    if (targetUrl.startsWith('/customer-portal') && role !== 'Customer') {
      router.navigate(['/unauthorized']);
      return false;
    }

    if (targetUrl.startsWith('/tai-khoan') && role !== 'Customer') {
      router.navigate(['/login']);
      return false;
    }

    if (targetUrl.startsWith('/phong') && role !== 'Customer') {
      router.navigate(['/login']);
      return false;
    }

    return true;
  }

  return true;
};