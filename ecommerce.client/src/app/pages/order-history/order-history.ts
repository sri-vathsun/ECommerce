import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Order } from '../../models/order';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-order-history',
  styleUrl: './order-history.scss',
  templateUrl: './order-history.html',
})
export class OrderHistory implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly destroyRef = inject(DestroyRef);

  readonly authenticated = this.authService.accessToken !== null;
  orders: Order[] = [];
  errorMessage = '';
  loading = false;

  ngOnInit(): void {
    if (!this.authenticated) {
      return;
    }

    this.loading = true;
    this.orderService.getHistory()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: orders => {
          this.orders = orders;
          this.loading = false;
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = error.error?.detail ?? 'Could not load your orders.';
          this.loading = false;
        },
      });
  }
}
