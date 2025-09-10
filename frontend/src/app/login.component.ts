import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';
  loading = false;

  constructor(private http: HttpClient, private router: Router) {}

  login() {
    this.error = '';
    this.loading = true;
    this.http.post<any>('http://localhost:5217/api/auth/login', {
      username: this.username,
      password: this.password
    }).subscribe({
      next: res => {
        this.loading = false;
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('username', this.username);
        // Sadece Id alanını kontrol et ve userId olarak kaydet
        if (res && res.id) {
          localStorage.setItem('userId', res.id.toString());
        } else {
          localStorage.removeItem('userId');
        }
        this.router.navigate(['/calls']);
      },
      error: err => {
        this.loading = false;
        this.error = err.error || 'Giriş başarısız';
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('username');
        localStorage.removeItem('userId');
      }
    });
  }
}
