import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RoomService } from '../../services/room.services';
import { Room } from '../../model/model';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rooms.html',
  styleUrl: './rooms.css',
})
export class RoomList implements OnInit {
  rooms: Room[] = [
    {
        roomID: 1, roomNumber   : '101', roomTypeID: 1, roomStatus: 'Available', floor: 1,
      roomType: { roomTypeID: 1, typeName: 'Standard', pricePerHour: 50000, pricePerNight: 350000 }
    },
    {
      roomID: 2, roomNumber: '102', roomTypeID: 2, roomStatus: 'Occupied', floor: 1,
      roomType: { roomTypeID: 2, typeName: 'Deluxe', pricePerHour: 80000, pricePerNight: 550000 }
    },
    {
      roomID: 3, roomNumber: '201', roomTypeID: 3, roomStatus: 'Cleaning', floor: 2,
      roomType: { roomTypeID: 3, typeName: 'Suite', pricePerHour: 150000, pricePerNight: 1200000 }
    },
    {
      roomID: 4, roomNumber: '202', roomTypeID: 1, roomStatus: 'Booked', // Thêm trạng thái Đã đặt
      roomType: { roomTypeID: 1, typeName: 'Standard', pricePerHour: 50000, pricePerNight: 350000 },
      floor: 0
    },
    {
      roomID: 6, roomNumber: '302', roomTypeID: 3, roomStatus: 'Available', floor: 3,
      roomType: { roomTypeID: 3, typeName: 'Suite', pricePerHour: 150000, pricePerNight: 1200000 }
    },
    {
      roomID: 7, roomNumber: '401', roomTypeID: 1, roomStatus: 'Cleaning',
      roomType: { roomTypeID: 1, typeName: 'Standard', pricePerHour: 50000, pricePerNight: 350000 },
      floor: 0
    },
    {
      roomID: 8, roomNumber: '402', roomTypeID: 2, roomStatus: 'Booked',
      roomType: { roomTypeID: 2, typeName: 'Deluxe', pricePerHour: 80000, pricePerNight: 550000 },
      floor: 0
    },
    {
      roomID: 9, roomNumber: '501', roomTypeID: 3, roomStatus: 'Occupied',
      roomType: { roomTypeID: 3, typeName: 'Suite', pricePerHour: 150000, pricePerNight: 1200000 },
      floor: 0
    },
    {
      roomID: 10, roomNumber: '502', roomTypeID: 1, roomStatus: 'Available',
      roomType: { roomTypeID: 1, typeName: 'Standard', pricePerHour: 50000, pricePerNight: 350000 },
      floor: 0
    }
  ];
  
  
  constructor(private roomService: RoomService) {}

  ngOnInit(): void {
    this.loadRooms();
  }

  loadRooms(): void {
    // 3. Gọi hàm từ Service cho nó sang cái code
    this.roomService.getAllRooms().subscribe({
      next: (data) => {
        this.rooms = data;
        console.log('Phòng về rồi nè bà:', data);
      },
      error: (error) => {
        console.error('Lỗi lấy danh sách phòng:', error);
      }
    });
  }

  // Hàm này để đếm số lượng phòng theo trạng thái nè
getCount(status: string): number {
  return this.rooms.filter(room => room.roomStatus === status).length;
}

// Hàm xóa phòng
xoaPhong(MaPhong: number): void {
  if (confirm('Bà có chắc muốn xóa phòng này không?')) {
    this.roomService.deleteRoom(MaPhong).subscribe({
      next: () => {
        alert('Đã xóa thành công!');
        this.loadRooms(); // Gọi lại hàm lấy danh sách để cập nhật giao diện
      },
      error: (err) => console.error('Lỗi khi xóa:', err)
    });
  }
}

// Hàm mở form sửa phòng
suaPhong(phong: Room): void {
  console.log('Thông tin phòng cần sửa:', phong);
  alert('Bà đang chọn sửa phòng: ' + phong.roomNumber);
  // Sau này bà sẽ dùng logic để hiện Popup/Modal chứa thông tin 'phong' ở đây
}

// Hàm cho nút Thêm phòng (nếu ở trên bà có gọi moModalThem)
moModalThem(): void {
  alert('Mở form thêm phòng mới nè!');
}
}