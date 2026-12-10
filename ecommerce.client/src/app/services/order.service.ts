import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CheckoutOrderRequest, Order, OrderStatus } from '../models/order';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = 'http://localhost:5003/api/orders';

  checkout(request: CheckoutOrderRequest): Observable<Order> {
    return this.http.post<Order>(`${this.endpoint}/checkout`, request);
  }

  getHistory(): Observable<Order[]> {
    return this.http.get<Order[]>(this.endpoint);
  }

  getById(orderId: number): Observable<Order> {
    return this.http.get<Order>(`${this.endpoint}/${orderId}`);
  }

  cancel(orderId: number): Observable<Order> {
    return this.http.post<Order>(`${this.endpoint}/${orderId}/cancel`, {});
  }

  updateStatus(orderId: number, orderStatus: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`${this.endpoint}/${orderId}/status`, { orderStatus });
  }
}
