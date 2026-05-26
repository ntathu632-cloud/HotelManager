import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {
  form = {
    fullName: '', userName: '', passwords: '', confirmPassword: '',
    identityCard: '', phoneNumber: '',
    gender: '', birthDate: '', email: '', nationality: ''
  };
  loading      = false;
  errorMessage = '';
  successMsg   = '';
  showPassword = false;

  private http   = inject(HttpClient);
  private router = inject(Router);
  private cdr    = inject(ChangeDetectorRef);

  onSubmit(): void {
    this.errorMessage = ''; this.successMsg = '';
    if (this.form.passwords !== this.form.confirmPassword) {
      this.errorMessage = 'Mật khẩu xác nhận không khớp.'; return;
    }
    if (this.form.passwords.length < 3) {
      this.errorMessage = 'Mật khẩu phải có ít nhất 3 ký tự.'; return;
    }
    this.loading = true;
    const payload: any = {
      UserName:     this.form.userName,
      Passwords:    this.form.passwords,
      FullName:     this.form.fullName,
      IdentityCard: this.form.identityCard,
      PhoneNumber:  this.form.phoneNumber
    };
    if (this.form.gender)      payload.Gender      = this.form.gender;
    if (this.form.birthDate)   payload.BirthDate   = this.form.birthDate;
    if (this.form.email)       payload.Email       = this.form.email;
    if (this.form.nationality) payload.Nationality = this.form.nationality;

    this.http.post<any>('http://ntathu.runasp.net/api/User/register', payload).subscribe({
      next: (res) => {
        this.loading    = false;
        this.successMsg = res.message || 'Đăng ký thành công!';
        setTimeout(() => this.router.navigate(['/login']), 1800);
      },
      error: (err) => {
        this.loading      = false;
        this.errorMessage = err.error?.message || err.error?.Message
          || err.error?.title || err.error?.error
          || 'Đăng ký thất bại. Vui lòng thử lại.';
        this.cdr.detectChanges();
      }
    });
  }
}
