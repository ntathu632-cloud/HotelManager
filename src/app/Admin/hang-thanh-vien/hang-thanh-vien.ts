import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-hang-thanh-vien',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './hang-thanh-vien.html',
  styleUrl: './hang-thanh-vien.css',
})
export class HangThanhVien implements OnInit {
  ranks: any[] = [];
  loading = false;
  errorMessage = '';
  formMessage = '';

  selectedRank: any = null;
  modalType: 'detail' | 'add' | 'delete' | null = null;

  rankForm = {
    RankID: 0,
    RankName: '',
    MinVisit: 0,
    MinSpent: 0,
    DiscountPercent: 0,
    Benefits: '',
    RankStatus: 'active'
  };

  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly rankApi = 'http://ntathu.runasp.net/api/MemberRank';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadRanks();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  loadRanks(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<any[]>(this.rankApi, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.ranks = data || [];
        this.loading = false;
        this.cdr.detectChanges();
        console.log('Danh sách hạng thành viên:', this.ranks);
      },
      error: (err) => {
        this.loading = false;
        console.error('Lỗi tải hạng thành viên:', err);
        this.errorMessage = 'Không thể tải danh sách hạng thành viên.';
        this.cdr.detectChanges();
      }
    });
  }

  get totalRanks(): number { return this.ranks.length; }
  get activeRanks(): number { return this.ranks.filter(r => r.RankStatus === 'active').length; }
  get inactiveRanks(): number { return this.ranks.filter(r => r.RankStatus === 'inactive').length; }

  get highestDiscount(): number {
    if (this.ranks.length === 0) return 0;
    return Math.max(...this.ranks.map(r => Number(r.DiscountPercent || 0)));
  }

  openAdd(): void {
    this.modalType = 'add';
    this.selectedRank = null;
    this.formMessage = '';
    this.rankForm = { RankID: 0, RankName: '', MinVisit: 0, MinSpent: 0, DiscountPercent: 0, Benefits: '', RankStatus: 'active' };
  }

  openDetail(rank: any): void {
    this.modalType = 'detail';
    this.selectedRank = rank;
    this.formMessage = '';
    this.rankForm = { ...rank };
  }

  openDelete(rank: any): void {
    this.modalType = 'delete';
    this.selectedRank = rank;
    this.formMessage = '';
  }

  closeModal(): void {
    this.modalType = null;
    this.selectedRank = null;
    this.formMessage = '';
  }

  submitAdd(): void {
    if (!this.rankForm.RankName.trim()) {
      this.formMessage = 'Vui lòng nhập tên hạng thành viên.';
      return;
    }

    const body = {
      RankName: this.rankForm.RankName.trim(),
      MinVisit: Number(this.rankForm.MinVisit),
      MinSpent: Number(this.rankForm.MinSpent),
      DiscountPercent: Number(this.rankForm.DiscountPercent),
      Benefits: this.rankForm.Benefits,
      RankStatus: this.rankForm.RankStatus
    };

    this.http.post(this.rankApi, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Thêm hạng thành viên thành công.';
        this.loadRanks();
        setTimeout(() => { this.closeModal(); this.cdr.detectChanges(); }, 700);
      },
      error: (err) => {
        console.error('Lỗi thêm hạng:', err);
        this.formMessage = err.error?.message || 'Không thể thêm hạng thành viên.';
        this.cdr.detectChanges();
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedRank) return;
    if (!this.rankForm.RankName.trim()) {
      this.formMessage = 'Vui lòng nhập tên hạng thành viên.';
      return;
    }

    const body = {
      RankName: this.rankForm.RankName.trim(),
      MinVisit: Number(this.rankForm.MinVisit),
      MinSpent: Number(this.rankForm.MinSpent),
      DiscountPercent: Number(this.rankForm.DiscountPercent),
      Benefits: this.rankForm.Benefits,
      RankStatus: this.rankForm.RankStatus
    };

    this.http.put(`${this.rankApi}/${this.selectedRank.RankID}`, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Cập nhật hạng thành viên thành công.';
        this.loadRanks();
        setTimeout(() => { this.closeModal(); this.cdr.detectChanges(); }, 700);
      },
      error: (err) => {
        console.error('Lỗi cập nhật hạng:', err);
        this.formMessage = err.error?.message || 'Không thể cập nhật hạng thành viên.';
        this.cdr.detectChanges();
      }
    });
  }

  confirmDelete(): void {
    if (!this.selectedRank) return;

    this.http.delete(`${this.rankApi}/${this.selectedRank.RankID}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Đã ngưng hoạt động hạng thành viên.';
        this.loadRanks();
        setTimeout(() => { this.closeModal(); this.cdr.detectChanges(); }, 700);
      },
      error: (err) => {
        console.error('Lỗi xoá hạng:', err);
        this.formMessage = err.error?.message || 'Không thể ngưng hoạt động hạng thành viên.';
        this.cdr.detectChanges();
      }
    });
  }

  getStatusLabel(status: string): string {
    return status === 'active' ? 'Đang hoạt động' : 'Ngưng hoạt động';
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(value || 0)) + 'đ';
  }

  trackRank(index: number, rank: any): number {
    return rank.RankID;
  }
}
