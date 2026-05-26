import { Component, OnInit, OnDestroy, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

// --- BỔ SUNG INTERFACE ĐỂ QUẢN LÝ DỮ LIỆU IN ---
export interface InvoiceDTO {
  invoiceCode: string;
  customerName: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  totalRoom: number;
  totalService: number;
  grandTotal: number;
  notes: string | null;
  services: any[];
  roomDetails?: any[];
discountAmount?: number;
}

@Component({
  selector: 'app-so-do-phong',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './so-do-phong.html',
  styleUrl: './so-do-phong.css'
})
export class SoDoPhong implements OnInit, OnDestroy {
  allRooms: any[] = [];
  floors: number[] = [];
  currentFloor = 1;
  filterStatus = 'All';

  selectedRoom: any = null;

  showModal = false;
  showCheckInForm = false;
  showBookingForm = false;
  showSwapForm = false;
  showCheckoutConfirm = false;
  showServiceForm = false;
  showServiceList = false;
  isInvoicePrinted: boolean = false;
  currentPanel: string = 'detail';
  isEditingCustomer = false;

  availableRooms: any[] = [];
  selectedNewRoomID: number | null = null;

  services: any[] = [];
  serviceOrders: any[] = [];

  selectedServiceID: number | null = null;
  serviceQuantity = 1;
  paymentMethod: string = 'cash';
  discountCode: string = '';
  voucherMessage: string = '';
voucherValid: boolean | null = null;
voucherData: any = null;
lastCalculatedRoomPrice: number = 0;
roomDetails: any[] = [];
addOns: Map<number, number> = new Map();
checkInAddOns: Map<number, number> = new Map();
reservedAddOns: Map<number, number> = new Map();

  bookingTypes = [
    { value: 'Hour', label: 'Theo giờ' },
    { value: 'Night', label: 'Qua đêm' }
  ];

  checkInForm = {
    FullName: '',
    IdentityCard: '',
    PhoneNumber: '',
    BookingType: 'Hour',
    ExpectedCheckOutTime: ''
  };

  bookingForm = {
    FullName: '',
    IdentityCard: '',
    PhoneNumber: '',
    Gender: '',
    BirthDate: '',
    Email: '',
    Address: '',
    Nationality: 'Việt Nam',
    BookingType: 'Night',
    ExpectedCheckInTime: '',
    ExpectedCheckOutTime: ''
  };

  loading = false;
  message = '';
  messageType: 'success' | 'error' | 'info' = 'info';

  private refreshInterval: any;
  platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly roomApi = 'http://ntathu.runasp.net/api/Room';
  private readonly bookingApi = 'http://ntathu.runasp.net/api/Booking';
  private readonly serviceApi = 'http://ntathu.runasp.net/api/Service';
  private readonly orderServiceApi = 'http://ntathu.runasp.net/api/OrderService';

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadRoomData();
      this.loadServices();
      this.checkToken();
      // Tự làm mới sơ đồ phòng, nhưng không refresh khi đang mở modal để tránh lag form
this.refreshInterval = setInterval(() => {
  if (!this.showModal) {
    this.loadRoomData(false);
  }
}, 10000);
    }
  }

  ngOnDestroy() {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Kiểm tra token đăng nhập hiện có
// Dùng để xác định lỗi Unauthorized là do thiếu token hay sai quyền.
checkToken() {
  const token = localStorage.getItem('token');
  console.log('TOKEN HIỆN TẠI:', token);
}

  showMessage(text: string, type: 'success' | 'error' | 'info' = 'info') {
    this.message = text;
    this.messageType = type;

    setTimeout(() => {
      this.message = '';
      this.cdr.detectChanges();
    }, 3000);
  }

  loadRoomData(showLoading = true) {
    if (showLoading) this.loading = true;

    this.http.get<any[]>(`${this.roomApi}/room-full-details`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.allRooms = data || [];

        this.floors = [...new Set(this.allRooms.map(r => r.Floor))]
          .filter(f => f !== null && f !== undefined)
          .sort((a, b) => a - b);

        if (!this.currentFloor && this.floors.length > 0) {
          this.currentFloor = this.floors[0];
        }

        this.availableRooms = this.allRooms.filter(r => r.RoomStatus === 'available');

        if (this.selectedRoom) {
          const updated = this.allRooms.find(r => r.RoomID === this.selectedRoom.RoomID);
          if (updated) this.selectedRoom = updated;
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        console.error('Lỗi tải sơ đồ phòng:', err);
        this.showMessage('Không tải được sơ đồ phòng', 'error');
      }
    });
  }

  loadServices() {
    this.http.get<any[]>(this.serviceApi, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.services = data || [];
      },
      error: (err) => {
        console.error('Lỗi tải dịch vụ:', err);
      }
    });
  }

