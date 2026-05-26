import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http'; 
import { RoomList } from './rooms'; 
import { beforeEach, describe, expect, it } from '@jest/globals';


describe('RoomList', () => {
  let component: RoomList;
  let fixture: ComponentFixture<RoomList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoomList, HttpClientModule] 
    })
    .compileComponents();

    fixture = TestBed.createComponent(RoomList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});