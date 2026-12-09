import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  imports: [AsyncPipe, CurrencyPipe, RouterLink],
  selector: 'app-cart',
  styleUrl: './cart.scss',
  templateUrl: './cart.html',
})
export class Cart implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly authenticated$ = this.authService.isAuthenticated$;
  readonly summary$ = this.cartService.summary$;
  errorMessage = '';

  ngOnInit(): void {
    if (!this.authService.accessToken) {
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

  updateQuantity(productId: number, quantity: number): void {
    this.errorMessage = '';
    this.cartService.updateItem(productId, quantity)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: (error: HttpErrorResponse) => {
          this.errorMessage = error.error?.detail ??
            (error.status === undefined ? error.message : 'Could not update the item quantity.');
        },
      });
  }

  removeItem(productId: number): void {
    this.errorMessage = '';
    this.cartService.removeItem(productId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: (error: HttpErrorResponse) => {
          this.errorMessage = error.error?.detail ?? 'Could not remove the item.';
        },
      });
  }
}
