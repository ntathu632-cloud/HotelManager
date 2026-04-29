import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-so-do-phong',
  templateUrl: './so-do-phong.html',
  styleUrls: ['./so-do-phong.css'],
  imports: [CommonModule, FormsModule]
})
export class SoDoPhongComponent {
  currentFloor: number = 1;
  filterStatus: string = 'All'; // Trạng thái đang lọc

  // Modal state
  isModalOpen: boolean = false;
  modalType: string = ''; // 'customer', 'swap', 'out', 'edit'
  selectedRoom: any = null;

  // Form data
  customerForm = { name: '', phone: '', email: '', checkIn: '', checkOut: '' };
  swapForm = { targetFloor: 1, targetRoomId: '' };
  checkOutForm = { notes: '', damage: 'none', extraCharges: 0 };
  editRoomForm = { type: '', price: '', notes: '' };

  // Dữ liệu mẫu 24 phòng (3 tầng x 8 phòng)
  allRooms = Array.from({ length: 24 }, (_, i) => {
    const id = 100 + (Math.floor(i / 8) * 100) + (i % 8 + 1);
    const statuses = ['Trong', 'Dang-o', 'Dang-don', 'Da-dat'];
    const types = ['Suite', 'Deluxe', 'Standard'];
    
    return {
      id: id,
      floor: Math.floor(i / 8) + 1,
      type: types[Math.floor(Math.random() * types.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      price: '400,000'
    };
  });

  tangHienTai: number = 1; // Biến để lưu tầng hiện tại

  // Hàm lấy phòng theo tầng hiện tại
  get roomsInFloor() {
    return this.allRooms.filter(room => room.floor === this.currentFloor);
  }

  // Thay đổi tầng
  changeFloor(floor: number) {
    this.currentFloor = floor;
  }

  // Bộ lọc trạng thái
  setFilter(status: string) {
    this.filterStatus = status;
  }

  // Mở modal form
  openForm(action: string, room: any) {
    this.selectedRoom = room;
    this.modalType = action;
    this.isModalOpen = true;
    this.resetForms();
  }

  // Đóng modal
  closeModal() {
    this.isModalOpen = false;
    this.modalType = '';
    this.selectedRoom = null;
    this.resetForms();
  }

  // Reset tất cả form
  resetForms() {
    this.customerForm = { name: '', phone: '', email: '', checkIn: '', checkOut: '' };
    this.swapForm = { targetFloor: 1, targetRoomId: '' };
    this.checkOutForm = { notes: '', damage: 'none', extraCharges: 0 };
    this.editRoomForm = { type: '', price: '', notes: '' };
  }

  // Xử lý submit form
  submitForm() {
    switch(this.modalType) {
      case 'customer':
        console.log('Customer info:', this.customerForm);
        alert(`Đã lưu thông tin khách: ${this.customerForm.name}`);
        break;
      case 'swap':
        console.log('Swap room:', this.swapForm);
        alert(`Đã chuyển phòng ${this.selectedRoom.id} sang phòng ${this.swapForm.targetRoomId}`);
        break;
      case 'out':
        console.log('Check out:', this.checkOutForm);
        alert(`Đã checkout phòng ${this.selectedRoom.id}`);
        break;
      case 'edit':
        console.log('Edit room:', this.editRoomForm);
        alert(`Đã cập nhật phòng ${this.selectedRoom.id}`);
        break;
    }
    this.closeModal();
  }
}