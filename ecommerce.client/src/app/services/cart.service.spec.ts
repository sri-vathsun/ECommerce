import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Cart } from '../models/cart';
import { CartService } from './cart.service';

describe('CartService', () => {
  let service: CartService;
  let http: HttpTestingController;

  const cart: Cart = {
    items: [{
      productId: 4,
      productName: 'Mouse',
      unitPrice: 20,
      quantity: 2,
      subtotal: 40,
      availableStock: 5,
    }],
    total: 40,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CartService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('adds an item and publishes the shared cart state', () => {
    service.addItem({ productId: 4, quantity: 2 }).subscribe();
    const request = http.expectOne('http://localhost:5003/api/cart/items');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ productId: 4, quantity: 2 });
    request.flush(cart);

    let currentCart: Cart | null = null;
    service.cart$.subscribe((value) => currentCart = value);
    expect(currentCart).toEqual(cart);
  });

  it('updates and removes cart items', () => {
    service.load().subscribe();
    http.expectOne('http://localhost:5003/api/cart').flush(cart);

    service.updateItem(4, 3).subscribe();
    const update = http.expectOne('http://localhost:5003/api/cart/items/4');
    expect(update.request.method).toBe('PUT');
    expect(update.request.body).toEqual({ quantity: 3 });
    update.flush({ ...cart, items: [{ ...cart.items[0], quantity: 3, subtotal: 60 }], total: 60 });

    service.removeItem(4).subscribe();
    const remove = http.expectOne('http://localhost:5003/api/cart/items/4');
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);

    let total = -1;
    service.total$.subscribe((value) => total = value);
    expect(total).toBe(0);
  });

  it.each([0, -1, 1.5])('rejects invalid quantities before making a request (%s)', (quantity) => {
    let error: Error | undefined;
    service.addItem({ productId: 4, quantity }).subscribe({ error: (value) => error = value });

    expect(error?.message).toContain('positive whole number');
    http.expectNone('http://localhost:5003/api/cart/items');
  });
});