get filteredRooms() {
  // Chỉ lọc theo tầng, không lọc theo trạng thái
  // Trạng thái không khớp sẽ được làm mờ bên HTML/CSS
  return this.allRooms.filter(room => room.Floor === this.currentFloor);
}
  setFloor(floor: number) {
    this.currentFloor = floor;
  }

  setFilter(status: string) {
    this.filterStatus = status;
  }

  openRoomDetail(room: any) {
    this.isInvoicePrinted = false;
    this.lastCalculatedRoomPrice = 0;
    this.roomDetails = [];
    this.selectedRoom = room;
    this.showModal = true;
    this.resetPanels();
    this.message = '';
    this.resetCheckInForm();
    this.resetBookingForm();
    this.resetServiceForm();
    this.paymentMethod = 'cash';
this.discountCode = '';
this.voucherMessage = '';
this.voucherValid = null;
this.voucherData = null;

    const activeBooking = this.getActiveBooking();
    if (activeBooking?.BookingID) {
      this.loadServiceOrders(activeBooking.BookingID);
    } else {
      this.serviceOrders = [];
    }
  }

  closeModal() {
    this.showModal = false;
    this.selectedRoom = null;
    this.resetPanels();
    this.message = '';
  }

  resetPanels() {
  this.showCheckInForm = false;
  this.showBookingForm = false;
  this.showSwapForm = false;
  this.showCheckoutConfirm = false;
  this.showServiceForm = false;
  this.showServiceList = false;
  this.selectedNewRoomID = null;

  this.currentPanel = 'detail'; // 👈 QUAN TRỌNG
}

  resetCheckInForm() {
    this.checkInForm = {
      FullName: '',
      IdentityCard: '',
      PhoneNumber: '',
      BookingType: 'Hour',
      ExpectedCheckOutTime: ''
    };
    this.checkInAddOns = new Map();
  }

  resetBookingForm() {
  this.bookingForm = {
    FullName: '',
    IdentityCard: '',
    PhoneNumber: '',
    Gender: '',
    BirthDate: '',
    Email: '',
    Address: '',
    Nationality: 'Việt Nam',
    BookingType: 'Night',
    ExpectedCheckInTime: '',
    ExpectedCheckOutTime: ''
  };
  this.addOns = new Map();
}

  resetServiceForm() {
    this.selectedServiceID = null;
    this.serviceQuantity = 1;
  }

  getActiveBooking(room: any = this.selectedRoom) {
    return room?.ActiveBooking || null;
  }

  getReservedBooking(room: any = this.selectedRoom) {
    return room?.ReservedBooking || null;
  }

  getDisplayBooking(room: any = this.selectedRoom) {
    return this.getActiveBooking(room) || this.getReservedBooking(room);
  }

  getDisplayCustomer(room: any = this.selectedRoom) {
    return this.getDisplayBooking(room)?.Customer || null;
  }

  updateGuestInfo() {
  const booking = this.getDisplayBooking();
  const customer = this.getDisplayCustomer();

  if (!booking?.BookingID || !customer) {
    this.showMessage('Không tìm thấy thông tin khách để cập nhật', 'error');
    return;
  }

 const body = {
  FullName: customer.FullName,
  IdentityCard: customer.IdentityCard,
  PhoneNumber: customer.PhoneNumber,
  Gender: customer.Gender,
  BirthDate: customer.BirthDate,
  Email: customer.Email,
  Address: customer.Address,
  Nationality: customer.Nationality
};

  this.loading = true;

  this.http.put(`${this.bookingApi}/update-guest-info/${booking.BookingID}`, body, {
    headers: this.getHeaders()
  }).subscribe({
    next: (res: any) => {
  this.loading = false;
  this.showMessage(res.message || 'Cập nhật thông tin khách thành công', 'success');
  this.loadRoomData(false);
  this.currentPanel = 'customer';
},
    error: (err) => {
      this.loading = false;
      this.showMessage(err.error?.message || 'Cập nhật thông tin khách thất bại', 'error');
    }
  });
}

  isAvailable(room: any = this.selectedRoom) {
  return room?.RoomStatus === 'available'
    && !room?.ActiveBooking
    && !room?.ReservedBooking;
}
  isOccupied(room: any = this.selectedRoom) {
    return room?.RoomStatus === 'occupied' || !!this.getActiveBooking(room);
  }

  isBooked(room: any = this.selectedRoom) {
    return room?.RoomStatus === 'booked' || !!this.getReservedBooking(room);
  }

  isCleaning(room: any = this.selectedRoom) {
    return room?.RoomStatus === 'cleaning';
  }

  getStatusText(status: string) {
    switch (status) {
      case 'available': return 'Trống';
      case 'occupied': return 'Đang ở';
      case 'booked': return 'Đã đặt';
      case 'cleaning': return 'Đang dọn';
      default: return status || 'Không rõ';
    }
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'available': return 'status-available';
      case 'occupied': return 'status-occupied';
      case 'booked': return 'status-booked';
      case 'cleaning': return 'status-cleaning';
      default: return 'status-default';
    }
  }

  getRoomIcon(room: any) {
    switch (room.RoomStatus) {
      case 'occupied': return 'fa-user';
      case 'available': return 'fa-arrow-right-to-bracket';
      case 'cleaning': return 'fa-broom';
      case 'booked': return 'fa-calendar-check';
      default: return 'fa-gear';
    }
  }

  getRoomCountByStatus(status: string) {
  if (status === 'All') {
    return this.allRooms.length;
  }

  if (status === 'booked') {
    return this.allRooms.filter(room =>
      room.ReservedBooking && !room.ActiveBooking
    ).length;
  }

  return this.allRooms.filter(room =>
    room.RoomStatus?.toLowerCase() === status
  ).length;
}

  openCheckInForm() {
  if (!this.selectedRoom) return;

  if (!this.isAvailable(this.selectedRoom)) {
    this.showMessage('Chỉ phòng trống mới được check-in thường', 'error');
    return;
  }

  this.resetPanels();
  this.resetCheckInForm(); // 👈 thêm dòng này
  this.currentPanel = 'checkin';
}
  checkIn() {
    if (!this.selectedRoom) return;

    if (!this.isAvailable(this.selectedRoom)) {
      this.showMessage('Phòng này không trống, không thể check-in thường', 'error');
      return;
    }

    if (!this.checkInForm.FullName || !this.checkInForm.IdentityCard || !this.checkInForm.PhoneNumber) {
      this.showMessage('Vui lòng nhập đầy đủ họ tên, CCCD và số điện thoại', 'error');
      return;
    }

    if (this.checkInForm.BookingType === 'Hour' && !this.checkInForm.ExpectedCheckOutTime) {
      this.showMessage('Vui lòng nhập giờ dự kiến trả phòng khi thuê theo giờ', 'error');
      return;
    }

    const body = {
      RoomID: this.selectedRoom.RoomID,
      FullName: this.checkInForm.FullName.trim(),
      IdentityCard: this.checkInForm.IdentityCard.trim(),
      PhoneNumber: this.checkInForm.PhoneNumber.trim(),
      BookingType: this.checkInForm.BookingType,
      ExpectedCheckOutTime: this.checkInForm.ExpectedCheckOutTime || null
    };

    this.loading = true;

    this.http.post(`${this.bookingApi}/checkin`, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: (res: any) => {
        this.loading = false;
        const bookingId = res.BookingID || res.bookingId || null;
        const roomId    = this.selectedRoom?.RoomID;

        const finish = () => {
          this.showMessage(res.message || 'Check-in thành công', 'success');

          this.allRooms = this.allRooms.map(room => {
            if (room.RoomID === roomId) {
              return {
                ...room,
                RoomStatus: 'occupied',
                ActiveBooking: {
                  BookingID: bookingId,
                  CheckInTime: res.CheckInTime || new Date().toISOString(),
                  ExpectedCheckOutTime: this.checkInForm.ExpectedCheckOutTime || null,
                  BookingType: this.checkInForm.BookingType,
                  Customer: {
                    FullName: this.checkInForm.FullName.trim(),
                    IdentityCard: this.checkInForm.IdentityCard.trim(),
                    PhoneNumber: this.checkInForm.PhoneNumber.trim()
                  }
                },
                ReservedBooking: null
              };
            }
            return room;
          });

          this.availableRooms = this.allRooms.filter(r => r.RoomStatus === 'available');
          this.closeModal();
          this.cdr.detectChanges();
          this.loadRoomData(false);
        };

        if (bookingId) {
          this.submitAddOns(bookingId, this.checkInAddOns, finish);
        } else {
          finish();
        }
      },
      error: (err) => {
        this.loading = false;
        this.showMessage(err.error?.message || 'Check-in thất bại', 'error');
      }
    });
  }

  openBookingForm() {
  if (!this.selectedRoom) return;

  if (!this.isAvailable(this.selectedRoom)) {
    this.showMessage('Chỉ phòng trống mới được đặt trước', 'error');
    return;
  }

  this.resetPanels();
  this.resetBookingForm(); // 👈 thêm dòng này
  this.currentPanel = 'booking';
}

