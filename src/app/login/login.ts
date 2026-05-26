import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  user = { username: '', password: '' };
  loading = false;
  errorMessage = '';
  showPassword = false;

  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private router = inject(Router);

  onSubmit(): void {
    this.errorMessage = '';
    this.loading = true;
    this.http.post<any>('http://ntathu.runasp.net/api/User/login', {
      userName: this.user.username,
      passwords: this.user.password
    }).subscribe({
      next: (res) => {
        this.loading = false;
        const d      = res.data;
        const role   = d.roles || d.Roles || 'Customer';
        const expiry = res.expiration || new Date(Date.now() + 86400000).toISOString();
        this.auth.saveLogin(res.token, expiry, d.fullName || d.userName || '', role);

        if      (role === 'Admin')        this.router.navigate(['/admin-dashboard']);
        else if (role === 'Receptionist') this.router.navigate(['/reception-dashboard']);
        else                              this.router.navigate(['/']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Sai tài khoản hoặc mật khẩu!';
      }
    });
  }
}
