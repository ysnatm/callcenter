import { Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';

interface Customer {
  id: number;
  name: string;
}
interface CallRequestType {
  id: number;
  requestTypeName: string;
}

@Component({
  selector: 'app-yasin-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './yasin-form.component.html',
  styleUrls: ['./yasin-form.component.css']
})
export class YasinFormComponent implements OnInit {
  call = { customerId: null as number|null, requestTypeId: null as number|null, description: '', date: '', createdByUserId: null as number|null };
  customers: Customer[] = [];
  lastCalls: any[] = [];
  callRequestTypes: CallRequestType[] = [];
  private toastr = inject(ToastrService);

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<Customer[]>('http://localhost:5217/api/customers').subscribe((data: Customer[]) => {
      this.customers = data;
    });
    this.http.get<CallRequestType[]>('http://localhost:5217/api/CallRequestType').subscribe((types: CallRequestType[]) => {
      this.callRequestTypes = types;
    });
    this.fetchLastCalls();
  }

 fetchLastCalls() {
  this.http.get<any[]>('http://localhost:5217/api/CallRequest').subscribe((list: any[]) => {
    if (list && list.length > 0) {
      // 1. Veriyi 'xxxxx' koşulu 0 olanlara göre filtrele
      const filteredList = list.filter(item => item.status === 0);

      // 2. Filtrelenmiş listenin son 5 kaydını al ve ters çevir
      this.lastCalls = filteredList.slice(-5).reverse();
    } else {
      // Liste boşsa boş bir dizi ata
      this.lastCalls = [];
    }
  });
}

  getCustomerName(customerId: number): string {
    const customer = this.customers.find((c: Customer) => c.id === customerId);
    return customer ? customer.name : '-';
  }

  getRequestTypeName(requestTypeId: number): string {
    const type = this.callRequestTypes.find((t: CallRequestType) => t.id === requestTypeId);
    return type ? type.requestTypeName : '-';
  }

  submit() {
    if (!this.call.customerId || !this.call.requestTypeId || !this.call.description || !this.call.date) {
      this.toastr.error('Tüm alanları doldurun!');
      return;
    }
    // Kullanıcı ID'sini localStorage'dan al
    console.log('Kullanıcı ID:', localStorage.getItem('userId')); // Debug satırı
    const userId = Number(localStorage.getItem('userId'));
    if (!userId) {
      this.toastr.error('Kullanıcı oturumu bulunamadı!');
      return;
    }
    this.call.createdByUserId = userId;
    this.http.post('http://localhost:5217/api/CallRequest', this.call).subscribe({
      next: () => {
        this.call = { customerId: null, requestTypeId: null, description: '', date: '', createdByUserId: null };
        this.toastr.success('Kayıt başarıyla yapıldı!');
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
