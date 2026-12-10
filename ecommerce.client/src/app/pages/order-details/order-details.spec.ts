import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Order } from '../../models/order';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { OrderDetails } from './order-details';

describe('OrderDetails', () => {
  let fixture: ComponentFixture<OrderDetails>;

  const order: Order = {
    orderId: 12,
    orderDate: '2026-12-10T12:00:00Z',
    totalAmount: 25,
    orderStatus: 'Processing',
    deliveryAddress: '12 Example Street',
    items: [{
      productId: 4,
      productName: 'Mouse',
      quantity: 2,
      unitPrice: 12.5,
      subtotal: 25,
    }],
    payment: { paymentMethod: 'SimulatedCard', amount: 25, paymentStatus: 'Paid' },
  };
  const orderService = {
    getById: vi.fn(() => of(order)),
    cancel: vi.fn(() => of({ ...order, orderStatus: 'Cancelled' as const })),
  };

  beforeEach(async () => {
    orderService.getById.mockReturnValue(of(order));
    orderService.cancel.mockReturnValue(of({ ...order, orderStatus: 'Cancelled' }));
    await TestBed.configureTestingModule({
      imports: [OrderDetails],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '12' } } } },
        { provide: AuthService, useValue: { accessToken: 'test-token' } },
        { provide: OrderService, useValue: orderService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(OrderDetails);
    fixture.detectChanges();
  });

  it('shows order details and cancels an order that has not shipped', () => {
    expect(fixture.nativeElement.textContent).toContain('Mouse × 2');
    expect(fixture.nativeElement.textContent).toContain('12 Example Street');

    const cancel = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(cancel.textContent).toContain('Cancel order');
    cancel.click();
    fixture.detectChanges();

    expect(orderService.cancel).toHaveBeenCalledWith(12);
    expect(fixture.nativeElement.textContent).toContain('Cancelled');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });
});
