import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface ServiceOrder {
  OrderID: number;
  BookingID?: number;
  ServiceID: number;
  ServiceName: string;
  Quantity: number;
  PriceAtOrder: number;
  TotalPrice: number;
  OrderTime: string;
  OrderStatus: string;
  ProcessedTime?: string;
  ProcessedBy?: number;
  ProcessedByName?: string;
  RoomNumber: string;
  CustomerName: string;
}
  
interface HotelService {
  ServiceID: number;
  ServiceName: string;
  Unit: string;
  Price: number;
  StockQuantity: number;
  ServiceStatus: string;
}

interface User {
  UserID: number;
  FullName: string;
  Roles: string;
}

@Component({
  selector: 'app-quan-ly-dich-vu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './quan-ly-dich-vu.html',
  styleUrl: './quan-ly-dich-vu.css',
})
export class QuanLyDichVu implements OnInit {
  pendingOrders: ServiceOrder[] = [];
  processedOrders: ServiceOrder[] = [];
  hotelServices: HotelService[] = [];
  users: User[] = [];
  loading = false;
  errorMessage = '';
  formMessage = '';

  selectedOrder: ServiceOrder | null = null;
  modalType: 'edit' | 'delete' | 'process' | null = null;
  activeTab: 'pending' | 'processed' = 'pending';
  mainTab: 'orders' | 'services' = 'orders';

  summary = {
    pendingCount: 0,
    processedCount: 0,
    processedRevenue: 0
  };

  orderForm = {
    BookingID: 0,
    ServiceID: 0,
    Quantity: 1,
    OrderTime: '',
    PriceAtOrder: 0,
    OrderStatus: 'Pending',
    ProcessedTime: '',
    ProcessedBy: null as number | null
  };

  processForm = {
    ProcessedBy: 0
  };

  searchQuery = '';
  serviceForm = {
  ServiceID: 0,
  ServiceName: '',
  Unit: '',
  Price: 0,
  StockQuantity: 0,
  ServiceStatus: 'Đang kinh doanh'
};

serviceModalType: 'addService' | 'editService' | 'deleteService' | null = null;
selectedService: HotelService | null = null;
  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly orderServiceApi = 'http://ntathu.runasp.net/api/OrderService';
  private readonly serviceApi = 'http://ntathu.runasp.net/api/Service';
  private readonly userApi = 'http://ntathu.runasp.net/api/User';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadAllData();
    }
  }

  // Lấy token đăng nhập để gửi kèm API
  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Tải toàn bộ dữ liệu đơn dịch vụ
  loadAllData(): void {
    this.errorMessage = '';
    this.loadServices();
    this.loadUsers();
    this.loadPendingOrders();
    this.loadProcessedOrders();
    this.loadSummary();
  }

  // Lấy danh sách danh mục dịch vụ
loadServices(): void {
  this.http.get<HotelService[]>(this.serviceApi, {
    headers: this.getHeaders()
  }).subscribe({
    next: (data) => {
      this.hotelServices = data || [];
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Lỗi tải danh mục dịch vụ:', err);
      this.errorMessage = 'Không thể tải danh mục dịch vụ.';
      this.cdr.detectChanges();
    }
  });
}

