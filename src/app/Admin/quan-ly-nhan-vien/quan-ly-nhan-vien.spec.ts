import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuanLyNhanVien } from './quan-ly-nhan-vien';
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('QuanLyNhanVien', () => {
  let component: QuanLyNhanVien;
  let fixture: ComponentFixture<QuanLyNhanVien>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuanLyNhanVien]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuanLyNhanVien);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