openReservedCheckInForm() {
  const reservedBooking = this.getReservedBooking();

  if (!reservedBooking?.BookingID) {
    this.showMessage('Phòng này không có booking đặt trước', 'error');
    return;
  }

  this.resetPanels();
  this.isEditingCustomer = true;
  this.reservedAddOns = new Map();
  this.currentPanel = 'reserved-checkin';
}

  createBooking() {
  if (!this.selectedRoom) return;

  if (!this.bookingForm.FullName || !this.bookingForm.IdentityCard || !this.bookingForm.PhoneNumber) {
    this.showMessage('Vui lòng nhập đầy đủ họ tên, CCCD và số điện thoại', 'error');
    return;
  }

  if (!this.bookingForm.ExpectedCheckInTime || !this.bookingForm.ExpectedCheckOutTime) {
    this.showMessage('Vui lòng nhập giờ nhận phòng và trả phòng dự kiến', 'error');
    return;
  }

  if (new Date(this.bookingForm.ExpectedCheckOutTime) <= new Date(this.bookingForm.ExpectedCheckInTime)) {
    this.showMessage('Giờ trả phòng phải sau giờ nhận phòng', 'error');
    return;
  }

  const body = {
    RoomID: this.selectedRoom.RoomID,
    FullName: this.bookingForm.FullName.trim(),
    IdentityCard: this.bookingForm.IdentityCard.trim(),
    PhoneNumber: this.bookingForm.PhoneNumber.trim(),
    Gender: this.bookingForm.Gender || null,
    BirthDate: this.bookingForm.BirthDate || null,
    Email: this.bookingForm.Email || null,
    Address: this.bookingForm.Address || null,
    Nationality: this.bookingForm.Nationality || 'Việt Nam',
    BookingType: this.bookingForm.BookingType,
    ExpectedCheckInTime: this.bookingForm.ExpectedCheckInTime,
    ExpectedCheckOutTime: this.bookingForm.ExpectedCheckOutTime
  };

  this.loading = true;

  this.http.post(`${this.bookingApi}/reserve`, body, {
    headers: this.getHeaders()
  }).subscribe({
    next: (res: any) => {
      this.loading = false;
      const bookingId = res.BookingID || res.bookingId || null;

      const finish = () => {
        this.showMessage(res.message || 'Đặt phòng thành công', 'success');
        this.closeModal();
        this.loadRoomData(false);
      };

      if (bookingId) {
        this.submitAddOns(bookingId, this.addOns, finish);
      } else {
        finish();
      }
    },
    error: (err) => {
      this.loading = false;
      this.showMessage(err.error?.message || 'Đặt phòng thất bại', 'error');
    }
  });
}

  updateAndCheckInReserved() {
    const booking = this.getReservedBooking();
    const customer = this.getDisplayCustomer();

    if (!booking?.BookingID || !customer) {
      this.showMessage('Không tìm thấy thông tin đặt trước', 'error');
      return;
    }

    if (!customer.FullName || !customer.IdentityCard || !customer.PhoneNumber) {
      this.showMessage('Vui lòng nhập đầy đủ họ tên, CCCD và số điện thoại', 'error');
      return;
    }

    this.loading = true;

    const updateBody = {
      FullName: customer.FullName,
      IdentityCard: customer.IdentityCard,
      PhoneNumber: customer.PhoneNumber,
      Gender: customer.Gender,
      BirthDate: customer.BirthDate,
      Email: customer.Email,
      Address: customer.Address,
      Nationality: customer.Nationality
    };

    this.http.put(`${this.bookingApi}/update-guest-info/${booking.BookingID}`, updateBody, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.http.post(`${this.bookingApi}/checkin-reserved/${booking.BookingID}`, {}, {
          headers: this.getHeaders()
        }).subscribe({
          next: (res: any) => {
            this.loading = false;
            const finish = () => {
              this.showMessage(res.message || 'Check-in khách đặt trước thành công', 'success');
              this.closeModal();
              this.loadRoomData(false);
            };
            this.submitAddOns(booking.BookingID, this.reservedAddOns, finish);
          },
          error: (err) => {
            this.loading = false;
            this.showMessage(err.error?.message || 'Check-in đặt trước thất bại', 'error');
            this.loadRoomData(false);
          }
        });
      },
      error: (err) => {
        this.loading = false;
        this.showMessage(err.error?.message || 'Cập nhật thông tin khách thất bại', 'error');
      }
    });
  }

  cancelReservedBooking() {
    const bookingId = this.getReservedBooking()?.BookingID;

    if (!bookingId) {
      this.showMessage('Phòng này không có booking đặt trước để hủy', 'error');
      return;
    }

    const confirmed = confirm('Bạn có chắc muốn hủy đặt phòng này không?');
    if (!confirmed) return;

    this.loading = true;

    this.http.post(`${this.bookingApi}/cancel-reserved/${bookingId}`, {}, {
      headers: this.getHeaders()
    }).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.showMessage(res.message || 'Hủy đặt phòng thành công', 'success');
        this.loadRoomData(false);

        setTimeout(() => {
          this.closeModal();
        }, 1200);
      },
      error: (err) => {
        this.loading = false;
        this.showMessage(err.error?.message || 'Hủy đặt phòng thất bại', 'error');
      }
    });
  }

  requestCheckout() {
  if (!this.getActiveBooking()) {
    this.showMessage('Phòng này chưa có khách để checkout', 'error');
    return;
  }

  this.resetPanels();
  this.currentPanel = 'checkout';
}

