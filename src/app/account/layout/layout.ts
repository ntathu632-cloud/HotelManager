import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-account-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class AccountLayout implements OnInit {
  private router     = inject(Router);
  private auth       = inject(AuthService);
  private platformId = inject(PLATFORM_ID);

  fullName = '';
  rankName = '';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.fullName = this.auth.userName || localStorage.getItem('fullnames') || 'Quý khách';
      const cached  = sessionStorage.getItem('user_rank');
      if (cached) this.rankName = cached;
    }
  }

  logout(): void { this.auth.logout(); }
}
