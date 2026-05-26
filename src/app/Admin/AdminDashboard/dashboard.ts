import { Component, OnInit, OnDestroy, AfterViewInit, inject, PLATFORM_ID, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core'; 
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
export class AdminDashboard implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('statusChart') statusChart!: ElementRef; 
  @ViewChild('revenueChart') revenueChart!: ElementRef;
  @ViewChild('roomTypeChart') roomTypeChart!: ElementRef;
  @ViewChild('serviceChart') serviceChart!: ElementRef;
  @ViewChild('sourceChart') sourceChart!: ElementRef;
  @ViewChild('occupancyChart') occupancyChart!: ElementRef;

  fullName: string = 'Quản trị viên'; 
  tongKhachHang: number = 0;
  tongDonDatPhong: number = 0;
  tongPhong: number = 0;
  phongDangThue: number = 0;
  phongTrong: number = 0;
  phongDangDon: number = 0;
  phongDaDat: number = 0;
  doanhThuThang: number = 0;

  private charts: { [key: string]: any } = {};
  private refreshInterval: any;
  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);

  constructor(private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      console.log('Kiểm tra Token trong LocalStorage:', token);

      if (!token) {
        console.warn('Không tìm thấy Token! Đang chuyển hướng về trang Login...');
        this.router.navigate(['/login']);
        return;
      }
      
      this.fullName = localStorage.getItem('fullnames') || 'Quản trị viên';
      
      this.refreshInterval = setInterval(() => this.loadDashboardData(), 10000); 
    }
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.loadDashboardData();
      }, 300);
    }
  }

  loadDashboardData() {
    const token = localStorage.getItem('token'); 
    if (!token) return;

    const apiUrl = 'http://ntathu.runasp.net/api/Dashboard'; 
    const headers = { 'Authorization': `Bearer ${token}` };

    console.log('Đang gọi API Dashboard...');
    this.http.get<any>(apiUrl, { headers }).subscribe({
      next: (data) => {
        console.log('Dữ liệu API trả về thành công:', data);

        // SỬA LỖI Ở ĐÂY: Khớp với PascalCase từ API của mày
        this.tongKhachHang = data.TongKhachHang || 0;
        this.tongDonDatPhong = data.TongDonDatPhong || 0;
        this.tongPhong = data.TongPhong || 0;
        this.phongDangThue = data.PhongDangThue || 0;
        this.phongTrong = data.PhongTrong || 0;
        this.phongDangDon = data.PhongDangDon || 0;
        this.phongDaDat = data.PhongDaDat || 0;
        this.doanhThuThang = data.DoanhThuThang || 0;
        
        this.cdr.detectChanges();
        this.initOrUpdateCharts(data);
      },
      error: (err) => { 
        console.error('Lỗi khi gọi API Dashboard:', err);
        if (err.status === 401) this.logout(); 
      }
    });
  }

  initOrUpdateCharts(apiData: any) {
    if (!apiData) return;

    // 1. Tình trạng phòng - PascalCase: PhongTrong, PhongDangThue...
    this.updateOrCreateChart('status', this.statusChart, 'pie', {
      labels: ['Trống', 'Đang ở', 'Dọn dẹp', 'Đã đặt'],
      datasets: [{ 
        data: [
          apiData.PhongTrong || 0, 
          apiData.PhongDangThue || 0, 
          apiData.PhongDangDon || 0, 
          apiData.PhongDaDat || 0
        ], 
        backgroundColor: ['#05cd99', '#f44336', '#ffb547', '#8d6e63'] 
      }]
    });

    // 2. Doanh thu 7 ngày - PascalCase: RevenueLabels, Revenue7DaysData
    this.updateOrCreateChart('revenue', this.revenueChart, 'line', {
      labels: apiData.RevenueLabels || ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
      datasets: [{ 
        label: 'VND', 
        data: apiData.Revenue7DaysData || [], 
        borderColor: '#8d6e63', 
        backgroundColor: 'rgba(141, 110, 99, 0.1)', 
        fill: true, 
        tension: 0.4 
      }]
    });

    // 3. Loại phòng - PascalCase: RoomTypeCount
    this.updateOrCreateChart('roomType', this.roomTypeChart, 'bar', {
      labels: ['Standard', 'Superior', 'Luxury'],
      datasets: [{ 
        label: 'Số lượng', 
        data: apiData.RoomTypeCount || [0, 0, 0], 
        backgroundColor: '#9c27b0' 
      }]
    }, { indexAxis: 'y' });

    // 4. Dịch vụ - PascalCase: TopServiceLabels, ServiceUsageData
    this.updateOrCreateChart('service', this.serviceChart, 'polarArea', {
      labels: apiData.TopServiceLabels || ['Mì ly', 'Nước suối', 'Bia', 'Giặt ủi'],
      datasets: [{ 
        data: apiData.ServiceUsageData || [0, 0, 0, 0], 
        backgroundColor: ['#8d6e63', '#05cd99', '#ffb547', '#f44336'] 
      }]
    });

    // 5. Quốc tịch khách hàng - PascalCase: NationalityData
    this.updateOrCreateChart('source', this.sourceChart, 'doughnut', {
      labels: ['Việt Nam', 'Nga', 'USA', 'Khác'],
      datasets: [{ 
        data: apiData.NationalityData || [0, 0, 0, 0], 
        backgroundColor: ['#2196f3', '#f44336', '#ffb547', '#cccccc'] 
      }]
    });

    // 6. Tỷ lệ lấp đầy - PascalCase: PhongDangThue, TongPhong
    const rate = apiData.TongPhong > 0 ? Math.round((apiData.PhongDangThue / apiData.TongPhong) * 100) : 0;
    this.updateOrCreateChart('occupancy', this.occupancyChart, 'doughnut', {
      datasets: [{ 
        data: [rate, 100 - rate], 
        backgroundColor: ['#05cd99', '#f1f1f1'], 
        circumference: 180, 
        rotation: 270 
      }]
    });
  }

  private updateOrCreateChart(key: string, element: ElementRef, type: any, data: any, extraOptions: any = {}) {
    if (!element || !element.nativeElement) {
      console.warn(`Bỏ qua vẽ biểu đồ ${key} vì chưa tìm thấy thẻ HTML.`);
      return;
    }

    if (this.charts[key]) {
      this.charts[key].destroy();
    }

    const ctx = element.nativeElement.getContext('2d');
    this.charts[key] = new Chart(ctx, {
      type: type,
      data: data,
      options: { 
        responsive: true, 
        maintainAspectRatio: false, 
        ...extraOptions 
      }
    });
  }

  ngOnDestroy() {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
    Object.values(this.charts).forEach(c => c.destroy());
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.clear();
      this.router.navigate(['/login']);
    }
  }
}