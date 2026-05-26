import { ComponentFixture, TestBed } from '@angular/core/testing';
// 1. Sửa tên Dashboard thành AdminDashboard cho khớp với file .ts của ông
import { AdminDashboard } from './dashboard'; 
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('AdminDashboard', () => {
  let component: AdminDashboard;
  let fixture: ComponentFixture<AdminDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // 2. Nếu là Component Standalone thì import trực tiếp tên class vào đây
      imports: [AdminDashboard] 
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminDashboard);
    component = fixture.componentInstance;
    // Chờ cho component ổn định (đặc biệt là khi có Chart.js)
    await fixture.whenStable();
    fixture.detectChanges(); 
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});