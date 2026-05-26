import { Routes } from '@angular/router';
import { LandingPage } from './public/landing/landing';
import { Login as LoginApp } from './login/login';
import { AdminDashboard } from './Admin/AdminDashboard/dashboard';
import { AdminLayout } from './Admin/AdminLayout/layout';
import { authGuard } from './auth/auth-guard';

import { RoomList } from './Admin/Rooms/rooms';
import { CapNhatTrangThai } from './Admin/cap-nhat-trang-thai/cap-nhat-trang-thai';
import { QuanLyDichVu } from './Admin/quan-ly-dich-vu/quan-ly-dich-vu';
import { QuanLyNhanVien } from './Admin/quan-ly-nhan-vien/quan-ly-nhan-vien';
import { DanhSachKhach } from './Admin/danh-sach-khach/danh-sach-khach';
import { ChuongTrinhGiamGia } from './Admin/chuong-trinh-giam-gia/chuong-trinh-giam-gia';
import { HangThanhVien } from './Admin/hang-thanh-vien/hang-thanh-vien';
import { SoDoPhong } from './Admin/so-do-phong/so-do-phong';

import { ReceptionLayout } from './reception/ReceptionLayout/layout';

import { CustomerLayout } from './customer/CustomerLayout/layout';
import { CustomerHome } from './customer/CustomerHome/home';
import { CustomerLichSu } from './customer/CustomerLichSu/lich-su';
import { CustomerThongTin } from './customer/CustomerThongTin/thong-tin';
import { CustomerUuDai } from './customer/CustomerUuDai/uu-dai';
import { CustomerHangThanhVien } from './customer/CustomerHangThanhVien/hang-thanh-vien';
import { CustomerDatPhong } from './customer/CustomerDatPhong/dat-phong';
import { CustomerGioiThieu } from './customer/CustomerGioiThieu/gioi-thieu';
import { CustomerDichVu } from './customer/CustomerDichVu/dich-vu';

import { RoomsPage } from './public/rooms/rooms';
import { AccountLayout } from './account/layout/layout';
import { Register } from './register/register';

import { Unauthorized } from './unauthorized/unauthorized';

export const routes: Routes = [
  { path: 'login',    component: LoginApp },
  { path: 'register', component: Register },

  // ── Public + authenticated pages under main site ──
  {
    path: 'phong',
    component: RoomsPage,
    canActivate: [authGuard]
  },

  {
    path: 'tai-khoan',
    component: AccountLayout,
    canActivate: [authGuard],
    children: [
      { path: 'thong-tin',       component: CustomerThongTin },
      { path: 'uu-dai',          component: CustomerUuDai },
      { path: 'lich-su',         component: CustomerLichSu },
      { path: 'hang-thanh-vien', component: CustomerHangThanhVien },
      { path: 'dat-phong',       component: RoomsPage },
      { path: 'dich-vu',         component: CustomerDichVu },
      { path: '',                redirectTo: 'thong-tin', pathMatch: 'full' }
    ]
  },

  // ── Admin ──
  {
    path: 'admin-dashboard',
    component: AdminLayout,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard',         component: AdminDashboard },
      { path: 'so-do-phong',       component: SoDoPhong },
      { path: 'rooms',             component: RoomList },
      { path: 'cap-nhat-trang-thai', component: CapNhatTrangThai },
      { path: 'quan-ly-dich-vu',   component: QuanLyDichVu },
      { path: 'quan-ly-nhan-vien', component: QuanLyNhanVien },
      { path: 'danh-sach-khach',   component: DanhSachKhach },
      { path: 'chuong-trinh-giam-gia', component: ChuongTrinhGiamGia },
      { path: 'hang-thanh-vien',   component: HangThanhVien },
      { path: '',                  redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // ── Reception ──
  {
    path: 'reception-dashboard',
    component: ReceptionLayout,
    canActivate: [authGuard],
    children: [
      { path: 'so-do-phong',  component: SoDoPhong },
      { path: 'dich-vu',      component: QuanLyDichVu },
      { path: 'danh-sach-khach', component: DanhSachKhach },
      { path: '',             redirectTo: 'so-do-phong', pathMatch: 'full' }
    ]
  },

  // ── Legacy customer portal (still accessible) ──
  {
    path: 'customer-portal',
    component: CustomerLayout,
    canActivate: [authGuard],
    children: [
      { path: 'home',             component: CustomerHome },
      { path: 'lich-su',          component: CustomerLichSu },
      { path: 'thong-tin',        component: CustomerThongTin },
      { path: 'uu-dai',           component: CustomerUuDai },
      { path: 'hang-thanh-vien',  component: CustomerHangThanhVien },
      { path: 'dat-phong',        component: CustomerDatPhong },
      { path: 'dich-vu',          component: CustomerDichVu },
      { path: 'gioi-thieu',       component: CustomerGioiThieu },
      { path: '',                 redirectTo: 'home', pathMatch: 'full' }
    ]
  },

  { path: 'unauthorized', component: Unauthorized },
  { path: '',             component: LandingPage },
  { path: '**',           redirectTo: '' }
];
