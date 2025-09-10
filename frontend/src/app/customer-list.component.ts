
import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from './confirm-dialog.component';

interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
}

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, ConfirmDialogComponent],
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.css']
})
export class CustomerListComponent {
  customers: Customer[] = [];
  editingId: number|null = null;
  editName: string = '';
  editEmail: string = '';
  editPhone: string = '';
  private toastr = inject(ToastrService);
  private dialog = inject(MatDialog);
  private calls: { customerId: number }[] = [];

  constructor(private http: HttpClient) {
    this.fetchCustomers();
    this.fetchCalls();
  }

  fetchCustomers() {
    this.http.get<Customer[]>('http://localhost:5217/api/customers').subscribe(data => {
      this.customers = data;
    });
  }

  fetchCalls() {
    this.http.get<any[]>('http://localhost:5217/api/calls').subscribe(data => {
      this.calls = data;
    });
  }

  startEdit(customer: Customer) {
    this.editingId = customer.id;
    this.editName = customer.name;
    this.editEmail = customer.email || '';
    this.editPhone = customer.phone || '';
  }

  saveEdit(customer: Customer) {
    this.http.put('http://localhost:5217/api/customers/' + customer.id, {
      id: customer.id,
      name: this.editName,
      email: this.editEmail,
      phone: this.editPhone
    }).subscribe(() => {
      this.editingId = null;
      this.editName = '';
      this.editEmail = '';
      this.editPhone = '';
      this.fetchCustomers();
    });
  }

  cancelEdit() {
    this.editingId = null;
    this.editName = '';
    this.editEmail = '';
    this.editPhone = '';
  }

  deleteCustomer(id: number) {
    const hasCall = this.calls.some(call => call.customerId === id);
    if (!hasCall) {
      const dialogRef = this.dialog.open(ConfirmDialogComponent);
      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          this.performDelete(id);
        }
      });
    } else {
      this.performDelete(id);
    }
  }

  private performDelete(id: number) {
    this.http.delete('http://localhost:5217/api/customers/' + id).subscribe({
      next: () => {
        this.fetchCustomers();
        this.fetchCalls();
      },
      error: (err) => {
        if (err.error && typeof err.error === 'string') {
          this.toastr.error(err.error);
        } else {
          this.toastr.error('Silme sırasında bir hata oluştu!');
        }
      }
    });
  }
}
