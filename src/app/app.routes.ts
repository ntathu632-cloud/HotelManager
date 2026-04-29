import { Routes } from '@angular/router';
import { Login as LoginApp } from './login/login';
import { AdminDashboard } from './Admin/AdminDashboard/dashboard';
import { Dashboard as ReceptionDashboard } from './reception/ReceptionDashboard/dashboard';
import { AdminLayout } from './Admin/AdminLayout/layout'; 
import { authGuard } from './auth/auth-guard'; 
import { RoomList } from './Admin/Rooms/rooms';
import { CapNhatTrangThai } from './Admin/cap-nhat-trang-thai/cap-nhat-trang-thai';
import {QuanLyDichVu} from './Admin/quan-ly-dich-vu/quan-ly-dich-vu';
import {QuanLyNhanVien} from './Admin/quan-ly-nhan-vien/quan-ly-nhan-vien';
import {DanhSachKhach} from './Admin/danh-sach-khach/danh-sach-khach';
import {ChuongTrinhGiamGia} from './Admin/chuong-trinh-giam-gia/chuong-trinh-giam-gia';
import {HangThanhVien} from './Admin/hang-thanh-vien/hang-thanh-vien';
import { SoDoPhongComponent } from './Admin/so-do-phong/so-do-phong';

export const routes: Routes = [
  { 
    path: 'login', 
    component: LoginApp 
  },
  { 
    path: 'admin-dashboard', 
    component: AdminLayout,
    canActivate: [authGuard],
    children: [
      { 
        path: 'dashboard', 
        component: AdminDashboard 
      },
      {
        path: 'so-do-phong',
        component: SoDoPhongComponent
      },
      // THÊM DÒNG NÀY:
      {
        path: 'rooms',
        component: RoomList
      },
      {
        path: 'cap-nhat-trang-thai',
        component: CapNhatTrangThai
      },
      {
        path: 'quan-ly-dich-vu',
        component: QuanLyDichVu
      },
      {
        path: 'quan-ly-nhan-vien',
        component: QuanLyNhanVien
      },
      {
        path: 'danh-sach-khach',
        component: DanhSachKhach
      },
      {
        path: 'chuong-trinh-giam-gia',
        component: ChuongTrinhGiamGia
      },
      {
        path: 'hang-thanh-vien',
        component: HangThanhVien
      },
      { 
        path: '', 
        redirectTo: 'dashboard', 
        pathMatch: 'full' 
      }
    ]
  }, // Thêm dấu phẩy ở đây
  { 
    path: 'reception-dashboard', 
    component: ReceptionDashboard, 
    canActivate: [authGuard] 
  },
  { 
    path: '', 
    redirectTo: 'login', 
    pathMatch: 'full' 
  },
  { 
    path: '**', 
    redirectTo: 'login' 
  }
];