import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-customer-gioi-thieu',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './gioi-thieu.html',
  styleUrl: './gioi-thieu.css'
})
export class CustomerGioiThieu {}
