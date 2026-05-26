import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface RoomInputModel {
  Floor: number;
  RoomTypeID: number;
  RoomStatus?: string;
}

interface RoomTypeInputModel {
  RoomTypeID: number;
  TypeName: string;
  PricePerHour: number;
  PricePerNight: number;
}

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rooms.html',
  styleUrl: './rooms.css',
})
export class RoomList implements OnInit {
  rooms: any[] = [];
  loading = false;
  errorMessage = '';

  selectedRoom: any = null;
modalType: 'detail' | 'delete' | 'add' | null = null;
openedActionRoomId: number | null = null;
formMessage = '';

roomTypes: any[] = [];

roomForm: RoomInputModel = {
  Floor: 1,
  RoomTypeID: 1,
  RoomStatus: 'available'
};

activeTab: 'info' | 'edit' = 'info';
roomTypeForm: RoomTypeInputModel = {
  RoomTypeID: 0,
  TypeName: '',
  PricePerHour: 0,
  PricePerNight: 0
};

  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly roomApi = 'http://ntathu.runasp.net/api/Room';
private readonly roomTypeApi = 'http://ntathu.runasp.net/api/RoomType';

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
    this.errorMessage = '';

    this.http.get<any[]>(`${this.roomApi}/room-full-details`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.rooms = data || [];
        // Lấy danh sách loại phòng từ dữ liệu phòng hiện có
        this.roomTypes = this.getUniqueRoomTypes(this.rooms);
        this.loading = false;
        this.cdr.detectChanges();
        console.log('Danh sách phòng:', this.rooms);
      },
      error: (err) => {
        this.loading = false;
        console.error('Lỗi tải danh sách phòng:', err);
        this.errorMessage = 'Không thể tải danh sách phòng từ API.';
        this.cdr.detectChanges();
      }
    });
  }

  get totalRooms(): number {
    return this.rooms.length;
  }

  get availableRooms(): number {
    return this.rooms.filter(r => this.getStatus(r.RoomStatus) === 'available').length;
  }

  get occupiedRooms(): number {
    return this.rooms.filter(r => this.getStatus(r.RoomStatus) === 'occupied').length;
  }

  get cleaningRooms(): number {
    return this.rooms.filter(r => this.getStatus(r.RoomStatus) === 'cleaning').length;
  }

  get bookedRooms(): number {
    return this.rooms.filter(r => this.getStatus(r.RoomStatus) === 'booked').length;
  }

  getStatus(status: string): string {
    return (status || '').trim().toLowerCase();
  }

  getStatusLabel(status: string): string {
    switch (this.getStatus(status)) {
      case 'available': return 'Còn trống';
      case 'occupied': return 'Đang ở';
      case 'cleaning': return 'Đang dọn';
      case 'booked': return 'Đã đặt';
      default: return status || 'Không rõ';
    }
  }

  getUniqueRoomTypes(rooms: any[]): any[] {
  const map = new Map<number, any>();

  rooms.forEach(room => {
    if (room.RoomTypeID && !map.has(room.RoomTypeID)) {
      map.set(room.RoomTypeID, {
        RoomTypeID: room.RoomTypeID,
        TypeName: room.TypeName,
        PricePerHour: room.PricePerHour,
        PricePerNight: room.PricePerNight
      });
    }
  });

  return Array.from(map.values());
}

openAdd(): void {
  this.selectedRoom = null;
  this.modalType = 'add';
  this.formMessage = '';
  this.activeTab = 'info';

  this.roomForm = {
    Floor: 1,
    RoomTypeID: this.roomTypes[0]?.RoomTypeID || 1,
    RoomStatus: 'available'
  };

  this.roomTypeForm = {
    RoomTypeID: this.roomTypes[0]?.RoomTypeID || 0,
    TypeName: this.roomTypes[0]?.TypeName || '',
    PricePerHour: Number(this.roomTypes[0]?.PricePerHour || 0),
    PricePerNight: Number(this.roomTypes[0]?.PricePerNight || 0)
  };
}

  
openDetail(room: any): void {
  this.selectedRoom = room;
  this.modalType = 'detail';
  this.formMessage = '';
  this.openedActionRoomId = null;

  this.roomForm = {
    Floor: room.Floor,
    RoomTypeID: room.RoomTypeID,
    RoomStatus: room.RoomStatus
  };
  this.roomTypeForm = {
  RoomTypeID: room.RoomTypeID,
  TypeName: room.TypeName,
  PricePerHour: Number(room.PricePerHour || 0),
  PricePerNight: Number(room.PricePerNight || 0)
};
}

