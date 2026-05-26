import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface EmployeeInputModel {
  UserName?: string;
  Passwords?: string;
  FullName: string;
  Gender?: string;
  BirthDate?: string;
  IdentityCard?: string;
  PhoneNumber?: string;
  Address?: string;
  Role: string;
  Position: string;
  Salary: number;
  HireDate?: string;
  EmployeeStatus: string;
}

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './quan-ly-nhan-vien.html',
  styleUrl: './quan-ly-nhan-vien.css',
})
export class QuanLyNhanVien implements OnInit {
  employees: any[] = [];
  loading = false;
  errorMessage = '';
  formMessage = '';

  selectedEmployee: any = null;
  modalType: 'detail' | 'delete' | 'add' | null = null;
  activeTab: 'info' | 'edit' = 'info';

  employeeForm: EmployeeInputModel = {
    UserName: '',
    Passwords: '123',
    FullName: '',
    Gender: '',
    BirthDate: '',
    IdentityCard: '',
    PhoneNumber: '',
    Address: '',
    Role: 'Employee',
    Position: 'employee',
    Salary: 0,
    HireDate: '',
    EmployeeStatus: 'active'
  };

  roles = [
    { value: 'Admin', label: 'Quản trị viên' },
    { value: 'Receptionist', label: 'Lễ tân' },
    { value: 'Housekeeper', label: 'Buồng phòng' },
    { value: 'Employee', label: 'Nhân viên' }
  ];

  positions = [
    { value: 'admin', label: 'Quản trị viên' },
    { value: 'receptionist', label: 'Lễ tân' },
    { value: 'housekeeper', label: 'Buồng phòng' },
    { value: 'employee', label: 'Nhân viên' }
  ];

  statuses = [
    { value: 'active', label: 'Đang làm' },
    { value: 'on_leave', label: 'Nghỉ phép' },
    { value: 'resigned', label: 'Đã nghỉ' }
  ];

  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly employeeApi = 'http://ntathu.runasp.net/api/Employees';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadEmployees();
    }
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  loadEmployees(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<any[]>(this.employeeApi, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.employees = data || [];
        this.loading = false;
        this.cdr.detectChanges();
        console.log('Danh sách nhân viên:', this.employees);
      },
      error: (err) => {
        this.loading = false;
        console.error('Lỗi tải danh sách nhân viên:', err);
        this.errorMessage = 'Không thể tải danh sách nhân viên từ API.';
        this.cdr.detectChanges();
      }
    });
  }

  get totalEmployees(): number {
    return this.employees.length;
  }

  get activeEmployees(): number {
    return this.employees.filter(e => e.EmployeeStatus === 'active').length;
  }

  get onLeaveEmployees(): number {
    return this.employees.filter(e => e.EmployeeStatus === 'on_leave').length;
  }

  get resignedEmployees(): number {
    return this.employees.filter(e => e.EmployeeStatus === 'resigned').length;
  }

  openAdd(): void {
    this.selectedEmployee = null;
    this.modalType = 'add';
    this.formMessage = '';
    this.activeTab = 'info';

    this.employeeForm = {
      UserName: '',
      Passwords: '123',
      FullName: '',
      Gender: '',
      BirthDate: '',
      IdentityCard: '',
      PhoneNumber: '',
      Address: '',
      Role: 'Employee',
      Position: 'employee',
      Salary: 0,
      HireDate: '',
      EmployeeStatus: 'active'
    };
  }

  openDetail(employee: any): void {
    this.selectedEmployee = employee;
    this.modalType = 'detail';
    this.formMessage = '';
    this.activeTab = 'info';

    this.employeeForm = {
      FullName: employee.FullName,
      Gender: employee.Gender,
      BirthDate: this.toDateInput(employee.BirthDate),
      IdentityCard: employee.IdentityCard,
      PhoneNumber: employee.PhoneNumber,
      Address: employee.Address,
      Role: employee.Roles,
      Position: employee.Position,
      Salary: Number(employee.Salary || 0),
      HireDate: this.toDateInput(employee.HireDate),
      EmployeeStatus: employee.EmployeeStatus
    };
  }

  openDelete(employee: any): void {
    this.selectedEmployee = employee;
    this.modalType = 'delete';
    this.formMessage = '';
  }

  closeModal(): void {
    this.selectedEmployee = null;
    this.modalType = null;
    this.formMessage = '';
  }

  submitAdd(): void {
    const body = {
      ...this.employeeForm,
      Salary: Number(this.employeeForm.Salary)
    };

    this.http.post(this.employeeApi, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Thêm nhân viên thành công.';
        this.loadEmployees();

        setTimeout(() => {
          this.closeModal();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi thêm nhân viên:', err);
        this.formMessage = err.error || err.error?.message || 'Không thể thêm nhân viên.';
        this.cdr.detectChanges();
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedEmployee) return;

    const body = {
      FullName: this.employeeForm.FullName,
      Gender: this.employeeForm.Gender,
      BirthDate: this.employeeForm.BirthDate,
      PhoneNumber: this.employeeForm.PhoneNumber,
      Address: this.employeeForm.Address,
      Role: this.employeeForm.Role,
      Position: this.employeeForm.Position,
      Salary: Number(this.employeeForm.Salary),
      HireDate: this.employeeForm.HireDate,
      EmployeeStatus: this.employeeForm.EmployeeStatus
    };

    this.http.put(`${this.employeeApi}/${this.selectedEmployee.EmployeeID}`, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = 'Cập nhật nhân viên thành công.';
        this.loadEmployees();

        setTimeout(() => {
          this.closeModal();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi sửa nhân viên:', err);
        this.formMessage = err.error || err.error?.message || 'Không thể cập nhật nhân viên.';
        this.cdr.detectChanges();
      }
    });
  }

  confirmDelete(): void {
    if (!this.selectedEmployee) return;

    this.http.delete(`${this.employeeApi}/${this.selectedEmployee.EmployeeID}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.formMessage = `Đã chuyển ${this.selectedEmployee.FullName} sang trạng thái nghỉ việc.`;
        this.loadEmployees();

        setTimeout(() => {
          this.closeModal();
          this.cdr.detectChanges();
        }, 700);
      },
      error: (err) => {
        console.error('Lỗi xoá nhân viên:', err);
        this.formMessage = err.error || err.error?.message || 'Không thể xoá nhân viên.';
        this.cdr.detectChanges();
      }
    });
  }

  syncRoleAndPosition(): void {
    const map: any = {
      Admin: 'admin',
      Receptionist: 'receptionist',
      Housekeeper: 'housekeeper',
      Employee: 'employee'
    };

    this.employeeForm.Position = map[this.employeeForm.Role] || 'employee';
  }

  getRoleLabel(role: string): string {
    return this.roles.find(r => r.value === role)?.label || role;
  }

  getPositionLabel(position: string): string {
    return this.positions.find(p => p.value === position)?.label || position;
  }

  getStatusLabel(status: string): string {
    return this.statuses.find(s => s.value === status)?.label || status;
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('vi-VN').format(Number(value || 0)) + 'đ';
  }

  formatDate(value: string | null | undefined): string {
    if (!value) return '-';
    return new Date(value).toLocaleDateString('vi-VN');
  }

  toDateInput(value: string | null | undefined): string {
    if (!value) return '';
    return value.substring(0, 10);
  }

  trackEmployee(index: number, employee: any): number {
    return employee.EmployeeID;
  }
}