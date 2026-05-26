import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DanhSachKhach } from './danh-sach-khach';
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('DanhSachKhach', () => {
  let component: DanhSachKhach;
  let fixture: ComponentFixture<DanhSachKhach>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DanhSachKhach]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DanhSachKhach);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
