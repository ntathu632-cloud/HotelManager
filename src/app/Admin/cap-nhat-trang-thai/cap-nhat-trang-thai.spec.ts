import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CapNhatTrangThai } from './cap-nhat-trang-thai';
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('CapNhatTrangThai', () => {
  let component: CapNhatTrangThai;
  let fixture: ComponentFixture<CapNhatTrangThai>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CapNhatTrangThai]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CapNhatTrangThai);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
