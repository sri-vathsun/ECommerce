import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Order } from '../../models/order';
import { OrderService } from '../../services/order.service';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-order-confirmation',
  styleUrl: './order-confirmation.scss',
  templateUrl: './order-confirmation.html',
})
export class OrderConfirmation implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly destroyRef = inject(DestroyRef);

  order: Order | null = null;
  errorMessage = '';

  ngOnInit(): void {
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
          this.errorMessage = error.error?.detail ?? 'Could not load your order confirmation.';
        },
      });
  }
}
