import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReceptionLayout } from './layout';
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('ReceptionLayout', () => {
  let component: ReceptionLayout;
  let fixture: ComponentFixture<ReceptionLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReceptionLayout]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReceptionLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
