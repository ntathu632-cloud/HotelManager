import { Component, OnInit, OnDestroy, inject, PLATFORM_ID, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core'; 
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Chart, registerables } from 'chart.js'; 

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class AdminDashboard implements OnInit, OnDestroy {
  @ViewChild('statusChart') statusChart!: ElementRef; 
  @ViewChild('checkinChart') checkinChart!: ElementRef;
  @ViewChild('sourceChart') sourceChart!: ElementRef;
  @ViewChild('occupancyChart') occupancyChart!: ElementRef;
  @ViewChild('revenueChart') revenueChart!: ElementRef;
  @ViewChild('serviceChart') serviceChart!: ElementRef;
  @ViewChild('roomTypeChart') roomTypeChart!: ElementRef;
  @ViewChild('ratingChart') ratingChart!: ElementRef;

  fullName: string = 'Quản trị viên'; 
  currentUser: any = { userName: '', role: ' ' };
  isRoleAdmin: boolean = false;
  tongKhachHang: number = 0;
  tongDonDatPhong: number = 0;
  tongPhong: number = 0;
  phongDangThue: number = 0;
  phongTrong: number = 0;
  phongDangDon: number = 0;
  phongDaDat: number = 0;
  luotCheckInTuan: number = 0;
  doanhThuThang: number = 0;
  phanTramKhachHang: number = 0;
  phanTramDonDat: number = 0;

  // Đối tượng Chart để quản lý update()
  private charts: { [key: string]: any } = {};
  private refreshInterval: any;
  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);

  constructor(private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      if (!token) {
        this.router.navigate(['/login']);
        return;
      }
      
      const role = localStorage.getItem('Roles');
      this.currentUser.role = role;
      this.isRoleAdmin = (role === "Admin");
      
      const nameFromStorage = localStorage.getItem('fullnames'); 
      if (nameFromStorage && nameFromStorage !== 'null' && nameFromStorage !== 'undefined') {
        this.fullName = nameFromStorage; 
        this.currentUser.userName = nameFromStorage; 
      } else {
        const backupName = localStorage.getItem('username') || 'Quản trị viên';
        this.fullName = backupName;
        this.currentUser.userName = backupName;
      }

      this.loadDashboardData();
      
      this.refreshInterval = setInterval(() => {
        this.loadDashboardData();
        console.log('Đã cập nhật dữ liệu mới từ máy chủ!');
      }, 10000); 
    }
  }

  loadDashboardData() {
    const token = localStorage.getItem('token'); 
    if (!token) return; 
    const apiUrl = 'http://localhost:8080/api/Dashboard'; 
    const headers = { 'Authorization': `Bearer ${token}` };

    this.http.get<any>(apiUrl, {headers}).subscribe({
      next: (data) => {
        this.tongKhachHang = data.TongKhachHang || 0;
        this.tongDonDatPhong = data.TongDonDatPhong || 0;
        this.tongPhong = data.TongPhong || 0;
        this.phongDangThue = data.PhongDangThue || 0;
        this.phongTrong = data.PhongTrong || 0;
        this.phongDangDon = data.PhongDangDon || 0;
        this.phongDaDat = data.PhongDaDat || 0;
        this.luotCheckInTuan = data.LuotCheckInTuan || 0;
        this.doanhThuThang = data.DoanhThuThang || 0;
        
        this.cdr.detectChanges();
        // Gọi hàm update toàn bộ biểu đồ
        this.initOrUpdateCharts(data);
      },
      error: (err) => {
        if (err.status === 401) this.logout();
      }
    });
  }

  initOrUpdateCharts(apiData: any) {
    // 1. Biểu đồ Tình trạng phòng (Pie)
    const statusData = apiData.StatusRoomsData || [this.phongTrong, this.phongDangThue, this.phongDangDon, this.phongDaDat];
    if (this.statusChart) {
      if (!this.charts['status']) {
        this.charts['status'] = new Chart(this.statusChart.nativeElement.getContext('2d'), {
          type: 'pie',
          data: {
            labels: ['Trống', 'Đang ở', 'Dọn dẹp', 'Đã đặt'],
            datasets: [{ data: statusData, backgroundColor: ['#05cd99', '#f44336', '#ffb547', '#8d6e63'] }]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      } else {
        this.charts['status'].data.datasets[0].data = statusData;
        this.charts['status'].update();
      }
    }

    // 2. Biểu đồ Check-in tuần (Bar)
    if (this.checkinChart) {
      const checkinData = apiData.CheckInWeeklyData || [0,0,0,0,0,0,0];
      if (!this.charts['checkin']) {
        this.charts['checkin'] = new Chart(this.checkinChart.nativeElement.getContext('2d'), {
          type: 'bar',
          data: {
            labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
            datasets: [{ label: 'Lượt khách', data: checkinData, backgroundColor: '#2196f3' }]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      } else {
        this.charts['checkin'].data.datasets[0].data = checkinData;
        this.charts['checkin'].update();
      }
    }

    // 3. Biểu đồ Doanh thu (Line) - FIX CHÍNH LẤY SỐ 640K CỦA HÂN
    if (this.revenueChart) {
      const labels = [];
      const ngayHienTai = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(ngayHienTai.getDate() - i);
        labels.push(d.getDate() + '/' + (d.getMonth() + 1));
      }

      // Lấy trực tiếp từ mảng Revenue7DaysData (Bạn cần map mảng này từ Backend)
      const revenueData = apiData.Revenue7DaysData || [0,0,0,0,0,0,0];

      if (!this.charts['revenue']) {
        this.charts['revenue'] = new Chart(this.revenueChart.nativeElement.getContext('2d'), {
          type: 'line',
          data: {
            labels: labels,
            datasets: [{ 
              label: 'Doanh thu (VND)', 
              data: revenueData, 
              borderColor: '#8d6e63', 
              fill: true, 
              backgroundColor: 'rgba(141, 110, 99, 0.1)',
              tension: 0.4
            }]
          },
          options: { 
            responsive: true, 
            maintainAspectRatio: false,
            scales: { y: { ticks: { callback: (v) => v.toLocaleString() + 'đ' } } }
          }
        });
      } else {
        this.charts['revenue'].data.datasets[0].data = revenueData;
        this.charts['revenue'].update();
      }
    }

    // 4. Nguồn khách hàng (Doughnut)
    if (this.sourceChart) {
      const sourceData = apiData.SourceData || [40, 35, 25];
      if (!this.charts['source']) {
        this.charts['source'] = new Chart(this.sourceChart.nativeElement.getContext('2d'), {
          type: 'doughnut',
          data: {
            labels: ['Website', 'Agoda/Booking', 'Trực tiếp'],
            datasets: [{ data: sourceData, backgroundColor: ['#2196f3', '#03a9f4', '#f1f1f1'] }]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      } else {
        this.charts['source'].data.datasets[0].data = sourceData;
        this.charts['source'].update();
      }
    }

    // 5. Tỷ lệ lấp đầy
    if (this.occupancyChart) {
      const occupancy = apiData.OccupancyRate || Math.round((this.phongDangThue / (this.tongPhong || 1)) * 100);
      if (!this.charts['occupancy']) {
        this.charts['occupancy'] = new Chart(this.occupancyChart.nativeElement.getContext('2d'), {
          type: 'doughnut',
          data: { datasets: [{ data: [occupancy, 100 - occupancy], backgroundColor: ['#05cd99', '#f1f1f1'], circumference: 180, rotation: 270 }] },
          options: { responsive: true, maintainAspectRatio: false }
        });
      } else {
        this.charts['occupancy'].data.datasets[0].data = [occupancy, 100 - occupancy];
        this.charts['occupancy'].update();
      }
    }

    // 6. Dịch vụ (Polar Area)
    if (this.serviceChart) {
      const serviceData = apiData.ServiceUsage || [11, 16, 7, 14];
      if (!this.charts['service']) {
        this.charts['service'] = new Chart(this.serviceChart.nativeElement.getContext('2d'), {
          type: 'polarArea',
          data: {
            labels: ['Spa', 'Nhà hàng', 'Giặt là', 'Tour'],
            datasets: [{ data: serviceData, backgroundColor: ['#8d6e63', '#05cd99', '#ffb547', '#f44336'] }]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      } else {
        this.charts['service'].data.datasets[0].data = serviceData;
        this.charts['service'].update();
      }
    }

    // 7. Loại phòng (Horizontal Bar)
    if (this.roomTypeChart) {
      const roomTypeData = apiData.RoomTypeRevenue || [40, 90, 60];
      if (!this.charts['roomType']) {
        this.charts['roomType'] = new Chart(this.roomTypeChart.nativeElement.getContext('2d'), {
          type: 'bar',
          options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false },
          data: {
            labels: ['Standard', 'VIP', 'Suite'],
            datasets: [{ label: 'Triệu đồng', data: roomTypeData, backgroundColor: '#9c27b0' }]
          }
        });
      } else {
        this.charts['roomType'].data.datasets[0].data = roomTypeData;
        this.charts['roomType'].update();
      }
    }

    // 8. Đánh giá (Line)
    if (this.ratingChart) {
      const ratingData = apiData.RatingData || [4.5, 4.2, 4.8, 4.6, 4.9, 4.7];
      if (!this.charts['rating']) {
        this.charts['rating'] = new Chart(this.ratingChart.nativeElement.getContext('2d'), {
          type: 'line',
          data: {
            labels: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'],
            datasets: [{ label: '⭐ Rating', data: ratingData, borderColor: '#fbc02d', tension: 0.4 }]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      } else {
        this.charts['rating'].data.datasets[0].data = ratingData;
        this.charts['rating'].update();
      }
    }
  }

  ngOnDestroy() {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
    Object.values(this.charts).forEach(c => c.destroy());
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.clear();
      alert('Bạn đã đăng xuất thành công!');
    }
    this.router.navigate(['/login']);
  }
}