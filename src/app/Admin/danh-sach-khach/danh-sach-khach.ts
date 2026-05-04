import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Customer {
  id: number;
  name: string;
  type: 'VIP' | 'Regular' | 'New';
  email: string;
  phone: string;
  totalBookings: number;
  lastVisit: string;
}

@Component({
  selector: 'app-danh-sach-khach',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './danh-sach-khach.html',
  styleUrl: './danh-sach-khach.css'
})
export class DanhSachKhach {
  searchQuery: string = '';
  selectedType: string = 'all';

  customers: Customer[] = [
    { id: 1, name: 'Trần Quang Hải', type: 'VIP', email: 'hai.tq@gmail.com', phone: '0901234567', totalBookings: 15, lastVisit: '2026-04-20' },
    { id: 2, name: 'Lê Mỹ Linh', type: 'VIP', email: 'linh.le@outlook.com', phone: '0988776655', totalBookings: 12, lastVisit: '2026-04-15' },
    { id: 3, name: 'Robert Johnson', type: 'Regular', email: 'robert.j@yahoo.com', phone: '+1 234 567 89', totalBookings: 5, lastVisit: '2026-04-10' },
    { id: 4, name: 'Nguyễn Văn An', type: 'New', email: 'an.nv@hotmail.com', phone: '0911223344', totalBookings: 1, lastVisit: '2026-04-28' },
    { id: 5, name: 'Phạm Minh Đức', type: 'Regular', email: 'duc.pm@gmail.com', phone: '0933445566', totalBookings: 4, lastVisit: '2026-04-05' },
  ];

  get filteredCustomers() {
    return this.customers.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(this.searchQuery.toLowerCase()) || 
                          c.phone.includes(this.searchQuery);
      const matchType = this.selectedType === 'all' || c.type === this.selectedType;
      return matchSearch && matchType;
    });
  }

  getCustomerTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'VIP': 'Khách VIP',
      'Regular': 'Thân Thiết',
      'New': 'Khách Mới'
    };
    return labels[type] || type;
  }

  deleteCustomer(id: number) {
    if (confirm('⚠️ Bạn có chắc muốn xóa khách hàng này?')) {
      this.customers = this.customers.filter(c => c.id !== id);
    }
  }
}