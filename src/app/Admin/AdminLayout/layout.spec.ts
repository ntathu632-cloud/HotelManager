import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminLayout } from './layout'; // Đổi từ Layout thành AdminLayout
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('AdminLayout', () => { // Đổi tên ở đây cho đồng bộ
  let component: AdminLayout; // Đổi kiểu dữ liệu ở đây
  let fixture: ComponentFixture<AdminLayout>; // Đổi kiểu ở đây

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLayout] // Import đúng class AdminLayout
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminLayout); // Tạo đúng component AdminLayout
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});