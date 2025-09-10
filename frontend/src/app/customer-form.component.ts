import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-form.component.html',
  styleUrls: ['./customer-form.component.css']
})

export class CustomerFormComponent {
  name: string = '';
  email: string = '';
  phone: string = '';
  lastCustomer: { name: string; email: string; phone: string } | null = null;
  private toastr = inject(ToastrService);
  constructor(private http: HttpClient) {
    this.fetchLastCustomer();
  }

  fetchLastCustomer() {
    this.http.get<any[]>('http://localhost:5217/api/customers').subscribe(list => {
      if (list && list.length > 0) {
        const last = list[list.length - 1];
        this.lastCustomer = { name: last.name, email: last.email, phone: last.phone };
      } else {
        this.lastCustomer = null;
      }
    });
  }

  onPhoneKeyPress(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
    if (this.phone && this.phone.length >= 11) {
      event.preventDefault();
    }
  }

  onPhoneInput(event: Event) {
    const input = event.target as HTMLInputElement;
    let val = input.value.replace(/[^0-9]/g, '').slice(0, 11);
    this.phone = val;
    input.value = val;
  }

  onPhonePaste(event: ClipboardEvent) {
    event.preventDefault();
    const pasted = (event.clipboardData || (window as any).clipboardData).getData('text');
    const digits = pasted.replace(/[^0-9]/g, '').slice(0, 11);
    this.phone = digits;
    const input = event.target as HTMLInputElement;
    input.value = digits;
  }

  submit() {
    if (this.email && this.email.indexOf('@') === -1) {
      this.toastr.error('Uygun eposta adresi girilmedi');
      return;
    }
    // Sadece rakamları al
    const onlyDigits = this.phone.replace(/[^0-9]/g, '');
    if (!/^\d{11}$/.test(onlyDigits)) {
      this.toastr.error('Telefon numarası 11 haneli ve sadece rakam olmalıdır');
      return;
    }
    const customerData = {
      name: this.name,
      email: this.email,
      phone: onlyDigits
    };
    this.http.post('http://localhost:5217/api/customers', customerData).subscribe({
      next: () => {
        this.name = '';
        this.email = '';
        this.phone = '';
        this.toastr.success('Müşteri eklendi!');
        this.fetchLastCustomer();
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
