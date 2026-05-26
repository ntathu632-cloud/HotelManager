import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class Service {
  constructor(
    private http: HttpClient,
    @Inject('API_URL') private apiUrl: string,
    private router: Router
  ){}
//1. Login
  login(username: string, password: string): Observable<any>
  {
    return this.http.post<any>(`${this.apiUrl}/login`, {username,password});

  }
//2. Luu Token
  saveUserToken (userData: any) : void {
    localStorage.setItem('userToken', JSON.stringify(userData));
    //luu them thoi gian song cua Token
    localStorage.setItem('accessToken', userData.accessToken);
  }

//3. Logout
logout():void{
  localStorage.removeItem('userToken');
  localStorage.removeItem('accessToken');
  this.router.navigate(['/login']);
}
}
