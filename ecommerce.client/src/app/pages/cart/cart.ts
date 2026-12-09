import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  imports: [AsyncPipe, CurrencyPipe, RouterLink],
  selector: 'app-cart',
  styleUrl: './cart.scss',
  templateUrl: './cart.html',
})
export class Cart implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly destroyRef = inject(DestroyRef);

  readonly summary$ = this.cartService.summary$;
  errorMessage = '';

  ngOnInit(): void {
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
