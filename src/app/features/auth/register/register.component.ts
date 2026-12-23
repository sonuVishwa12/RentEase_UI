import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  name = '';
  email = '';
  phone = '';
  password = '';

  onSubmit() {
    this.auth.registerOwner({
      name: this.name,
      email: this.email,
      phone: this.phone || undefined,
      password: this.password
    }).subscribe(() => {
      alert('Registered! Please log in.');
      this.router.navigate(['/login']);
    });
  }
}
