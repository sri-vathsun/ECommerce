import { HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  BehaviorSubject,
  combineLatest,
  from,
  map,
  mergeMap,
  Observable,
  of,
  Subject,
  tap,
  throwError,
  toArray,
} from 'rxjs';
import { Cart, CartItemRequest } from '../models/cart';
import { API_BASE_URL } from './api-base-url';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly endpoint = `${API_BASE_URL}/cart`;
  private readonly cartState = new BehaviorSubject<Cart | null>(null);
  private readonly cartChanges = new Subject<Cart | null>();

  readonly cart$ = this.cartState.asObservable();
  readonly items$ = this.cart$.pipe(
    mergeMap((cart) => cart ? from(cart.items).pipe(toArray()) : of([])),
  );
  readonly total$ = this.cart$.pipe(map((cart) => cart?.total ?? 0));
  readonly summary$ = combineLatest([this.items$, this.total$]).pipe(
    map(([items, total]) => ({ items, total })),
  );

  constructor() {
    this.cartChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((cart) => this.cartState.next(cart));
  }

  load(): Observable<Cart> {
    return this.http.get<Cart>(this.endpoint).pipe(tap((cart) => this.cartChanges.next(cart)));
  }

  addItem(request: CartItemRequest): Observable<Cart> {
    const error = this.validateQuantity(request.quantity);
    if (error) {
      return throwError(() => error);
    }

    return this.http.post<Cart>(`${this.endpoint}/items`, request)
      .pipe(tap((cart) => this.cartChanges.next(cart)));
  }

  updateItem(productId: number, quantity: number): Observable<Cart> {
    const error = this.validateQuantity(quantity);
    if (error) {
      return throwError(() => error);
    }

    return this.http.put<Cart>(`${this.endpoint}/items/${productId}`, { quantity })
      .pipe(tap((cart) => this.cartChanges.next(cart)));
  }

  removeItem(productId: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/items/${productId}`).pipe(
      tap(() => {
        const cart = this.cartState.value;
        if (cart) {
          const items = cart.items.filter((item) => item.productId !== productId);
          this.cartChanges.next({
            items,
            total: items.reduce((total, item) => total + item.subtotal, 0),
          });
        }
      }),
    );
  }

  clear(): void {
    this.cartChanges.next(null);
  }

  private validateQuantity(quantity: number): Error | null {
    return Number.isInteger(quantity) && quantity > 0
      ? null
      : new Error('Quantity must be a positive whole number.');
  }
}
