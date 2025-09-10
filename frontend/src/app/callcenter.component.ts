
import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';


interface CallRecord {
  name: string;
  time: string;
  question: string;
  answer: string;
}

interface Customer {
  id: number;
  name: string;
}

@Component({
  selector: 'app-callcenter',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, MatFormFieldModule, MatSelectModule, MatButtonModule],
  templateUrl: './callcenter.component.html',
  styleUrls: ['./callcenter.component.css']
})
export class CallcenterComponent {
  calls: CallRecord[] = [];
  call: CallRecord = { name: '', time: '', question: '', answer: '' };
  customers: Customer[] = [];
  newCustomerName: string = '';

  constructor(private http: HttpClient) {
    this.fetchCalls();
    this.fetchCustomers();
  }

  fetchCalls() {
    this.http.get<CallRecord[]>('http://localhost:5217/api/calls').subscribe(data => {
      this.calls = data;
    });
  }

  fetchCustomers() {
    this.http.get<Customer[]>('http://localhost:5217/api/customers').subscribe(data => {
      this.customers = data;
    });
  }

  addCustomer() {
    if (!this.newCustomerName.trim()) return;
    this.http.post('http://localhost:5217/api/customers', { name: this.newCustomerName }).subscribe(() => {
      this.newCustomerName = '';
      this.fetchCustomers();
    });
  }

  submit() {
    this.http.post('http://localhost:5217/api/calls', this.call).subscribe(() => {
      this.fetchCalls();
      this.call = { name: '', time: '', question: '', answer: '' };
    });
  }
}
