import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChuongTrinhGiamGia } from './chuong-trinh-giam-gia';
import { beforeEach, describe, it, expect } from '@jest/globals';

describe('ChuongTrinhGiamGia', () => {
  let component: ChuongTrinhGiamGia;
  let fixture: ComponentFixture<ChuongTrinhGiamGia>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChuongTrinhGiamGia]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChuongTrinhGiamGia);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
