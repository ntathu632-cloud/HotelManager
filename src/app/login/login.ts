import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, HttpClientModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  user = { username: '', password: '' };
  private http = inject(HttpClient);
  
  constructor(private router: Router) {}

  onSubmit() {
  const loginData = {
    userName: this.user.username,
    passwords: this.user.password
  };

  this.http.post('http://localhost:8080/api/User/login', loginData).subscribe({
    next: (res: any) => {
      // 1. Kiểm tra xem có data trả về không
      if (res && res.data) {
        const d = res.data;

        // 2. Lưu Token (Dùng chung tên 'token' cho gọn)
        const tokenToSave = res.token || d.token;
        localStorage.setItem('token', tokenToSave);

        // 3. Lưu Vai trò (Phải khớp với tên Roles có chữ 's' từ SQL/API)
        const userRole = d.Roles || d.roles || 'Reception'; 
        localStorage.setItem('Roles', userRole);

        // 4. Lưu Họ tên
        const nameToSave = d.fullnames || d.Fullnames || d.userName || 'Người dùng';
        localStorage.setItem('fullnames', nameToSave);

        // 5. Điều hướng dựa trên Vai trò
        if (userRole === 'Admin') {
          this.router.navigate(['/admin-dashboard']);
        } else {
          this.router.navigate(['/admin-dashboard']); 
        }

        // Lưu thêm cái expiry để Guard không bị lỗi
        if (res.expiration) {
          localStorage.setItem('expiry', res.expiration);
        } else {
          // Nếu API không trả về, tự tạo 1 cái cách hiện tại 24h để test
          const tomorrow = new Date();
          tomorrow.setHours(tomorrow.getHours() + 24);
          localStorage.setItem('expiry', tomorrow.toISOString());
        }
        
        console.log('Đăng nhập thành công với quyền:', userRole);
      }
    },
    error: (err) => {
      console.error('Lỗi đăng nhập:', err);
      alert('Sai tài khoản hoặc mật khẩu!');
    }
  });
}
}