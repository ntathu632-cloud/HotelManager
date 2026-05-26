export interface RoomType {
  RoomTypeID: number;
  TypeName: string;
  PricePerHour: number;
  PricePerNight: number;
}

export interface Room {
  RoomID: number;
  RoomNumber: string;
  RoomTypeID: number;
  RoomStatus: string;
  Floor: number;
  RoomType?: RoomType;
}

export interface Customer {
  CustomerID: number;
  FullName: string;
  IdentityCard: string;
  PhoneNumber?: string;
  Gender?: string;
  BirthDate?: string;
  Address?: string;
  Nationality?: string;
  Email?: string;
}

export interface Booking {
  BookingID: number;
  RoomID: number;
  CustomerID?: number;
  StatusRoom: string;
  BookingType: string;
  CheckInTime?: string;
  ExpectedCheckInTime?: string;
  ExpectedCheckOutTime?: string;
  ActualCheckOutTime?: string;
  TotalRoomPrice?: number;
  Customer?: Customer;
  Room?: Room;
}

export interface HotelService {
  ServiceID: number;
  ServiceName: string;
  Unit: string;
  Price: number;
  StockQuantity: number;
  ServiceStatus: string;
}

export interface ServiceOrder {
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
  RoomNumber?: string;
  CustomerName?: string;
}

export interface User {
  UserID: number;
  UserName: string;
  FullName?: string;
  Gender?: string;
  BirthDate?: string;
  IdentityCard?: string;
  PhoneNumber?: string;
  Address?: string;
  Nationality?: string;
  Roles?: string;
  UserStatus?: string;
}

export interface Employee {
  EmployeeID: number;
  UserID: number;
  UserName?: string;
  FullName?: string;
  Gender?: string;
  BirthDate?: string;
  IdentityCard?: string;
  PhoneNumber?: string;
  Address?: string;
  Roles?: string;
  Position: string;
  Salary: number;
  HireDate?: string;
  EmployeeStatus: string;
}

export interface Voucher {
  VoucherID: number;
  VoucherCode: string;
  VoucherName?: string;
  DiscountType: string;
  DiscountValue: number;
  MinOrderValue: number;
  StartDate?: string;
  EndDate?: string;
  IsActive: boolean;
  Quantity: number;
  UsedCount: number;
  MaxUsePerUser: number;
  TargetSegment?: string;
}

export interface VoucherTarget {
  VoucherTargetID: number;
  VoucherID: number;
  TargetType: string;
  CustomerID?: number;
  EmployeeID?: number;
  CustomerSegment?: string;
  CustomerName?: string;
  EmployeeName?: string;
}

export interface Invoice {
  InvoiceID: number;
  BookingID: number;
  InvoiceCode?: string;
  TotalRoomAmount: number;
  TotalServiceAmount: number;
  DiscountAmount: number;
  GrandTotal: number;
  PaymentMethod?: string;
  ExportDate?: string;
  Notes?: string;
  VoucherID?: number;
}
