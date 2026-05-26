import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuanLyDichVu } from './quan-ly-dich-vu';
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('QuanLyDichVu', () => {
  let component: QuanLyDichVu;
  let fixture: ComponentFixture<QuanLyDichVu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuanLyDichVu]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuanLyDichVu);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
