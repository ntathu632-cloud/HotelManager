import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface VoucherInputModel {
  voucherID?: number;
  voucherCode: string;
  voucherName: string;
  discountType: string;
  discountValue: number;
  minOrderValue: number;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
  quantity: number;
  maxUsePerUser: number;
}

@Component({
  selector: 'app-chuong-trinh-giam-gia',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chuong-trinh-giam-gia.html',
  styleUrl: './chuong-trinh-giam-gia.css',
})
export class ChuongTrinhGiamGia implements OnInit {
  vouchers: any[] = [];
  loading = false;
  errorMessage = '';
  formMessage = '';
  targetMessage = '';
  selectedVoucher: any = null;
  modalType: 'detail' | 'add' | 'delete' | null = null;
  activeTab: 'info' | 'edit' | 'target' = 'info';

  voucherForm: VoucherInputModel = this.getEmptyVoucherForm();

  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly voucherApi = 'http://ntathu.runasp.net/api/Voucher';
  private readonly customerApi = 'http://ntathu.runasp.net/api/Customer';
  private readonly employeeApi = 'http://ntathu.runasp.net/api/Employees';

voucherTargets: any[] = [];
customers: any[] = [];
employees: any[] = [];

targetForm = {
  targetType: 'all_customers',
  customerID: null as number | null,
  employeeID: null as number | null,
  customerSegment: 'new'
};
  ngOnInit(): void {
    console.log('ĐÃ VÀO COMPONENT CHƯƠNG TRÌNH GIẢM GIÁ');
    if (isPlatformBrowser(this.platformId)) {
      this.loadVouchers();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  getEmptyVoucherForm(): VoucherInputModel {
    return {
      voucherCode: '',
      voucherName: '',
      discountType: 'percent',
      discountValue: 0,
      minOrderValue: 0,
      startDate: null,
      endDate: null,
      isActive: true,
      quantity: 0,
      maxUsePerUser: 1
    };
  }

  loadVouchers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<any[]>(this.voucherApi, {
  headers: this.getHeaders()
}).subscribe({
      next: (data) => {
        this.vouchers = data || [];
        this.loading = false;
        this.cdr.detectChanges();
        console.log('Danh sách voucher:', this.vouchers);
      },
      error: (err) => {
        this.loading = false;
        console.error('Lỗi tải voucher:', err);
        this.errorMessage = 'Không thể tải danh sách voucher từ API.';
        this.cdr.detectChanges();
      }
    });
  }

  openAdd(): void {
    this.selectedVoucher = null;
    this.modalType = 'add';
    this.activeTab = 'info';
    this.formMessage = '';
    this.targetMessage = '';
    this.voucherForm = this.getEmptyVoucherForm();
    this.targetForm = {
      targetType: 'all_customers',
      customerID: null,
      employeeID: null,
      customerSegment: 'new'
    };
  }

  openDetail(voucher: any): void {
    this.selectedVoucher = voucher;
    this.modalType = 'detail';
    this.activeTab = 'info';
    this.formMessage = '';

    this.voucherForm = {
      voucherID: voucher.VoucherID ?? voucher.voucherID,
      voucherCode: voucher.VoucherCode ?? voucher.voucherCode ?? '',
      voucherName: voucher.VoucherName ?? voucher.voucherName ?? '',
      discountType: voucher.DiscountType ?? voucher.discountType ?? 'percent',
      discountValue: Number(voucher.DiscountValue ?? voucher.discountValue ?? 0),
      minOrderValue: Number(voucher.MinOrderValue ?? voucher.minOrderValue ?? 0),
      startDate: this.toDateTimeInput(voucher.StartDate ?? voucher.startDate),
      endDate: this.toDateTimeInput(voucher.EndDate ?? voucher.endDate),
      isActive: voucher.IsActive ?? voucher.isActive ?? true,
      quantity: Number(voucher.Quantity ?? voucher.quantity ?? 0),
      maxUsePerUser: Number(voucher.MaxUsePerUser ?? voucher.maxUsePerUser ?? 1)
    };
    this.loadVoucherTargets();
    this.loadCustomers();
    this.loadEmployees();
  }

  openDelete(voucher: any): void {
    this.selectedVoucher = voucher;
    this.modalType = 'delete';
    this.formMessage = '';
  }

  closeModal(): void {
    this.selectedVoucher = null;
    this.modalType = null;
    this.activeTab = 'info';
    this.formMessage = '';
    this.targetMessage = '';
    this.voucherTargets = [];
  }

  submitAdd(): void {
  const body = this.buildVoucherBody();

  this.http.post<any>(this.voucherApi, body, {
    headers: this.getHeaders()
  }).subscribe({
    next: (res) => {
      const newVoucherID = res?.VoucherID ?? res?.voucherID ?? res?.voucherId;

      if (!newVoucherID) {
        this.formMessage = 'Thêm voucher thành công nhưng không lấy được mã voucher để gán đối tượng.';
        this.loadVouchers();
        this.cdr.detectChanges();
        return;
      }

      const targetBody = {
        targetType: this.targetForm.targetType,
        customerID: this.targetForm.targetType === 'customer' ? Number(this.targetForm.customerID) : null,
        employeeID: this.targetForm.targetType === 'employee' ? Number(this.targetForm.employeeID) : null,
        customerSegment: this.targetForm.targetType === 'customer_segment' ? this.targetForm.customerSegment : null
      };

      this.http.post(`${this.voucherApi}/${newVoucherID}/targets`, targetBody, {
        headers: this.getHeaders()
      }).subscribe({
        next: () => {
          this.formMessage = 'Thêm voucher và gán đối tượng áp dụng thành công.';
          this.loadVouchers();

          setTimeout(() => {
            this.closeModal();
            this.cdr.detectChanges();
          }, 700);
        },
        error: (err) => {
          console.error('Lỗi gán đối tượng sau khi thêm voucher:', err);
          this.formMessage = err.error?.message || 'Thêm voucher thành công nhưng chưa gán được đối tượng.';
          this.loadVouchers();
          this.cdr.detectChanges();
        }
      });
    },
    error: (err) => {
      console.error('Lỗi thêm voucher:', err);
      this.formMessage = err.error?.message || 'Không thể thêm voucher.';
      this.cdr.detectChanges();
    }
  });
}

  submitEdit(): void {
    if (!this.selectedVoucher) return;

    const voucherID = this.selectedVoucher.VoucherID ?? this.selectedVoucher.voucherID;
    const body = this.buildVoucherBody();

    this.http.put(`${this.voucherApi}/${voucherID}`, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Cập nhật voucher thành công.';
        this.loadVouchers();

        setTimeout(() => {
          this.closeModal();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi cập nhật voucher:', err);
        this.formMessage = err.error?.message || 'Không thể cập nhật voucher.';
        this.cdr.detectChanges();
      }
    });
  }

  confirmDelete(): void {
    if (!this.selectedVoucher) return;

    const voucherID = this.selectedVoucher.VoucherID ?? this.selectedVoucher.voucherID;

    this.http.delete(`${this.voucherApi}/${voucherID}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Đã ngưng hoạt động voucher thành công.';
        this.loadVouchers();

        setTimeout(() => {
          this.closeModal();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi xóa voucher:', err);
        this.formMessage = err.error?.message || 'Không thể xóa hoặc ngưng hoạt động voucher.';
        this.cdr.detectChanges();
      }
    });
  }

  buildVoucherBody(): any {
    return {
      voucherCode: this.voucherForm.voucherCode.trim(),
      voucherName: this.voucherForm.voucherName.trim(),
      discountType: this.voucherForm.discountType,
      discountValue: Number(this.voucherForm.discountValue),
      minOrderValue: Number(this.voucherForm.minOrderValue),
      startDate: this.voucherForm.startDate,
      endDate: this.voucherForm.endDate,
      isActive: this.voucherForm.isActive,
      quantity: Number(this.voucherForm.quantity),
      maxUsePerUser: Number(this.voucherForm.maxUsePerUser)
    };
  }
  getSelectedVoucherID(): number {
  return Number(
    this.selectedVoucher?.VoucherID ??
    this.selectedVoucher?.voucherID ??
    this.selectedVoucher?.voucherId ??
    this.voucherForm.voucherID
  );
}

loadVoucherTargets(): void {
  const voucherID = this.getSelectedVoucherID();

  if (!voucherID) return;

  this.http.get<any[]>(`${this.voucherApi}/${voucherID}/targets`, {
    headers: this.getHeaders()
  }).subscribe({
    next: (data) => {
      this.voucherTargets = data || [];
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Lỗi tải đối tượng áp dụng:', err);
      this.formMessage = err.error?.message || 'Không thể tải đối tượng áp dụng.';
      this.cdr.detectChanges();
    }
  });
}

loadCustomers(): void {
  this.http.get<any[]>(this.customerApi, {
    headers: this.getHeaders()
  }).subscribe({
    next: (data) => {
      this.customers = data || [];
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Lỗi tải khách hàng:', err);
    }
  });
}

loadEmployees(): void {
  this.http.get<any[]>(this.employeeApi, {
    headers: this.getHeaders()
  }).subscribe({
    next: (data) => {
      this.employees = data || [];
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Lỗi tải nhân viên:', err);
    }
  });
}

addVoucherTarget(): void {
  const voucherID = this.getSelectedVoucherID();

  this.targetMessage = '';

  if (!voucherID) {
    this.targetMessage = 'Không tìm thấy voucher để gán đối tượng.';
    return;
  }

  if (this.targetForm.targetType === 'customer' && !this.targetForm.customerID) {
    this.targetMessage = 'Vui lòng nhập CustomerID.';
    return;
  }

  if (this.targetForm.targetType === 'employee' && !this.targetForm.employeeID) {
    this.targetMessage = 'Vui lòng nhập EmployeeID.';
    return;
  }

  const body = {
    targetType: this.targetForm.targetType,
    customerID: this.targetForm.targetType === 'customer' ? Number(this.targetForm.customerID) : null,
    employeeID: this.targetForm.targetType === 'employee' ? Number(this.targetForm.employeeID) : null,
    customerSegment: this.targetForm.targetType === 'customer_segment' ? this.targetForm.customerSegment : null
  };

  this.http.post(`${this.voucherApi}/${voucherID}/targets`, body, {
    headers: this.getHeaders()
  }).subscribe({
    next: () => {
      this.targetMessage = 'Gán đối tượng áp dụng thành công.';
      this.loadVoucherTargets();

      this.targetForm = {
        targetType: 'all_customers',
        customerID: null,
        employeeID: null,
        customerSegment: 'new'
      };

      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Lỗi gán đối tượng áp dụng:', err);
      this.targetMessage = err.error?.message || 'Không thể gán đối tượng áp dụng.';
      this.cdr.detectChanges();
    }
  });
}

deleteVoucherTarget(target: any): void {
  const targetID = target.VoucherTargetID ?? target.voucherTargetID;

  if (!targetID) return;

  this.http.delete(`${this.voucherApi}/targets/${targetID}`, {
    headers: this.getHeaders()
  }).subscribe({
    next: () => {
      this.formMessage = 'Đã xóa đối tượng áp dụng.';
      this.loadVoucherTargets();
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Lỗi xóa đối tượng áp dụng:', err);
      this.formMessage = err.error?.message || 'Không thể xóa đối tượng áp dụng.';
      this.cdr.detectChanges();
    }
  });
}

getTargetTypeLabel(type: string): string {
  switch ((type || '').toLowerCase()) {
    case 'all_customers': return 'Toàn bộ khách hàng';
    case 'customer': return 'Khách hàng cụ thể';
    case 'customer_segment': return 'Nhóm khách hàng';
    case 'all_employees': return 'Toàn bộ nhân viên';
    case 'employee': return 'Nhân viên cụ thể';
    default: return type || 'Không rõ';
  }
}

getTargetDisplayName(target: any): string {
  const type = target.TargetType ?? target.targetType;

  if (type === 'all_customers') return 'Tất cả khách hàng';
  if (type === 'all_employees') return 'Tất cả nhân viên';
  if (type === 'customer_segment') return target.CustomerSegment ?? target.customerSegment ?? '-';
  if (type === 'customer') return target.CustomerName ?? target.customerName ?? 'Khách hàng đã chọn';
  if (type === 'employee') return target.EmployeeName ?? target.employeeName ?? 'Nhân viên đã chọn';

  return '-';
}

  getVoucherCode(voucher: any): string {
    return voucher?.VoucherCode ?? voucher?.voucherCode ?? '';
  }

  getVoucherName(voucher: any): string {
  return voucher?.VoucherName ?? voucher?.voucherName ?? '';
}

getDiscountType(voucher: any): string {
  return voucher?.DiscountType ?? voucher?.discountType ?? '';
}

getDiscountValue(voucher: any): number {
  return Number(voucher?.DiscountValue ?? voucher?.discountValue ?? 0);
}

getMinOrderValue(voucher: any): number {
  return Number(voucher?.MinOrderValue ?? voucher?.minOrderValue ?? 0);
}

getQuantity(voucher: any): number {
  return Number(voucher?.Quantity ?? voucher?.quantity ?? 0);
}

getUsedCount(voucher: any): number {
  return Number(voucher?.UsedCount ?? voucher?.usedCount ?? 0);
}

getMaxUsePerUser(voucher: any): number {
  return Number(voucher?.MaxUsePerUser ?? voucher?.maxUsePerUser ?? 1);
}

get totalVouchers(): number {
  return this.vouchers.length;
}

get activeVouchers(): number {
  return this.vouchers.filter(v => v?.IsActive ?? v?.isActive).length;
}

get inactiveVouchers(): number {
  return this.vouchers.filter(v => !(v?.IsActive ?? v?.isActive)).length;
}

get expiredVouchers(): number {
  const now = new Date();

  return this.vouchers.filter(v => {
    const endDate = v?.EndDate ?? v?.endDate;
    return endDate && new Date(endDate) < now;
  }).length;
}

get usedUpVouchers(): number {
  return this.vouchers.filter(v => {
    const quantity = this.getQuantity(v);
    const used = this.getUsedCount(v);
    return quantity > 0 && used >= quantity;
  }).length;
}

getStatusClass(voucher: any): string {
  const isActive = voucher?.IsActive ?? voucher?.isActive;
  const endDate = voucher?.EndDate ?? voucher?.endDate;

  if (!isActive) return 'inactive';
  if (endDate && new Date(endDate) < new Date()) return 'expired';

  const quantity = this.getQuantity(voucher);
  const used = this.getUsedCount(voucher);

  if (quantity > 0 && used >= quantity) return 'used-up';

  return 'active';
}

getDiscountLabel(voucher: any): string {
  const type = this.getDiscountType(voucher).toLowerCase();
  const value = this.getDiscountValue(voucher);

  if (type === 'percent') return value + '%';
  if (type === 'amount') return this.formatMoney(value);

  return value.toString();
}

getDateRange(voucher: any): string {
  const startDate = voucher?.StartDate ?? voucher?.startDate;
  const endDate = voucher?.EndDate ?? voucher?.endDate;

  if (!startDate && !endDate) return 'Không giới hạn';
  return `${this.formatDateTime(startDate)} - ${this.formatDateTime(endDate)}`;
}

getStatusLabel(voucher: any): string {
  const isActive = voucher?.IsActive ?? voucher?.isActive;
  const endDate = voucher?.EndDate ?? voucher?.endDate;

  if (!isActive) return 'Ngưng hoạt động';
  if (endDate && new Date(endDate) < new Date()) return 'Hết hạn';

  const quantity = this.getQuantity(voucher);
  const used = this.getUsedCount(voucher);

  if (quantity > 0 && used >= quantity) return 'Hết lượt';

  return 'Đang hoạt động';
}

formatMoney(value: number): string {
  return new Intl.NumberFormat('vi-VN').format(Number(value || 0)) + 'đ';
}

formatDateTime(value: string | null | undefined): string {
  if (!value) return '-';

  const date = new Date(value);

  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

toDateTimeInput(value: string | null | undefined): string | null {
  if (!value) return null;

  const date = new Date(value);
  if (isNaN(date.getTime())) return null;

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60000);

  return localDate.toISOString().slice(0, 16);
}

trackVoucher(index: number, voucher: any): number {
  return voucher?.VoucherID ?? voucher?.voucherID ?? voucher?.voucherId ?? index;
}
}