import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

function trimmedTextValidator(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.trim().length > 0
    ? null
    : { whitespace: true };
}

function postalCodeValidator(control: AbstractControl): ValidationErrors | null {
  return /^[A-Za-z0-9][A-Za-z0-9 -]{2,11}$/.test(
    typeof control.value === 'string' ? control.value.trim() : '',
  )
    ? null
    : { postalCode: true };
}

@Component({
  imports: [AsyncPipe, CurrencyPipe, ReactiveFormsModule, RouterLink],
  selector: 'app-checkout',
  styleUrl: './checkout.scss',
  templateUrl: './checkout.html',
})
export class Checkout implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly authenticated = this.authService.accessToken !== null;
  readonly summary$ = this.cartService.summary$;
  readonly checkoutForm = new FormGroup({
    addressLines: new FormArray<FormControl<string>>([
      this.createAddressLineControl(),
    ], { validators: [Validators.minLength(1)] }),
    city: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100), trimmedTextValidator],
    }),
    postalCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, postalCodeValidator],
    }),
    paymentMethod: new FormControl<'SimulatedCard' | 'CashOnDelivery'>(
      'SimulatedCard',
      { nonNullable: true },
    ),
  });

  errorMessage = '';
  submitting = false;
  submitted = false;

  get addressLines(): FormArray<FormControl<string>> {
    return this.checkoutForm.controls.addressLines;
  }

  ngOnInit(): void {
    if (!this.authenticated) {
      return;
    }

    this.cartService.load()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: (error: HttpErrorResponse) => {
          this.errorMessage = error.error?.detail ?? 'Could not load your cart.';
        },
      });
  }

  addAddressLine(): void {
    this.addressLines.push(this.createAddressLineControl());
  }

  removeAddressLine(index: number): void {
    if (this.addressLines.length > 1) {
      this.addressLines.removeAt(index);
    }
  }

  submit(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.checkoutForm.markAllAsTouched();
    if (!this.authenticated || this.checkoutForm.invalid || this.submitting) {
      return;
    }

    const form = this.checkoutForm.getRawValue();
    const deliveryAddress = [
      ...form.addressLines.map(line => line.trim()),
      form.city.trim(),
      form.postalCode.trim(),
    ].join(', ');

    this.submitting = true;
    this.orderService.checkout({
      deliveryAddress,
      paymentMethod: form.paymentMethod,
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: order => {
          this.cartService.clear();
          void this.router.navigate(['/orders/confirmation', order.orderId]);
        },
        error: (error: HttpErrorResponse) => {
          this.submitting = false;
          this.errorMessage = error.error?.detail ?? 'Could not place your order.';
        },
      });
  }

  private createAddressLineControl(): FormControl<string> {
    return new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(200), trimmedTextValidator],
    });
  }
}
