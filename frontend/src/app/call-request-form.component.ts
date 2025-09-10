
import { Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';

interface Customer {
  id: number;
  name: string;
}

@Component({
  selector: 'app-call-request-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './call-request-form.component.html',
  styleUrls: []
})
export class CallRequestFormComponent implements OnInit {
  call = { callRequestId: null as number|null, customerId: null as number|null, subject: '', description: '', date: '' };
  customers: Customer[] = [];
  openCallRequests: any[] = [];
  callRequestTypes: any[] = [];
  lastCalls: any[] = [];
  private toastr = inject(ToastrService);

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<Customer[]>('http://localhost:5217/api/customers').subscribe((data: Customer[]) => {
      this.customers = data;
    });
    this.fetchOpenCallRequests();
    this.http.get<any[]>('http://localhost:5217/api/CallRequestType').subscribe(types => {
      this.callRequestTypes = types;
    });
    this.fetchLastCalls();
  }
  fetchOpenCallRequests() {
    this.http.get<any[]>('http://localhost:5217/api/CallRequest/open').subscribe(list => {
      this.openCallRequests = list;
    });
  }

  getRequestTypeName(requestTypeId: number): string {
    const type = this.callRequestTypes.find((t: any) => t.id === requestTypeId);
    return type ? type.requestTypeName : '-';
  }

  getRequestDescription(customerId: number): string {
    const req = this.openCallRequests.find((r: any) => r.customerId === customerId);
    return req ? req.description : '-';
  }

  fetchLastCalls() {
    this.http.get<any[]>('http://localhost:5217/api/calls').subscribe((list: any[]) => {
      if (list && list.length > 0) {
        this.lastCalls = list.slice(-5).reverse();
      } else {
        this.lastCalls = [];
      }
    });
  }

  getCustomerName(customerId: number): string {
    const customer = this.customers.find((c: Customer) => c.id === customerId);
    return customer ? customer.name : '-';
  }

  submit() {
    if (!this.call.customerId || !this.call.subject || !this.call.description || !this.call.date) {
      this.toastr.error('Tüm alanları doldurun!');
      return;
    }
    const userId = localStorage.getItem('userId');
    if (!userId) {
      this.toastr.error('Kullanıcı oturumu bulunamadı!');
      return;
    }
    const callData: any = {
      customerId: this.call.customerId,
      subject: this.call.subject,
      description: this.call.description,
      date: this.call.date,
      CreatedByUserId: +userId
    };
    if (this.call.callRequestId) {
      callData.callRequestId = this.call.callRequestId;
    }
    this.http.post('http://localhost:5217/api/calls', callData).subscribe({
      next: () => {
        this.call = { callRequestId: null, customerId: null, subject: '', description: '', date: '' };
        this.toastr.success('Çağrı kaydı başarıyla oluşturuldu!');
        this.fetchLastCalls();
      },
      error: (err: any) => {
        if (err.error && typeof err.error === 'string') {
          this.toastr.error(err.error);
        } else {
          this.toastr.error('Kayıt sırasında bir hata oluştu!');
        }
      }
    });
  }
}
