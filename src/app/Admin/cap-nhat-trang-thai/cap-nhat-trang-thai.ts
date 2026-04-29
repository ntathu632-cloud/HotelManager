import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 

@Component({
  selector: 'app-cap-nhat-trang-thai',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cap-nhat-trang-thai.html',
  styleUrl: './cap-nhat-trang-thai.css'
})
export class CapNhatTrangThai {
  // 1. Khai báo danh sách phòng (24 phòng theo giả thiết 3 tầng x 8 phòng)
  rooms: any[] = [
    { roomNumber: '101', currentStatus: 'Available', newStatus: 'Available' },
    { roomNumber: '102', currentStatus: 'Occupied', newStatus: 'Occupied' },
    { roomNumber: '201', currentStatus: 'Cleaning', newStatus: 'Cleaning' },
    { roomNumber: '301', currentStatus: 'Booked', newStatus: 'Booked' },
    // Bà có thể thêm các phòng từ 103-108, 202-208... vào đây nha
  ];

  statuses: string[] = ['Available', 'Occupied', 'Cleaning', 'Booked'];
  
  // 2. Khai báo biến lọc (Phải nằm riêng biệt trong class)
  selectedFilter: string = 'All'; 

  // 3. Hàm cập nhật trạng thái
  capNhat(room: any) {
    if (room.currentStatus === room.newStatus) {
      alert(`Phòng ${room.roomNumber} vẫn đang ở trạng thái ${room.currentStatus}`);
      return;
    }
    room.currentStatus = room.newStatus;
    alert(`Đã cập nhật phòng ${room.roomNumber} sang trạng thái: ${room.newStatus}`);
  }

  // 4. Hàm lọc phòng (Cái này gọi là Getter, phải nằm riêng biệt)
  get filteredRooms() {
    if (this.selectedFilter === 'All') {
      return this.rooms;
    }
    return this.rooms.filter(room => room.currentStatus === this.selectedFilter);
  }
}