onRoomTypeChange(): void {
  const selectedType = this.roomTypes.find(
    type => Number(type.RoomTypeID) === Number(this.roomForm.RoomTypeID)
  );

  if (!selectedType) return;

  this.roomTypeForm = {
    RoomTypeID: selectedType.RoomTypeID,
    TypeName: selectedType.TypeName,
    PricePerHour: Number(selectedType.PricePerHour || 0),
    PricePerNight: Number(selectedType.PricePerNight || 0)
  };
}

  openDelete(room: any): void {
    this.selectedRoom = room;
    this.modalType = 'delete';
    this.formMessage = '';
  }

  closeModal(): void {
  this.selectedRoom = null;
  this.modalType = null;
  this.formMessage = '';
  this.openedActionRoomId = null;
}

submitAdd(): void {
  const body: RoomInputModel = {
    Floor: Number(this.roomForm.Floor),
    RoomTypeID: Number(this.roomForm.RoomTypeID),
    RoomStatus: this.roomForm.RoomStatus
  };

  this.http.post(this.roomApi, body, {
    headers: this.getHeaders()
  }).subscribe({
    next: () => {
      this.formMessage = 'Thêm phòng thành công.';
      this.loadRooms();

      setTimeout(() => {
        this.closeModal();
        this.cdr.detectChanges();
      }, 700);
    },
    error: (err) => {
      console.error('Lỗi thêm phòng:', err);
      this.formMessage = err.error?.message || 'Không thể thêm phòng.';
      this.cdr.detectChanges();
    }
  });
}

submitEdit(): void {
  if (!this.selectedRoom) return;

  const roomBody: RoomInputModel = {
    Floor: Number(this.roomForm.Floor),
    RoomTypeID: Number(this.roomForm.RoomTypeID),
    RoomStatus: this.roomForm.RoomStatus
  };

  const typeBody: RoomTypeInputModel = {
    RoomTypeID: Number(this.roomTypeForm.RoomTypeID),
    TypeName: this.roomTypeForm.TypeName,
    PricePerHour: Number(this.roomTypeForm.PricePerHour),
    PricePerNight: Number(this.roomTypeForm.PricePerNight)
  };

  this.http.put(`${this.roomApi}/${this.selectedRoom.RoomID}`, roomBody, {
    headers: this.getHeaders()
  }).subscribe({
    next: () => {
      this.http.put(`${this.roomTypeApi}/${typeBody.RoomTypeID}`, typeBody, {
        headers: this.getHeaders()
      }).subscribe({
        next: () => {
          this.formMessage = 'Cập nhật phòng và giá loại phòng thành công.';
          this.loadRooms();

          setTimeout(() => {
            this.closeModal();
            this.cdr.detectChanges();
          }, 700);
        },
        error: (err) => {
          console.error('Lỗi cập nhật giá loại phòng:', err);
          this.formMessage = err.error?.message || 'Không thể cập nhật giá loại phòng.';
          this.cdr.detectChanges();
        }
      });
    },
    error: (err) => {
      console.error('Lỗi sửa phòng:', err);
      this.formMessage = err.error?.message || 'Không thể cập nhật phòng.';
      this.cdr.detectChanges();
    }
  });
}

  confirmDelete(): void {
    if (!this.selectedRoom) return;

    this.http.delete(`${this.roomApi}/${this.selectedRoom.RoomID}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = `Đã xóa phòng ${this.selectedRoom.RoomNumber} thành công.`;
        this.loadRooms();

        setTimeout(() => {
          this.closeModal();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi xóa phòng:', err);
        this.formMessage = err.error?.message || 'Không thể xóa phòng này.';
        this.cdr.detectChanges();
      }
    });
  }

  trackRoom(index: number, room: any): number {
    return room.RoomID;
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(value || 0)) + 'đ';
  }

  formatDateTime(value: string | null | undefined): string {
    if (!value) return '-';
    return new Date(value).toLocaleString('vi-VN');
  }
}