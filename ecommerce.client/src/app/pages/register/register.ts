import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: '../auth-page.scss',
  templateUrl: './register.html',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  form = { name: '', email: '', password: '' };
  errorMessage = '';
  submitting = false;

  submit(): void {
    this.errorMessage = '';
    this.submitting = true;
    this.auth.register(this.form).subscribe({
      next: () => void this.router.navigate(['/products']),
      error: (error: HttpErrorResponse) => {
        this.errorMessage = error.error?.detail ?? 'Could not create your account.';
        this.submitting = false;
      },
    });
  }
}
