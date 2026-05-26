import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SoDoPhong } from './so-do-phong';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('SoDoPhong', () => {
  let component: SoDoPhong;
  let fixture: ComponentFixture<SoDoPhong>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // Mày phải đưa hết vào mảng imports bên trong này
      imports: [
        SoDoPhong, 
        FormsModule, 
        CommonModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SoDoPhong);
    component = fixture.componentInstance;
    
    // Khởi tạo dữ liệu giả để tránh lỗi getRoomsBySide trả về undefined
    fixture = TestBed.createComponent(SoDoPhong);
    component = fixture.componentInstance;

    fixture.detectChanges();
    
    fixture.detectChanges(); // Thay vì dùng whenStable, dùng detectChanges để render UI
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});