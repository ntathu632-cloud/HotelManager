// 1. Model cho loại phòng (Bảng RoomTypes)
export interface RoomType {
  roomTypeID: number;
  typeName: string;
  pricePerHour: number;
  pricePerNight: number;
}

// 2. Model cho phòng (Bảng Rooms)
export interface Room {
  roomID: number;
  roomNumber: string;
  roomTypeID: number;
  roomStatus: string;
  floor: number; // Thêm thuộc tính tầng
  roomType?: RoomType; // Thêm thuộc tính này để liên kết với RoomType
}

// 3. Model cho khách hàng (Bảng Customers)
export interface Customer {
  customerID: number;
  fullName: string;
  identityCard: string;
  phoneNumber: string;
}

//Model giống như bể chứa, API đổ về xong hiển thị lên giao diện, hoặc ngược lại, người dùng nhập vào rồi đẩy lên API