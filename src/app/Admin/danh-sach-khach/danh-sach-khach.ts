import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Customer {
  CustomerID: number;
  FullName: string;
  IdentityCard: string;
  PhoneNumber?: string;
  Gender?: string;
  BirthDate?: string;
  Address?: string;
  Nationality?: string;
  Email?: string;

  Segment?: string;
  VisitCount?: number;
  TotalSpent?: number;
}

@Component({
  selector: 'app-danh-sach-khach',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './danh-sach-khach.html',
  styleUrl: './danh-sach-khach.css'
})
export class DanhSachKhach implements OnInit {
  searchQuery = '';
  selectedType = 'all';

  customers: Customer[] = [];
  loading = false;
  errorMessage = '';
  formMessage = '';

  selectedCustomer: Customer | null = null;
  modalType: 'detail' | 'add' | 'edit' | 'delete' | null = null;

  customerForm: Customer = {
    CustomerID: 0,
    FullName: '',
    IdentityCard: '',
    PhoneNumber: '',
    Gender: '',
    BirthDate: '',
    Address: '',
    Nationality: 'Việt Nam',
    Email: ''
  };

  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly customerApi = 'http://ntathu.runasp.net/api/Customer';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadCustomers();
    }
  }

  // Lấy token đăng nhập để gửi kèm API
  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Lấy danh sách khách hàng từ API
  loadCustomers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<Customer[]>(this.customerApi, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.customers = data || [];
        this.loading = false;
        this.cdr.detectChanges();
        this.loadCustomerOverviews();
      },
      error: (err) => {
        console.error('Lỗi tải danh sách khách hàng:', err);
        this.errorMessage = 'Không thể tải danh sách khách hàng.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Lấy thêm phân loại, số lần ở và tổng chi tiêu cho từng khách
  loadCustomerOverviews(): void {
    this.customers.forEach((customer, index) => {
      this.http.get<any>(`${this.customerApi}/${customer.CustomerID}/overview`, {
        headers: this.getHeaders()
      }).subscribe({
        next: (data) => {
          this.customers[index] = {
            ...customer,
            Segment: data.segment ?? data.Segment ?? 'new',
            VisitCount: Number(data.visitCount ?? data.VisitCount ?? 0),
            TotalSpent: Number(data.totalSpent ?? data.TotalSpent ?? 0)
          };

          this.cdr.detectChanges();
        },
        error: () => {
          this.customers[index] = {
            ...customer,
            Segment: 'new',
            VisitCount: 0,
            TotalSpent: 0
          };

          this.cdr.detectChanges();
        }
      });
    });
  }

  // Lọc khách hàng theo từ khóa và phân loại khách
  get filteredCustomers(): Customer[] {
    const keyword = this.searchQuery.toLowerCase().trim();

    return this.customers.filter(c => {
      const matchSearch =
        !keyword ||
        c.FullName?.toLowerCase().includes(keyword) ||
        c.IdentityCard?.toLowerCase().includes(keyword) ||
        c.PhoneNumber?.toLowerCase().includes(keyword) ||
        c.Email?.toLowerCase().includes(keyword);

      const matchType =
        this.selectedType === 'all' ||
        c.Segment === this.selectedType;

      return matchSearch && matchType;
    });
  }

  // Đếm khách theo từng phân loại
  get totalCustomers(): number {
    return this.customers.length;
  }

  get vipCustomers(): number {
    return this.customers.filter(c => c.Segment === 'vip').length;
  }

  get loyalCustomers(): number {
    return this.customers.filter(c => c.Segment === 'loyal').length;
  }

  get newCustomers(): number {
    return this.customers.filter(c => c.Segment === 'new').length;
  }

  // Hiển thị tên phân loại khách hàng
  getCustomerTypeLabel(segment: string | undefined): string {
    switch (segment) {
      case 'vip':
        return 'Khách VIP';
      case 'loyal':
        return 'Thân thiết';
      default:
        return 'Khách mới';
    }
  }

  // Định dạng tiền Việt Nam
  formatMoney(value: number | undefined): string {
    return new Intl.NumberFormat('vi-VN').format(Number(value || 0)) + 'đ';
  }
    // Định dạng ngày sinh
  formatDate(value: string | undefined): string {
    if (!value) return 'Chưa có';
    return new Date(value).toLocaleDateString('vi-VN');
  }

  // Reset form khách hàng
  resetCustomerForm(): void {
    this.customerForm = {
      CustomerID: 0,
      FullName: '',
      IdentityCard: '',
      PhoneNumber: '',
      Gender: '',
      BirthDate: '',
      Address: '',
      Nationality: 'Việt Nam',
      Email: ''
    };
  }

  // Mở popup thêm khách hàng
  openAdd(): void {
    this.selectedCustomer = null;
    this.modalType = 'add';
    this.formMessage = '';
    this.resetCustomerForm();
  }

  // Mở popup xem chi tiết khách hàng
  openDetail(customer: Customer): void {
    this.selectedCustomer = customer;
    this.modalType = 'detail';
    this.formMessage = '';
  }

  // Mở popup sửa khách hàng
  openEdit(customer: Customer): void {
    this.selectedCustomer = customer;
    this.modalType = 'edit';
    this.formMessage = '';

    this.customerForm = {
      CustomerID: customer.CustomerID,
      FullName: customer.FullName || '',
      IdentityCard: customer.IdentityCard || '',
      PhoneNumber: customer.PhoneNumber || '',
      Gender: customer.Gender || '',
      BirthDate: customer.BirthDate ? customer.BirthDate.substring(0, 10) : '',
      Address: customer.Address || '',
      Nationality: customer.Nationality || 'Việt Nam',
      Email: customer.Email || ''
    };
  }

  // Mở popup xác nhận xóa khách hàng
  openDelete(customer: Customer): void {
    this.selectedCustomer = customer;
    this.modalType = 'delete';
    this.formMessage = '';
  }

  // Đóng popup
  closeModal(): void {
    this.selectedCustomer = null;
    this.modalType = null;
    this.formMessage = '';
    this.resetCustomerForm();
  }

  // Thêm khách hàng mới
  submitAdd(): void {
    if (!this.customerForm.FullName.trim() || !this.customerForm.IdentityCard.trim()) {
      this.formMessage = 'Vui lòng nhập họ tên và CCCD.';
      return;
    }

    const body = {
      FullName: this.customerForm.FullName,
      IdentityCard: this.customerForm.IdentityCard,
      PhoneNumber: this.customerForm.PhoneNumber,
      Gender: this.customerForm.Gender,
      BirthDate: this.customerForm.BirthDate || null,
      Address: this.customerForm.Address,
      Nationality: this.customerForm.Nationality || 'Việt Nam',
      Email: this.customerForm.Email
    };

    this.http.post(this.customerApi, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Thêm khách hàng thành công.';

        setTimeout(() => {
          this.closeModal();
          this.loadCustomers();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi thêm khách hàng:', err);
        this.formMessage = err.error?.message || 'Không thể thêm khách hàng.';
        this.cdr.detectChanges();
      }
    });
  }

  // Cập nhật thông tin khách hàng
  submitEdit(): void {
    if (!this.selectedCustomer) return;

    if (!this.customerForm.FullName.trim() || !this.customerForm.IdentityCard.trim()) {
      this.formMessage = 'Vui lòng nhập họ tên và CCCD.';
      return;
    }

    const body = {
      CustomerID: this.selectedCustomer.CustomerID,
      FullName: this.customerForm.FullName,
      IdentityCard: this.customerForm.IdentityCard,
      PhoneNumber: this.customerForm.PhoneNumber,
      Gender: this.customerForm.Gender,
      BirthDate: this.customerForm.BirthDate || null,
      Address: this.customerForm.Address,
      Nationality: this.customerForm.Nationality || 'Việt Nam',
      Email: this.customerForm.Email
    };

    this.http.put(`${this.customerApi}/${this.selectedCustomer.CustomerID}`, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Cập nhật khách hàng thành công.';

        setTimeout(() => {
          this.closeModal();
          this.loadCustomers();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi cập nhật khách hàng:', err);
        this.formMessage = err.error?.message || 'Không thể cập nhật khách hàng.';
        this.cdr.detectChanges();
      }
    });
  }

  // Xóa khách hàng sau khi xác nhận trong popup
  confirmDelete(): void {
    if (!this.selectedCustomer) return;

    this.http.delete(`${this.customerApi}/${this.selectedCustomer.CustomerID}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Xóa khách hàng thành công.';

        setTimeout(() => {
          this.closeModal();
          this.loadCustomers();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi xóa khách hàng:', err);
        this.formMessage = err.error?.message || 'Không thể xóa khách hàng.';
        this.cdr.detectChanges();
      }
    });
  }
}