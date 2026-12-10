import { HttpErrorResponse } from '@angular/common/http';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CheckoutOrderRequest, Order } from '../models/order';
import { OrderService } from './order.service';

describe('OrderService', () => {
  let service: OrderService;
  let http: HttpTestingController;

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

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OrderService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('submits checkout and returns the created order', () => {
    const requestBody: CheckoutOrderRequest = {
      deliveryAddress: order.deliveryAddress,
      paymentMethod: 'SimulatedCard',
    };
    let response: Order | undefined;
    service.checkout(requestBody).subscribe(value => response = value);
    const request = http.expectOne('http://localhost:5003/api/orders/checkout');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(requestBody);
    request.flush(order);
    expect(response).toEqual(order);
  });

  it('loads customer history, order details, and sends cancellation and status updates', () => {
    service.getHistory().subscribe(value => expect(value).toEqual([order]));
    const history = http.expectOne('http://localhost:5003/api/orders');
    expect(history.request.method).toBe('GET');
    history.flush([order]);

    service.getById(12).subscribe(value => expect(value).toEqual(order));
    const details = http.expectOne('http://localhost:5003/api/orders/12');
    expect(details.request.method).toBe('GET');
    details.flush(order);

    service.cancel(12).subscribe();
    const cancel = http.expectOne('http://localhost:5003/api/orders/12/cancel');
    expect(cancel.request.method).toBe('POST');
    cancel.flush({ ...order, orderStatus: 'Cancelled' });

    service.updateStatus(12, 'Shipped').subscribe();
    const update = http.expectOne('http://localhost:5003/api/orders/12/status');
    expect(update.request.method).toBe('PATCH');
    expect(update.request.body).toEqual({ orderStatus: 'Shipped' });
    update.flush({ ...order, orderStatus: 'Shipped' });
  });

  it('forwards checkout HTTP errors to the caller', () => {
    let error: HttpErrorResponse | undefined;
    service.checkout({
      deliveryAddress: order.deliveryAddress,
      paymentMethod: 'SimulatedCard',
    }).subscribe({ error: value => error = value });
    http.expectOne('http://localhost:5003/api/orders/checkout')
      .flush({ detail: 'Insufficient stock.' }, { status: 409, statusText: 'Conflict' });

    expect(error?.status).toBe(409);
    expect(error?.error.detail).toBe('Insufficient stock.');
  });
});
