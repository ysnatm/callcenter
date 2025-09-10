import { Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';

interface CallRequest {
  id: number;
  customerId: number;
  requestTypeId: number;
  description: string;
  date: string;
  status: number;
}
interface CallRequestType {
  id: number;
  requestTypeName: string;
}

@Component({
  selector: 'app-call-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './call-form.component.html',
  styleUrls: ['./call-form.component.css']
})
export class CallFormComponent implements OnInit {
  lastCalls: any[] = [];
  call = { callRequestId: null as number|null, customerId: null as number|null, subject: '', description: '', date: '',createdByUserId: null as number|null };
  callRequestTypes: CallRequestType[] = [];
  openCallRequests: CallRequest[] = [];
  private toastr = inject(ToastrService);

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchLastCalls();
    this.fetchOpenCallRequests();
    this.http.get<CallRequestType[]>('http://localhost:5217/api/CallRequestType').subscribe(types => {
      this.callRequestTypes = types;
    });
  }

  fetchLastCalls() {
    this.http.get<any[]>('http://localhost:5217/api/calls/last5').subscribe(list => {
      this.lastCalls = list || [];
    });
  }

  getCustomerName(_customerId: number, item?: any): string {
    // Artık müşteri adı doğrudan backendden geliyor
    return item && item.CustomerName ? item.CustomerName : '-';
  }

  getRequestTypeName(requestTypeId: number): string {
    const type = this.callRequestTypes.find((t: CallRequestType) => t.id === requestTypeId);
    return type ? type.requestTypeName : '-';
  }

  onRequestChange() {
  const selected = this.openCallRequests.find(r => r.id === this.call.callRequestId);
    if (!selected) {
      this.call.customerId = null;
      this.call.subject = '';
      return;
    }
    this.call.customerId = selected.customerId;
    if (this.callRequestTypes && this.callRequestTypes.length > 0) {
      const type = this.callRequestTypes.find(t => t.id === selected.requestTypeId);
      this.call.subject = type ? type.requestTypeName : '';
      if (!type) {
        this.toastr.warning('Talep tipi bulunamadı!');
      }
    }
  }

  fetchOpenCallRequests() {
    this.http.get<CallRequest[]>('http://localhost:5217/api/CallRequest/open').subscribe(list => {
      this.openCallRequests = list;
    });
  }

  getRequestDescription(requestId: number): string {
    const req = this.openCallRequests.find(r => r.id === requestId);
    return req ? req.description : '-';
  }

  submit() {
    if (!this.call.callRequestId || !this.call.customerId || !this.call.subject || !this.call.description || !this.call.date) {
      this.toastr.error('Tüm alanları doldurun!');
      return;
    }
     const userId = Number(localStorage.getItem('userId'));
     this.call.createdByUserId = userId;
    this.http.post('http://localhost:5217/api/calls', this.call).subscribe({
      next: () => {
        this.call = { callRequestId: null, customerId: null, subject: '', description: '', date: '', createdByUserId: null };
        this.toastr.success('Çağrı kaydedildi!');
        this.fetchOpenCallRequests();
      },
      error: (err) => {
        if (err.error && typeof err.error === 'string') {
          this.toastr.error(err.error);
        } else {
          this.toastr.error('Kayıt sırasında bir hata oluştu!');
        }
      }
    });
  }
}
