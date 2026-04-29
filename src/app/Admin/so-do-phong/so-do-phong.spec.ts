import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SoDoPhongComponent } from './so-do-phong';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('SoDoPhong', () => {
  let component: SoDoPhongComponent;
  let fixture: ComponentFixture<SoDoPhongComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // Mày phải đưa hết vào mảng imports bên trong này
      imports: [
        SoDoPhongComponent, 
        FormsModule, 
        CommonModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SoDoPhongComponent);
    component = fixture.componentInstance;
    
    // Khởi tạo dữ liệu giả để tránh lỗi getRoomsBySide trả về undefined
    component.tangHienTai = 1; 
    
    fixture.detectChanges(); // Thay vì dùng whenStable, dùng detectChanges để render UI
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});