loadUsers(): void {
  this.http.get<User[]>(this.userApi, {
    headers: this.getHeaders()
  }).subscribe({
    next: (data) => {
      // lọc bỏ customer
      this.users = (data || []).filter(u => u.Roles !== 'Customer');
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Lỗi tải danh sách user:', err);
      this.cdr.detectChanges();
    }
  });
}

  // Lấy danh sách dịch vụ chờ xử lý
  loadPendingOrders(): void {
    this.http.get<ServiceOrder[]>(`${this.orderServiceApi}/pending`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.pendingOrders = data || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi tải dịch vụ chờ xử lý:', err);
        this.errorMessage = 'Không thể tải danh sách dịch vụ chờ xử lý.';
        this.cdr.detectChanges();
      }
    });
  }

  // Lấy danh sách dịch vụ đã xử lý
  loadProcessedOrders(): void {
    this.http.get<ServiceOrder[]>(`${this.orderServiceApi}/processed`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.processedOrders = data || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi tải dịch vụ đã xử lý:', err);
        this.errorMessage = 'Không thể tải danh sách dịch vụ đã xử lý.';
        this.cdr.detectChanges();
      }
    });
  }

  // Lấy số liệu tóm tắt
  loadSummary(): void {
    this.http.get<any>(`${this.orderServiceApi}/summary`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.summary = {
          pendingCount: data.pendingCount || data.PendingCount || 0,
          processedCount: data.processedCount || data.ProcessedCount || 0,
          processedRevenue: data.processedRevenue || data.ProcessedRevenue || 0
        };
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi tải tóm tắt dịch vụ:', err);
        this.cdr.detectChanges();
      }
    });
  }

  // Lọc dịch vụ chờ xử lý theo tên, phòng, khách
  get filteredPendingOrders(): ServiceOrder[] {
    if (!this.searchQuery.trim()) return this.pendingOrders;

    const keyword = this.searchQuery.toLowerCase();

    return this.pendingOrders.filter(o =>
      o.ServiceName?.toLowerCase().includes(keyword) ||
      o.RoomNumber?.toLowerCase().includes(keyword) ||
      o.CustomerName?.toLowerCase().includes(keyword)
    );
  }

  // Lọc dịch vụ đã xử lý theo tên, phòng, khách, nhân viên
  get filteredProcessedOrders(): ServiceOrder[] {
    if (!this.searchQuery.trim()) return this.processedOrders;

    const keyword = this.searchQuery.toLowerCase();

    return this.processedOrders.filter(o =>
      o.ServiceName?.toLowerCase().includes(keyword) ||
      o.RoomNumber?.toLowerCase().includes(keyword) ||
      o.CustomerName?.toLowerCase().includes(keyword) ||
      o.ProcessedByName?.toLowerCase().includes(keyword)
    );
  }

  // Mở popup sửa đơn dịch vụ
  openEdit(order: ServiceOrder): void {
    this.selectedOrder = order;
    this.modalType = 'edit';
    this.formMessage = '';

    this.orderForm = {
      BookingID: Number(order.BookingID || 0),
      ServiceID: Number(order.ServiceID || 0),
      Quantity: Number(order.Quantity || 1),
      OrderTime: this.toInputDateTime(order.OrderTime),
      PriceAtOrder: Number(order.PriceAtOrder || 0),
      OrderStatus: order.OrderStatus || 'Pending',
      ProcessedTime: order.ProcessedTime ? this.toInputDateTime(order.ProcessedTime) : '',
      ProcessedBy: order.ProcessedBy || null
    };
  }

  // Mở popup xác nhận xử lý dịch vụ
  openProcess(order: ServiceOrder): void {
    this.selectedOrder = order;
    this.modalType = 'process';
    this.formMessage = '';

    this.processForm = {
      ProcessedBy: 0
    };
  }

  // Mở popup xoá đơn dịch vụ
  openDelete(order: ServiceOrder): void {
    this.selectedOrder = order;
    this.modalType = 'delete';
    this.formMessage = '';
  }

  closeModal(): void {
    this.selectedOrder = null;
    this.modalType = null;
    this.formMessage = '';
  }

  openAddService(): void {
  this.selectedService = null;
  this.serviceModalType = 'addService';
  this.formMessage = '';

  this.serviceForm = {
    ServiceID: 0,
    ServiceName: '',
    Unit: '',
    Price: 0,
    StockQuantity: 0,
    ServiceStatus: 'Đang kinh doanh'
  };
}

openEditService(service: HotelService): void {
  this.selectedService = service;
  this.serviceModalType = 'editService';
  this.formMessage = '';

  this.serviceForm = {
    ServiceID: service.ServiceID,
    ServiceName: service.ServiceName,
    Unit: service.Unit,
    Price: Number(service.Price || 0),
    StockQuantity: Number(service.StockQuantity || 0),
    ServiceStatus: service.ServiceStatus
  };
}

openDeleteService(service: HotelService): void {
  this.selectedService = service;
  this.serviceModalType = 'deleteService';
  this.formMessage = '';
}