openPayment() {
  const bookingId = this.getActiveBooking()?.BookingID;

  if (!bookingId) {
    this.showMessage('Không tìm thấy booking để thanh toán', 'error');
    return;
  }

  this.loading = true;

  this.http.get(`${this.bookingApi}/preview-payment/${bookingId}`, {
    headers: this.getHeaders()
  }).subscribe({
    next: (res: any) => {
      this.loading = false;

      this.lastCalculatedRoomPrice = Number(res.totalRoomPrice || 0);
      this.roomDetails = res.roomDetails || [];

      this.currentPanel = 'payment';
      this.cdr.detectChanges();
    },
    error: (err) => {
      this.loading = false;
      this.showMessage(err.error?.message || 'Không tính được tiền thanh toán', 'error');
    }
  });
}

  cancelCheckout() {
    this.showCheckoutConfirm = false;
  }

 checkout() {
  const bookingId = this.getActiveBooking()?.BookingID;
  const roomId = this.selectedRoom?.RoomID;

  if (!bookingId || !roomId) {
    this.showMessage('Phòng này không có booking để checkout', 'error');
    return;
  }

  if (!this.isInvoicePrinted) {
    this.showMessage('Vui lòng nhấn "In hóa đơn" trước khi hoàn tất!', 'error');
    return;
  }

  this.loading = true;

  this.http.post(`${this.bookingApi}/confirm-checkout/${bookingId}`, {}, {
    headers: this.getHeaders()
  }).subscribe({
    next: (res: any) => {
      this.loading = false;

      this.allRooms = this.allRooms.map(room =>
        room.RoomID === roomId
          ? {
              ...room,
              RoomStatus: 'cleaning',
              ActiveBooking: null,
              ReservedBooking: null
            }
          : room
      );

      this.availableRooms = this.allRooms.filter(room => room.RoomStatus === 'available');

      this.closeModal();
      this.showMessage(res.message || 'Check-out thành công!', 'success');

      this.loadRoomData(false);
      this.cdr.detectChanges();
    },
    error: (err) => {
      this.loading = false;
      this.showMessage(err.error?.message || 'Checkout thất bại', 'error');
    }
  });
}

  // --- BỔ SUNG HÀM GỌI API LẤY DỮ LIỆU IN ---
  printInvoice(bookingId: number) {
    this.loading = true;
    // Gọi API để Backend biết là "Đã in", nó sẽ trả về data để hiện lên màn hình in
    // Gửi voucherCode dạng string (đúng format API yêu cầu)
    const voucherBody = this.voucherValid ? JSON.stringify(this.discountCode) : null;
    this.http.post(
  `${this.bookingApi}/mark-printed/${bookingId}`,
  voucherBody,
  {
    headers: { ...this.getHeaders(), 'Content-Type': 'application/json' }
  }
).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.isInvoicePrinted = true; // Đánh dấu đã in để cho phép checkout
        this.lastCalculatedRoomPrice = Number(res.totalRoomPrice || 0);
        this.roomDetails = res.roomDetails || res.RoomDetails || [];
const invoiceData: InvoiceDTO = {
  invoiceCode: 'HD-' + bookingId,
  customerName: this.getDisplayCustomer()?.FullName || 'Khách lẻ',
  roomNumber: this.selectedRoom?.RoomNumber || '',
  checkIn: this.getActiveBooking()?.CheckInTime,
  checkOut: new Date().toISOString(),
 totalRoom: Number(res.totalRoomPrice || 0),
totalService: Number(res.totalServicePrice || 0),
discountAmount: Number(res.discountAmount || 0),
grandTotal: Number(res.grandTotal || 0),
  notes: null,
  roomDetails: this.roomDetails,
  services: this.serviceOrders.map(s => ({
    serviceName: s.ServiceName,
    quantity: s.Quantity,
    price: s.Price,
    total: s.Total
  }))
};

this.generatePrintWindow(invoiceData);
this.showMessage('Đã in hóa đơn, bạn có thể hoàn tất Checkout', 'success');
      },
      error: (err) => {
        this.loading = false;
        this.showMessage('Lỗi in: ' + (err.error?.message || 'Không xác định'), 'error');
      }
    });
  }
  // --- BỔ SUNG HÀM TẠO CỬA SỔ IN ---
  generatePrintWindow(data: InvoiceDTO) {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Hóa đơn - ${data.invoiceCode}</title>
            <style>
              body { font-family: 'Arial', sans-serif; padding: 20px; line-height: 1.4; color: #333; }
              .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
              .info-grid { display: flex; justify-content: space-between; margin-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
              th { background-color: #f8f9fa; }
              .total-box { text-align: right; margin-top: 20px; border-top: 2px solid #333; padding-top: 10px; }
              .grand-total { font-size: 1.4em; font-weight: bold; color: #d9534f; }
              .footer { text-align: center; margin-top: 40px; font-style: italic; font-size: 0.9em; }
            </style>
          </head>
          <body>
            <div class="header">
              <h2>HÓA ĐƠN THANH TOÁN</h2>
              <p>Mã: <b>${data.invoiceCode}</b></p>
              <p>Phương thức thanh toán: <b>${this.paymentMethod === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}</b></p>
<p>Mã giảm giá: <b>${this.discountCode || 'Không có'}</b></p>
            </div>
            <div class="info-grid">
              <div>
                <p>Khách hàng: <b>${data.customerName}</b></p>
                <p>Số phòng: <b>${data.roomNumber}</b></p>
              </div>
              <div style="text-align: right">
                <p>Ngày vào: ${this.formatDateTime(data.checkIn)}</p>
                <p>Ngày ra: ${this.formatDateTime(data.checkOut)}</p>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Nội dung</th>
                  <th>Số lượng</th>
                  <th>Đơn giá</th>
                  <th>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                ${(data.roomDetails || []).map(r => `
              <tr>
                <td>
                  Tiền phòng ${r.RoomNumber || r.roomNumber}
                  <br>
                  <small>${this.formatDateTime(r.StartTime || r.startTime)} - ${this.formatDateTime(r.EndTime || r.endTime)}</small>
                </td>
                <td>1</td>
                <td>${this.formatMoney(r.Amount || r.amount || 0)}</td>
                <td>${this.formatMoney(r.Amount || r.amount || 0)}</td>
              </tr>
`).join('')}
               ${(data.services || []).map(s => `
  <tr>
    <td>${s.serviceName}</td>
    <td>${s.quantity}</td>
    <td>${this.formatMoney(s.price)}</td>
    <td>${this.formatMoney(s.total)}</td>
  </tr>
`).join('')}
              </tbody>
            </table>
            <div class="total-box">
              <p>Tiền phòng: ${this.formatMoney(data.totalRoom)}</p>
              <p>Dịch vụ: ${this.formatMoney(data.totalService)}</p>
              <p>Giảm giá: - ${this.formatMoney(data.discountAmount || 0)}</p>
              <p class="grand-total">TỔNG THANH TOÁN: ${this.formatMoney(data.grandTotal)}</p>
            </div>
            <div class="footer">Cảm ơn Quý khách! Hẹn gặp lại.</div>
            <script>
              window.onload = function() { 
                window.print(); 
                setTimeout(() => { window.close(); }, 500);
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  }

  openSwapForm() {
  if (!this.getActiveBooking()) {
    this.showMessage('Chỉ phòng đang ở mới được đổi phòng', 'error');
    return;
  }

  this.resetPanels();
  this.currentPanel = 'swap';

  this.availableRooms = this.allRooms.filter(r =>
  this.isAvailable(r) &&
  r.RoomID !== this.selectedRoom?.RoomID
);


  this.selectedNewRoomID = this.availableRooms.length > 0
    ? this.availableRooms[0].RoomID
    : null;
}

  swapRoom() {
    const bookingId = this.getActiveBooking()?.BookingID;

    if (!bookingId) {
      this.showMessage('Không có booking active để đổi phòng', 'error');
      return;
    }

    if (!this.selectedNewRoomID) {
      this.showMessage('Vui lòng chọn phòng mới', 'error');
      return;
    }

    const body = {
      BookingID: bookingId,
      NewRoomID: Number(this.selectedNewRoomID)
    };

    this.loading = true;

    this.http.post(`${this.bookingApi}/swap-room`, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.showMessage(`${res.message || 'Đổi phòng thành công'} ${res.Note || ''}`, 'success');
        this.loadRoomData(false);

        setTimeout(() => this.closeModal(), 1200);
      },
      error: (err) => {
        this.loading = false;
        this.showMessage(err.error?.message || 'Đổi phòng thất bại', 'error');
      }
    });
  }

 openServiceForm() {
  const booking = this.getActiveBooking();

  if (!booking) {
    this.showMessage('Chỉ phòng đang ở mới được đặt dịch vụ', 'error');
    return;
  }

  this.resetPanels();
  this.resetServiceForm();
  this.currentPanel = 'service';

  if (this.services.length === 0) {
    this.loadServices();
  }

  this.loadServiceOrders(booking.BookingID);
}

  openServiceList() {
  if (!this.getActiveBooking()) {
    this.showMessage('Phòng này chưa có booking đang ở', 'error');
    return;
  }

  this.resetPanels();
  this.currentPanel = 'service';
  this.loadServiceOrders(this.getActiveBooking().BookingID);
}

  orderService() {
    const bookingId = this.getActiveBooking()?.BookingID;

    if (!bookingId) {
      this.showMessage('Không có booking active để đặt dịch vụ', 'error');
      return;
    }

    if (!this.selectedServiceID) {
      this.showMessage('Vui lòng chọn dịch vụ', 'error');
      return;
    }

    if (!this.serviceQuantity || this.serviceQuantity <= 0) {
      this.showMessage('Số lượng dịch vụ phải lớn hơn 0', 'error');
      return;
    }

    const body = {
      BookingID: bookingId,
      ServiceID: Number(this.selectedServiceID),
      Quantity: Number(this.serviceQuantity)
    };

    this.loading = true;

    this.http.post(this.orderServiceApi, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.showMessage(res.message || 'Đặt dịch vụ thành công', 'success');
        this.resetServiceForm();
        this.loadServiceOrders(bookingId);
      },
      error: (err) => {
        this.loading = false;
        this.showMessage(err.error?.message || 'Đặt dịch vụ thất bại', 'error');
      }
    });
  }

  loadServiceOrders(bookingId: number) {
    this.http.get<any[]>(`${this.orderServiceApi}/booking/${bookingId}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.serviceOrders = data || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi tải dịch vụ đã dùng:', err);
        this.serviceOrders = [];
      }
    });
  }

  deleteServiceOrder(orderId: number) {
    if (!orderId) return;

    this.loading = true;

    this.http.delete(`${this.orderServiceApi}/${orderId}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.showMessage(res.message || 'Xóa dịch vụ thành công', 'success');

        const bookingId = this.getActiveBooking()?.BookingID;
        if (bookingId) this.loadServiceOrders(bookingId);
      },
      error: (err) => {
        this.loading = false;
        this.showMessage(err.error?.message || 'Xóa dịch vụ thất bại', 'error');
      }
    });
  }

  markCleaningDone() {
    if (!this.selectedRoom) return;

    if (!this.isCleaning(this.selectedRoom)) {
      this.showMessage('Chỉ phòng đang dọn mới được chuyển về trống', 'error');
      return;
    }

    const body = {
      RoomNumber: this.selectedRoom.RoomNumber,
      RoomTypeID: this.selectedRoom.RoomTypeID,
      RoomStatus: 'available'
    };

    this.loading = true;

    this.http.put(`${this.roomApi}/${this.selectedRoom.RoomID}`, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        this.loading = false;
        this.showMessage('Đã chuyển phòng về trạng thái trống', 'success');
        this.loadRoomData(false);

        setTimeout(() => this.closeModal(), 1000);
      },
      error: (err) => {
        this.loading = false;
        this.showMessage(err.error?.message || 'Không cập nhật được trạng thái phòng', 'error');
      }
    });
  }

  getServiceTotal() {
    return this.serviceOrders.reduce((sum, item) => {
      return sum + Number(item.Total || 0);
    }, 0);
  }

  getSelectedService() {
    return this.services.find(s => s.ServiceID === Number(this.selectedServiceID));
  }

  getCurrentRoomPrice() {
  if (this.lastCalculatedRoomPrice > 0) {
    return this.lastCalculatedRoomPrice;
  }

  const booking = this.getActiveBooking();

  if (!booking?.CheckInTime || !booking?.BookingType) {
    return 0;
  }

  const checkIn = new Date(booking.CheckInTime);
  const now = new Date();
  const durationHours = (now.getTime() - checkIn.getTime()) / (1000 * 60 * 60);

  if (booking.BookingType === 'Hour') {
    let totalHours = durationHours;

    if (totalHours < 1) {
      totalHours = 1;
    } else {
      const fullHours = Math.floor(totalHours);
      const decimalPart = totalHours - fullHours;
      totalHours = decimalPart > 0.25 ? Math.ceil(totalHours) : Math.floor(totalHours);
    }

    return totalHours * Number(this.selectedRoom?.PricePerHour || 0);
  }

  if (booking.BookingType === 'Night') {
    const checkInDate = new Date(checkIn.getFullYear(), checkIn.getMonth(), checkIn.getDate());
    const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let nights = Math.floor((nowDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    if (nights < 1) nights = 1;

    return nights * Number(this.selectedRoom?.PricePerNight || 0);
  }

  return 0;
}

 getEstimatedTotal() {
  const roomTotal = Number(this.lastCalculatedRoomPrice || 0);
  return roomTotal + this.getServiceTotal();
}

  getFinalTotal() {
  let total = this.getEstimatedTotal();

  if (this.voucherValid && this.voucherData) {

   if (total < this.voucherData.MinOrderValue) {
  return total;
}

if (this.voucherData.DiscountType.toLowerCase() === 'percent') {
  total = total - (total * this.voucherData.DiscountValue / 100);
}

if (this.voucherData.DiscountType.toLowerCase() === 'amount') {
  total = total - this.voucherData.DiscountValue;
}

    if (total < 0) total = 0;
  }

  return total;
}

  formatMoney(value: number) {
    if (value === null || value === undefined) return '0đ';
    return new Intl.NumberFormat('vi-VN').format(value) + 'đ';
  }

  formatDateTime(value: string | null | undefined) {
    if (!value) return '-Trống-';
    return new Date(value).toLocaleString('vi-VN');
  }
  checkVoucher() {
  if (!this.discountCode) {
    this.voucherMessage = '';
    this.voucherValid = null;
    this.voucherData = null;
    return;
  }

  this.http.get(`http://ntathu.runasp.net/api/Voucher/check/${this.discountCode}`, {
    headers: this.getHeaders()
  }).subscribe({
    next: (res: any) => {
      this.voucherMessage = res.message || 'Voucher hợp lệ';
this.voucherValid = true;
this.voucherData = res;
    },
    error: (err) => {
      this.voucherMessage = err.error?.message || 'Voucher không hợp lệ';
this.voucherValid = false;
this.voucherData = null;
    }
  });
}

  // ─── Add-on helpers (dịch vụ đi kèm khi đặt trước) ───────────────────────

  getAddOnQty(serviceId: number): number {
    return this.addOns.get(serviceId) ?? 0;
  }

  incrementAddOn(serviceId: number): void {
    this.addOns.set(serviceId, this.getAddOnQty(serviceId) + 1);
  }

  decrementAddOn(serviceId: number): void {
    const current = this.getAddOnQty(serviceId);
    if (current > 0) {
      this.addOns.set(serviceId, current - 1);
    }
  }

  // ─── Price calculation helpers for booking form ───────────────────────────

  getBookingUnitPrice(): number {
    if (!this.selectedRoom) return 0;
    return this.bookingForm.BookingType === 'Hour'
      ? Number(this.selectedRoom.PricePerHour ?? 0)
      : Number(this.selectedRoom.PricePerNight ?? 0);
  }

  getBookingDuration(): number {
    const cin = this.bookingForm.ExpectedCheckInTime;
    const cout = this.bookingForm.ExpectedCheckOutTime;
    if (!cin || !cout) return 0;

    const start = new Date(cin).getTime();
    const end   = new Date(cout).getTime();
    if (end <= start) return 0;

    const diffMs = end - start;

    if (this.bookingForm.BookingType === 'Hour') {
      const hours = diffMs / (1000 * 60 * 60);
      return Math.max(1, Math.ceil(hours));
    } else {
      const nights = diffMs / (1000 * 60 * 60 * 24);
      return Math.max(1, Math.ceil(nights));
    }
  }

  getBookingDurationUnit(): string {
    return this.bookingForm.BookingType === 'Hour' ? 'giờ' : 'đêm';
  }

  getBookingRoomPrice(): number {
    return this.getBookingUnitPrice() * this.getBookingDuration();
  }

  getBookingAddOnTotal(): number {
    let total = 0;
    this.addOns.forEach((qty, serviceId) => {
      if (qty > 0) {
        const svc = this.services.find(s => s.ServiceID === serviceId);
        if (svc) total += Number(svc.Price ?? 0) * qty;
      }
    });
    return total;
  }

  getBookingEstimatedTotal(): number {
    return this.getBookingRoomPrice() + this.getBookingAddOnTotal();
  }

  // ─── Add-on helpers cho check-in ──────────────────────────────────────────

  getCheckInAddOnQty(serviceId: number): number {
    return this.checkInAddOns.get(serviceId) ?? 0;
  }

  incrementCheckInAddOn(serviceId: number): void {
    this.checkInAddOns.set(serviceId, this.getCheckInAddOnQty(serviceId) + 1);
  }

  decrementCheckInAddOn(serviceId: number): void {
    const current = this.getCheckInAddOnQty(serviceId);
    if (current > 0) {
      this.checkInAddOns.set(serviceId, current - 1);
    }
  }

  // ─── Price calculation cho check-in form ──────────────────────────────────
  // Check-in bắt đầu từ lúc này (now), tính đến ExpectedCheckOutTime.

  getCheckInUnitPrice(): number {
    if (!this.selectedRoom) return 0;
    return this.checkInForm.BookingType === 'Hour'
      ? Number(this.selectedRoom.PricePerHour ?? 0)
      : Number(this.selectedRoom.PricePerNight ?? 0);
  }

  getCheckInDuration(): number {
    const cout = this.checkInForm.ExpectedCheckOutTime;

    if (this.checkInForm.BookingType === 'Night' && !cout) {
      return 1;
    }

    if (!cout) return 0;

    const now  = Date.now();
    const end  = new Date(cout).getTime();
    if (end <= now) return 0;

    const diffMs = end - now;

    if (this.checkInForm.BookingType === 'Hour') {
      const hours = diffMs / (1000 * 60 * 60);
      return Math.max(1, Math.ceil(hours));
    } else {
      const nowDate = new Date();
      const endDate = new Date(cout);
      const startMidnight = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime();
      const endMidnight   = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()).getTime();
      const nights = Math.round((endMidnight - startMidnight) / (1000 * 60 * 60 * 24));
      return Math.max(1, nights);
    }
  }

  getCheckInDurationUnit(): string {
    return this.checkInForm.BookingType === 'Hour' ? 'giờ' : 'đêm';
  }

  getCheckInRoomPrice(): number {
    return this.getCheckInUnitPrice() * this.getCheckInDuration();
  }

  getCheckInAddOnTotal(): number {
    let total = 0;
    this.checkInAddOns.forEach((qty, serviceId) => {
      if (qty > 0) {
        const svc = this.services.find(s => s.ServiceID === serviceId);
        if (svc) total += Number(svc.Price ?? 0) * qty;
      }
    });
    return total;
  }

  getCheckInEstimatedTotal(): number {
    return this.getCheckInRoomPrice() + this.getCheckInAddOnTotal();
  }

  // ─── Add-on helpers cho reserved check-in ─────────────────────────────────

  getReservedAddOnQty(serviceId: number): number {
    return this.reservedAddOns.get(serviceId) ?? 0;
  }

  incrementReservedAddOn(serviceId: number): void {
    this.reservedAddOns.set(serviceId, this.getReservedAddOnQty(serviceId) + 1);
  }

  decrementReservedAddOn(serviceId: number): void {
    const current = this.getReservedAddOnQty(serviceId);
    if (current > 0) {
      this.reservedAddOns.set(serviceId, current - 1);
    }
  }

  // ─── Price calculation cho reserved check-in ──────────────────────────────
  // Check-in bắt đầu từ lúc này (now), tính đến ExpectedCheckOutTime của booking đặt trước.

  getReservedUnitPrice(): number {
    if (!this.selectedRoom) return 0;
    const type = this.getReservedBooking()?.BookingType;
    return type === 'Hour'
      ? Number(this.selectedRoom.PricePerHour ?? 0)
      : Number(this.selectedRoom.PricePerNight ?? 0);
  }

  getReservedDuration(): number {
    const cout = this.getReservedBooking()?.ExpectedCheckOutTime;
    const type = this.getReservedBooking()?.BookingType;

    if (type === 'Night' && !cout) return 1;
    if (!cout) return 0;

    const now = Date.now();
    const end = new Date(cout).getTime();
    if (end <= now) return 0;

    const diffMs = end - now;

    if (type === 'Hour') {
      return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
    } else {
      const nowDate = new Date();
      const endDate = new Date(cout);
      const startMidnight = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime();
      const endMidnight   = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()).getTime();
      const nights = Math.round((endMidnight - startMidnight) / (1000 * 60 * 60 * 24));
      return Math.max(1, nights);
    }
  }

  getReservedDurationUnit(): string {
    return this.getReservedBooking()?.BookingType === 'Hour' ? 'giờ' : 'đêm';
  }

  getReservedRoomPrice(): number {
    return this.getReservedUnitPrice() * this.getReservedDuration();
  }

  getReservedAddOnTotal(): number {
    let total = 0;
    this.reservedAddOns.forEach((qty, serviceId) => {
      if (qty > 0) {
        const svc = this.services.find(s => s.ServiceID === serviceId);
        if (svc) total += Number(svc.Price ?? 0) * qty;
      }
    });
    return total;
  }

  getReservedEstimatedTotal(): number {
    return this.getReservedRoomPrice() + this.getReservedAddOnTotal();
  }

  // ─── Gửi add-ons lên API sau khi có BookingID ─────────────────────────────
  // Gọi sau checkIn() hoặc createBooking() thành công.
  // Tất cả requests được bắn song song; onComplete() được gọi khi tất cả xong.
  private submitAddOns(
    bookingId: number,
    addOnsMap: Map<number, number>,
    onComplete: () => void
  ): void {
    const items: { ServiceID: number; Quantity: number }[] = [];
    addOnsMap.forEach((qty, serviceId) => {
      if (qty > 0) items.push({ ServiceID: serviceId, Quantity: qty });
    });

    if (items.length === 0) {
      onComplete();
      return;
    }

    let settled = 0;
    const tryComplete = () => {
      settled++;
      if (settled === items.length) onComplete();
    };

    items.forEach(item => {
      this.http.post(
        this.orderServiceApi,
        { BookingID: bookingId, ServiceID: item.ServiceID, Quantity: item.Quantity },
        { headers: this.getHeaders() }
      ).subscribe({
        next: tryComplete,
        error: (err) => {
          console.warn('Lỗi đặt dịch vụ đi kèm:', err?.error?.message);
          tryComplete();
        }
      });
    });
  }
}