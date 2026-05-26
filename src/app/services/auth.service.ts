import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);

  private _loggedIn = new BehaviorSubject<boolean>(false);
  private _name     = new BehaviorSubject<string>('');
  private _role     = new BehaviorSubject<string>('');

  loggedIn$ = this._loggedIn.asObservable();
  name$     = this._name.asObservable();
  role$     = this._role.asObservable();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      if (token && !this.isJwtExpired(token)) {
        this._loggedIn.next(true);
        this._name.next(localStorage.getItem('fullnames') || '');
        this._role.next(localStorage.getItem('Roles') || '');
      } else if (token) {
        // Token hết hạn — dọn sạch silently khi reload trang
        localStorage.removeItem('token');
        localStorage.removeItem('expiry');
        localStorage.removeItem('fullnames');
        localStorage.removeItem('Roles');
      }
    }
  }

  private isJwtExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Date.now() > (payload.exp ?? 0) * 1000;
    } catch {
      return true;
    }
  }

  saveLogin(token: string, expiry: string, fullName: string, role: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', token);
      localStorage.setItem('expiry', expiry);
      localStorage.setItem('fullnames', fullName);
      localStorage.setItem('Roles', role);
    }
    this._loggedIn.next(true);
    this._name.next(fullName);
    this._role.next(role);
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('expiry');
      localStorage.removeItem('fullnames');
      localStorage.removeItem('Roles');
      sessionStorage.clear();
    }
    this._loggedIn.next(false);
    this._name.next('');
    this._role.next('');
    this.router.navigate(['/']);
  }

  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) return localStorage.getItem('token');
    return null;
  }

  getHeaders(): Record<string, string> {
    const t = this.getToken();
    return t ? { Authorization: `Bearer ${t}` } : {};
  }

  get isLoggedIn(): boolean { return this._loggedIn.value; }
  get userName(): string    { return this._name.value; }
  get userRole(): string    { return this._role.value; }
}
