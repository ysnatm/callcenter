import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from './confirm-dialog.component';


interface CallRecord {
  id?: number;
  customerId: number;
  callRequestId?: number;
  subject: string;
  description: string;
  date: string;
  customerName?: string;
}

interface Customer {
  id: number;
  name: string;
}

@Component({
  selector: 'app-call-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, ConfirmDialogComponent],
  templateUrl: './call-list.component.html',
  styleUrls: ['./call-list.component.css']
})
export class CallListComponent {
  private dialog = inject(MatDialog);
  calls: CallRecord[] = [];
  customers: Customer[] = [];
  editingIndex: number|null = null;
  editCall: CallRecord = { customerId: 0, subject: '', description: '', date: '' };
  selectedCall: CallRecord | null = null;

  constructor(private http: HttpClient) {
    this.fetchCalls();
    this.fetchCustomers();
  }

  fetchCalls() {
    this.http.get<any[]>('http://localhost:5217/api/calls').subscribe(data => {
      this.calls = data;
    });
  }

  fetchCustomers() {
    this.http.get<Customer[]>('http://localhost:5217/api/customers').subscribe(data => {
      this.customers = data;
    });
  }

  getCustomerName(_customerId: number, item?: any): string {
    // Artık müşteri adı doğrudan backendden geliyor
    return item && item.customerName ? item.customerName : '-';
  }

  selectCall(call: CallRecord) {
    this.selectedCall = call;
  }

  startEdit(i: number, call: CallRecord) {
    this.editingIndex = i;
    this.editCall = { ...call };
  }

  saveEdit(i: number) {
    const call = this.calls[i];
    if (!call.id) { alert('Kayıt id bulunamadı!'); return; }
    this.http.put('http://localhost:5217/api/calls/' + call.id, this.editCall).subscribe(() => {
      this.editingIndex = null;
      this.editCall = { customerId: 0, subject: '', description: '', date: '' };
      this.fetchCalls();
    });
  }

  cancelEdit() {
    this.editingIndex = null;
    this.editCall = { customerId: 0, subject: '', description: '', date: '' };
  }

  deleteCall(i: number) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent);
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const call = this.calls[i];
        if (!call.id) { alert('Kayıt id bulunamadı!'); return; }
        this.http.delete('http://localhost:5217/api/calls/' + call.id).subscribe(() => {
          this.fetchCalls();
        });
      }
    });
  }
}
