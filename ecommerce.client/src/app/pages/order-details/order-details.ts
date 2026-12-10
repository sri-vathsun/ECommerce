import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Order } from '../../models/order';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-order-details',
  styleUrl: './order-details.scss',
  templateUrl: './order-details.html',
})
export class OrderDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly destroyRef = inject(DestroyRef);

  order: Order | null = null;
  errorMessage = '';
  cancelling = false;

  get authenticated(): boolean {
    return this.authService.accessToken !== null;
  }

  get canCancel(): boolean {
    return this.order?.orderStatus === 'Processing';
  }

  ngOnInit(): void {
    if (!this.authenticated) {
      return;
    }

    const orderId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(orderId) || orderId <= 0) {
      this.errorMessage = 'The order reference is invalid.';
      return;
    }

    this.orderService.getById(orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: order => this.order = order,
        error: (error: HttpErrorResponse) => {
          this.errorMessage = error.error?.detail ?? 'Could not load this order.';
        },
      });
  }

  cancel(): void {
    if (!this.order || !this.canCancel || this.cancelling) {
      return;
    }

    this.errorMessage = '';
    this.cancelling = true;
    this.orderService.cancel(this.order.orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: order => {
          this.order = order;
          this.cancelling = false;
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = error.error?.detail ?? 'Could not cancel this order.';
          this.cancelling = false;
        },
      });
  }
}
