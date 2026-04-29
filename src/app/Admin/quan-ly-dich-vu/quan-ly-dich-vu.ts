import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Service {
  id: number;
  name: string;
  category: string;
  price: number;
  duration: number;
  description: string;
  status: 'active' | 'inactive' | 'maintenance';
  image?: string;
  roomNumber?: string;
  bookingTime?: string;
  requestStatus?: 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

@Component({
  selector: 'app-quan-ly-dich-vu',
  imports: [CommonModule, FormsModule],
  templateUrl: './quan-ly-dich-vu.html',
  styleUrl: './quan-ly-dich-vu.css',
})
export class QuanLyDichVu {
  // Services List
  services: Service[] = [
    { id: 1, name: 'Room Service', category: 'food', price: 50000, duration: 30, description: 'Đặt thức ăn đến phòng', status: 'active', image: '🍽️' },
    { id: 2, name: 'Laundry Service', category: 'laundry', price: 30000, duration: 24, description: 'Giặt ủi quần áo', status: 'active', image: '👔' },
    { id: 3, name: 'Spa & Massage', category: 'spa', price: 200000, duration: 60, description: 'Dịch vụ spa toàn thân', status: 'active', image: '💆' },
    { id: 4, name: 'Room Cleaning', category: 'cleaning', price: 100000, duration: 45, description: 'Vệ sinh phòng thêm', status: 'active', image: '🧹' },
    { id: 5, name: 'Wake-up Call', category: 'misc', price: 0, duration: 5, description: 'Dịch vụ báo thức', status: 'active', image: '📞' },
    { id: 6, name: 'Airport Transfer', category: 'transport', price: 150000, duration: 60, description: 'Chuyên chở sân bay', status: 'active', image: '🚗' },
  ];

  // Service Bookings
  bookings: Service[] = [
    { id: 101, name: 'Room Service', category: 'food', price: 50000, duration: 30, description: 'Đặt thức ăn đến phòng', status: 'active', roomNumber: '305', bookingTime: '14:30', requestStatus: 'pending' },
    { id: 102, name: 'Spa & Massage', category: 'spa', price: 200000, duration: 60, description: 'Dịch vụ spa toàn thân', status: 'active', roomNumber: '401', bookingTime: '18:00', requestStatus: 'confirmed' },
    { id: 103, name: 'Laundry Service', category: 'laundry', price: 30000, duration: 24, description: 'Giặt ủi quần áo', status: 'active', roomNumber: '302', bookingTime: '09:00', requestStatus: 'completed' },
  ];

  // UI States
  isModalOpen: boolean = false;
  isBookingModalOpen: boolean = false;
  modalType: 'add' | 'edit' | 'book' = 'add';
  searchQuery: string = '';
  filterCategory: string = 'all';
  filterStatus: string = 'all';
  selectedService: Service | null = null;

  // Form Data
  serviceForm = { 
    name: '', 
    category: 'food', 
    price: 0, 
    duration: 30, 
    description: '',
    status: 'active' as 'active' | 'inactive' | 'maintenance'
  };

  bookingForm = {
    roomNumber: '',
    bookingTime: '',
    notes: ''
  };

  // Stats
  get totalServices() { return this.services.length; }
  get activeServices() { return this.services.filter(s => s.status === 'active').length; }
  get totalBookings() { return this.bookings.length; }
  get pendingBookings() { return this.bookings.filter(b => b.requestStatus === 'pending').length; }

  // Filtered Services
  get filteredServices() {
    let result = this.services;

    if (this.filterCategory !== 'all') {
      result = result.filter(s => s.category === this.filterCategory);
    }

    if (this.filterStatus !== 'all') {
      result = result.filter(s => s.status === this.filterStatus);
    }

    if (this.searchQuery) {
      result = result.filter(s => 
        s.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }

    return result;
  }

  // Filtered Bookings
  get filteredBookings() {
    if (!this.searchQuery) return this.bookings;
    return this.bookings.filter(b => 
      b.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      b.roomNumber?.includes(this.searchQuery)
    );
  }

  // Category labels
  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      'food': 'Thức Ăn',
      'laundry': 'Giặt Ủi',
      'spa': 'Spa & Wellness',
      'cleaning': 'Vệ Sinh',
      'transport': 'Vận Chuyển',
      'misc': 'Khác'
    };
    return labels[category] || category;
  }

  // Status labels
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'active': 'Hoạt Động',
      'inactive': 'Vô Hiệu',
      'maintenance': 'Bảo Trì'
    };
    return labels[status] || status;
  }

  getRequestStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'Chờ Xử Lý',
      'confirmed': 'Đã Xác Nhận',
      'completed': 'Hoàn Thành',
      'cancelled': 'Hủy'
    };
    return labels[status] || status;
  }

  // Modal functions
  openAddServiceModal() {
    this.modalType = 'add';
    this.selectedService = null;
    this.resetServiceForm();
    this.isModalOpen = true;
  }

  openEditServiceModal(service: Service) {
    this.modalType = 'edit';
    this.selectedService = service;
    this.serviceForm = { 
      name: service.name, 
      category: service.category, 
      price: service.price, 
      duration: service.duration, 
      description: service.description,
      status: service.status
    };
    this.isModalOpen = true;
  }

  openBookingModal(service: Service) {
    this.selectedService = service;
    this.resetBookingForm();
    this.isBookingModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.selectedService = null;
    this.resetServiceForm();
  }

  closeBookingModal() {
    this.isBookingModalOpen = false;
    this.selectedService = null;
    this.resetBookingForm();
  }

  resetServiceForm() {
    this.serviceForm = { name: '', category: 'food', price: 0, duration: 30, description: '', status: 'active' };
  }

  resetBookingForm() {
    this.bookingForm = { roomNumber: '', bookingTime: '', notes: '' };
  }

  // Submit functions
  submitService() {
    if (this.modalType === 'add') {
      const newService: Service = {
        id: Math.max(...this.services.map(s => s.id), 0) + 1,
        ...this.serviceForm,
        status: this.serviceForm.status as 'active' | 'inactive' | 'maintenance'
      };
      this.services.push(newService);
      alert('✅ Thêm dịch vụ thành công!');
    } else if (this.modalType === 'edit' && this.selectedService) {
      const index = this.services.findIndex(s => s.id === this.selectedService!.id);
      if (index >= 0) {
        this.services[index] = { ...this.selectedService, ...this.serviceForm };
        alert('✅ Cập nhật dịch vụ thành công!');
      }
    }
    this.closeModal();
  }

  submitBooking() {
    if (this.selectedService) {
      const newBooking: Service = {
        ...this.selectedService,
        id: Math.max(...this.bookings.map(b => b.id), 0) + 1,
        roomNumber: this.bookingForm.roomNumber,
        bookingTime: this.bookingForm.bookingTime,
        requestStatus: 'pending'
      };
      this.bookings.push(newBooking);
      alert('✅ Đặt dịch vụ thành công!');
      this.closeBookingModal();
    }
  }

  deleteService(serviceId: number) {
    if (confirm('⚠️ Bạn chắc chắn muốn xóa dịch vụ này?')) {
      this.services = this.services.filter(s => s.id !== serviceId);
      alert('✅ Xóa dịch vụ thành công!');
    }
  }

  updateBookingStatus(bookingId: number, newStatus: string) {
    const booking = this.bookings.find(b => b.id === bookingId);
    if (booking) {
      booking.requestStatus = newStatus as 'pending' | 'confirmed' | 'completed' | 'cancelled';
      alert(`✅ Cập nhật trạng thái thành: ${this.getRequestStatusLabel(newStatus)}`);
    }
  }

  cancelBooking(bookingId: number) {
    if (confirm('⚠️ Bạn chắc chắn muốn hủy lịch đặt này?')) {
      this.bookings = this.bookings.filter(b => b.id !== bookingId);
      alert('✅ Hủy lịch đặt thành công!');
    }
  }
}
