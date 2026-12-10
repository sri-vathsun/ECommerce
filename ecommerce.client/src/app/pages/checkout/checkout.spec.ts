import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Cart } from '../../models/cart';
import { Order } from '../../models/order';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { Checkout } from './checkout';

describe('Checkout', () => {
  let fixture: ComponentFixture<Checkout>;
  let http: HttpTestingController;

  const cart: Cart = {
    items: [{
      productId: 4,
      productName: 'Mouse',
      unitPrice: 12.5,
      quantity: 2,
      subtotal: 25,
      availableStock: 5,
    }],
    total: 25,
  };
  const order: Order = {
    orderId: 12,
    orderDate: '2026-12-10T12:00:00Z',
    totalAmount: 25,
    orderStatus: 'Processing',
    deliveryAddress: '12 Example Street, Example City, 12345',
    items: [{
      productId: 4,
      productName: 'Mouse',
      quantity: 2,
      unitPrice: 12.5,
      subtotal: 25,
    }],
    payment: { paymentMethod: 'SimulatedCard', amount: 25, paymentStatus: 'Paid' },
  };
  const cartService = {
    summary$: of({ items: cart.items, total: cart.total }),
    load: vi.fn(() => of(cart)),
    clear: vi.fn(),
  };

  beforeEach(async () => {
    cartService.load.mockReturnValue(of(cart));
    cartService.clear.mockClear();
    await TestBed.configureTestingModule({
      imports: [Checkout],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { accessToken: 'test-token' } },
        { provide: CartService, useValue: cartService },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Checkout);
    fixture.detectChanges();
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  it('shows item quantities and the total, and rejects an invalid address', () => {
    expect(fixture.nativeElement.textContent).toContain('Mouse × 2');
    expect(fixture.nativeElement.textContent).toContain('$25.00');

    fixture.componentInstance.submit();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Enter an address line.');
    expect(fixture.nativeElement.textContent).toContain('Enter a city.');
    expect(fixture.nativeElement.textContent).toContain('Enter a postal code.');
    http.expectNone('http://localhost:5003/api/orders/checkout');
  });

  it('submits the delivery address and shows checkout errors', () => {
    const component = fixture.componentInstance;
    component.addressLines.at(0).setValue('12 Example Street');
    component.checkoutForm.controls.city.setValue('Example City');
    component.checkoutForm.controls.postalCode.setValue('12345');
    component.submit();

    const request = http.expectOne('http://localhost:5003/api/orders/checkout');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      deliveryAddress: '12 Example Street, Example City, 12345',
      paymentMethod: 'SimulatedCard',
    });
    request.flush({ detail: 'Insufficient stock.' }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Insufficient stock.');
    expect(cartService.clear).not.toHaveBeenCalled();
  });

  it('clears the local cart and navigates to confirmation after success', () => {
    const component = fixture.componentInstance;
    component.addressLines.at(0).setValue('12 Example Street');
    component.checkoutForm.controls.city.setValue('Example City');
    component.checkoutForm.controls.postalCode.setValue('12345');
    component.submit();
    http.expectOne('http://localhost:5003/api/orders/checkout').flush(order);

    expect(cartService.clear).toHaveBeenCalledOnce();
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith([
      '/orders/confirmation',
      order.orderId,
    ]);
  });
});
