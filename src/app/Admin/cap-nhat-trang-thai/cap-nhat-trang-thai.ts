import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-cap-nhat-trang-thai',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cap-nhat-trang-thai.html',
  styleUrl: './cap-nhat-trang-thai.css'
})
export class CapNhatTrangThai implements OnInit {
  rooms: any[] = [];
  statuses: string[] = ['available', 'occupied', 'cleaning', 'booked'];
  selectedFilter: string = 'All';
  loading = false;
  message = '';

  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly roomApi = 'http://ntathu.runasp.net/api/Room';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadRooms();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  loadRooms(): void {
    this.loading = true;
    this.http.get<any[]>(`${this.roomApi}/All`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.rooms = (data || []).map(r => ({
          ...r,
          newStatus: r.RoomStatus
        }));
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi tải phòng:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  capNhat(room: any): void {
    if (room.RoomStatus === room.newStatus) {
      alert(`Phòng ${room.RoomNumber} vẫn đang ở trạng thái ${this.getStatusLabel(room.RoomStatus)}`);
      return;
    }

    const body = {
      RoomNumber: room.RoomNumber,
      RoomTypeID: room.RoomTypeID,
      RoomStatus: room.newStatus
    };

    this.http.put(`${this.roomApi}/${room.RoomID}`, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        room.RoomStatus = room.newStatus;
        this.message = `Đã cập nhật phòng ${room.RoomNumber} → ${this.getStatusLabel(room.newStatus)}`;
        this.cdr.detectChanges();
        setTimeout(() => { this.message = ''; this.cdr.detectChanges(); }, 3000);
      },
      error: (err) => {
        this.message = err.error?.message || `Không thể cập nhật phòng ${room.RoomNumber}`;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredRooms() {
    if (this.selectedFilter === 'All') return this.rooms;
    return this.rooms.filter(room => room.RoomStatus === this.selectedFilter);
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'available': return 'Còn trống';
      case 'occupied': return 'Đang ở';
      case 'cleaning': return 'Đang dọn';
      case 'booked': return 'Đã đặt';
      default: return status || 'Không rõ';
    }
  }
}
