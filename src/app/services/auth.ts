import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  constructor(
    private http: HttpClient,
    @Inject('API_URL') private apiUrl: string,
    private router: Router
  ){}

  login(username: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, { username, password });
  }

  saveUserToken(userData: any): void {
    localStorage.setItem('userToken', JSON.stringify(userData));
    localStorage.setItem('accessToken', userData.accessToken);
    
    // ⚠️ SOI SQL 1: Chỗ 'userData.roles' này cái chữ 'roles' phải khớp với tên cột 
    // hoặc tên biến mà API C# trả về (ví dụ: role, userRole, Roles...)
    localStorage.setItem('userRole', userData.roles); 
  }

  getUserInfo() {
    const user = localStorage.getItem('userToken');
    return user ? JSON.parse(user) : null;
  }

  logout(): void {
    localStorage.removeItem('userToken');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userRole'); // Xóa luôn role khi logout
    this.router.navigate(['/login']);
  }
}