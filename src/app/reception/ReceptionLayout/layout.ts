import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reception-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class ReceptionLayout implements OnInit {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private auth = inject(AuthService);

  fullName = '';
  currentPageName = 'Sơ đồ phòng';

  private pageMap: { [key: string]: string } = {
    'so-do-phong': 'Sơ đồ phòng',
    'dich-vu': 'Quản lý dịch vụ',
    'danh-sach-khach': 'Danh sách khách'
  };

  ngOnInit(): void {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        const last = this.router.url.split('/').pop() || 'so-do-phong';
        this.currentPageName = this.pageMap[last] || 'Sơ đồ phòng';
      });

    if (isPlatformBrowser(this.platformId)) {
      this.fullName = localStorage.getItem('fullnames') || 'Lễ tân';
    }
  }

  onLogout(): void {
    this.auth.logout();
  }
}