closeServiceModal(): void {
  this.selectedService = null;
  this.serviceModalType = null;
  this.formMessage = '';
}

  // Cập nhật đầy đủ thuộc tính đơn dịch vụ
  submitEdit(): void {
    if (!this.selectedOrder) return;

    const body = {
      BookingID: Number(this.orderForm.BookingID),
      ServiceID: Number(this.orderForm.ServiceID),
      Quantity: Number(this.orderForm.Quantity),
      OrderTime: this.orderForm.OrderTime,
      PriceAtOrder: Number(this.orderForm.PriceAtOrder),
      OrderStatus: this.orderForm.OrderStatus,
      ProcessedTime: this.orderForm.ProcessedTime || null,
      ProcessedBy: this.orderForm.ProcessedBy ? Number(this.orderForm.ProcessedBy) : null
    };

    this.http.put(`${this.orderServiceApi}/${this.selectedOrder.OrderID}`, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Cập nhật đơn dịch vụ thành công.';
        this.loadAllData();

        setTimeout(() => {
          this.closeModal();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi cập nhật đơn dịch vụ:', err);
        this.formMessage = err.error?.message || 'Không thể cập nhật đơn dịch vụ.';
        this.cdr.detectChanges();
      }
    });
  }

  // Chuyển đơn dịch vụ sang trạng thái đã xử lý
  submitProcess(): void {
    if (!this.selectedOrder) return;

    if (!this.processForm.ProcessedBy) {
      this.formMessage = 'Vui lòng nhập mã nhân viên xử lý.';
      return;
    }

    const body = {
      ProcessedBy: Number(this.processForm.ProcessedBy)
    };

    this.http.put(`${this.orderServiceApi}/process/${this.selectedOrder.OrderID}`, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Đã xử lý dịch vụ thành công.';
        this.loadAllData();

        setTimeout(() => {
          this.closeModal();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi xử lý dịch vụ:', err);
        this.formMessage = err.error?.message || 'Không thể xử lý dịch vụ.';
        this.cdr.detectChanges();
      }
    });
  }

  // Xoá đơn dịch vụ
  confirmDelete(): void {
    if (!this.selectedOrder) return;

    this.http.delete(`${this.orderServiceApi}/${this.selectedOrder.OrderID}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Xoá đơn dịch vụ thành công.';
        this.loadAllData();

        setTimeout(() => {
          this.closeModal();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi xoá đơn dịch vụ:', err);
        this.formMessage = err.error?.message || 'Không thể xoá đơn dịch vụ.';
        this.cdr.detectChanges();
      }
    });
  }

  submitAddService(): void {
  const body = {
    ServiceName: this.serviceForm.ServiceName,
    Unit: this.serviceForm.Unit,
    Price: Number(this.serviceForm.Price),
    StockQuantity: Number(this.serviceForm.StockQuantity),
    ServiceStatus: this.serviceForm.ServiceStatus
  };

  this.http.post(this.serviceApi, body, {
    headers: this.getHeaders()
  }).subscribe({
    next: () => {
      this.formMessage = 'Thêm dịch vụ thành công.';
      this.loadServices();

      setTimeout(() => {
        this.closeServiceModal();
        this.cdr.detectChanges();
      }, 700);
    },
    error: (err) => {
      console.error('Lỗi thêm dịch vụ:', err);
      this.formMessage = err.error?.message || 'Không thể thêm dịch vụ.';
      this.cdr.detectChanges();
    }
  });
}

submitEditService(): void {
  if (!this.selectedService) return;

  const body = {
    ServiceID: Number(this.serviceForm.ServiceID),
    ServiceName: this.serviceForm.ServiceName,
    Unit: this.serviceForm.Unit,
    Price: Number(this.serviceForm.Price),
    StockQuantity: Number(this.serviceForm.StockQuantity),
    ServiceStatus: this.serviceForm.ServiceStatus
  };

  this.http.put(`${this.serviceApi}/${this.selectedService.ServiceID}`, body, {
    headers: this.getHeaders()
  }).subscribe({
    next: () => {
      this.formMessage = 'Cập nhật dịch vụ thành công.';
      this.loadServices();

      setTimeout(() => {
        this.closeServiceModal();
        this.cdr.detectChanges();
      }, 700);
    },
    error: (err) => {
      console.error('Lỗi sửa dịch vụ:', err);
      this.formMessage = err.error?.message || 'Không thể cập nhật dịch vụ.';
      this.cdr.detectChanges();
    }
  });
}

confirmDeleteService(): void {
  if (!this.selectedService) return;

  this.http.delete(`${this.serviceApi}/${this.selectedService.ServiceID}`, {
    headers: this.getHeaders()
  }).subscribe({
    next: () => {
      this.formMessage = 'Xoá dịch vụ thành công.';
      this.loadServices();

      setTimeout(() => {
        this.closeServiceModal();
        this.cdr.detectChanges();
      }, 700);
    },
    error: (err) => {
      console.error('Lỗi xoá dịch vụ:', err);
      this.formMessage = err.error?.message || 'Không thể xoá dịch vụ.';
      this.cdr.detectChanges();
    }
  });
}

  setTab(tab: 'pending' | 'processed'): void {
    this.activeTab = tab;
  }

  setMainTab(tab: 'orders' | 'services'): void {
  this.mainTab = tab;
}

  // Đổi ngày giờ từ API sang dạng nhập trong input datetime-local
  toInputDateTime(value: string | null | undefined): string {
    if (!value) return '';

    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60000);

    return localDate.toISOString().slice(0, 16);
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(value || 0)) + 'đ';
  }

  formatDateTime(value: string | null | undefined): string {
    if (!value) return '-';
    return new Date(value).toLocaleString('vi-VN');
  }

  getOrderStatusLabel(status: string): string {
  switch (status) {
    case 'Pending':
      return 'Chờ xử lý';
    case 'Processed':
      return 'Đã xử lý';
    default:
      return status;
  }
}

  trackOrder(index: number, order: ServiceOrder): number {
    return order.OrderID;
  }
}