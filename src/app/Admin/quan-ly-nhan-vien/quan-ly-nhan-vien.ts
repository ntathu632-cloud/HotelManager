import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Employee {
  id: number;
  code: string;
  name: string;
  position: string;
  department: string;
  status: 'active' | 'on-leave';
  rating: number;
  avatar: string;
}

@Component({
  selector: 'app-quan-ly-nhan-vien',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './quan-ly-nhan-vien.html',
  styleUrl: './quan-ly-nhan-vien.css'
})
export class QuanLyNhanVien {
  // Danh sách nhân viên
  employees: Employee[] = [
    { id: 1, code: 'NV001', name: 'Nguyễn Anh Thư', position: 'Quản lý', department: 'Hành chính', status: 'active', rating: 5.0, avatar: '👩‍💼' },
    { id: 2, code: 'NV002', name: 'Trần Minh Tâm', position: 'Lễ tân', department: 'Tiền sảnh', status: 'active', rating: 4.8, avatar: '👨‍💻' },
    { id: 3, code: 'NV003', name: 'Lê Thị Hoa', position: 'Phục vụ', department: 'Nhà hàng', status: 'on-leave', rating: 4.5, avatar: '👩‍🍳' },
    { id: 4, code: 'NV004', name: 'Phạm Hùng', position: 'Bảo vệ', department: 'An ninh', status: 'active', rating: 4.9, avatar: '👮' },
  ];

  // Tự động lấy 3 người rating cao nhất
  get topEmployees() {
    return [...this.employees].sort((a, b) => b.rating - a.rating).slice(0, 3);
  }

  deleteEmployee(id: number) {
    if (confirm('⚠️ Bạn có chắc muốn xóa nhân viên này?')) {
      this.employees = this.employees.filter(e => e.id !== id);
    }
  }

  openAddModal() {
    console.log('Mở modal thêm nhân viên');
  }
}