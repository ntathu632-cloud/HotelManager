import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HangThanhVien } from './hang-thanh-vien';
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('HangThanhVien', () => {
  let component: HangThanhVien;
  let fixture: ComponentFixture<HangThanhVien>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HangThanhVien]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HangThanhVien);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
