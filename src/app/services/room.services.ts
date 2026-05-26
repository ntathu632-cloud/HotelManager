import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room } from '../model/model'; // Kiểm tra file model.ts của bà nhé

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  constructor(
    @Inject(HttpClient) private http: HttpClient,
    @Inject('API_URL') private apiUrl: string // Lấy URL API dùng chung
  ) {}

  // Hàm lấy danh sách phòng từ Backend C#
  getAllRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.apiUrl}/rooms`);
    
  }

  // 1. Hàm Thêm phòng mới
  addRoom(phong: Room): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/rooms`, phong);
  }

  // 2. Hàm Cập nhật thông tin phòng (Sửa)
  updateRoom(id: number, phong: Room): Observable<any> {
    return this.http.put(`${this.apiUrl}/rooms/${id}`, phong);
  }

  // 3. Hàm Xóa phòng
  deleteRoom(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/rooms/${id}`);
  }
}