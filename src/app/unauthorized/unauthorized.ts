import { Component, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './unauthorized.html',
  styleUrl: './unauthorized.css'
})
export class Unauthorized {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  goBack(): void {
    if (isPlatformBrowser(this.platformId)) {
      const role = localStorage.getItem('Roles');
      if (role === 'Admin') {
        this.router.navigate(['/admin-dashboard']);
      } else if (role === 'Receptionist') {
        this.router.navigate(['/reception-dashboard']);
      } else if (role === 'Customer') {
        this.router.navigate(['/customer-portal']);
      } else {
        this.router.navigate(['/login']);
      }
    }
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.clear();
      this.router.navigate(['/login']);
    }
  }
}
