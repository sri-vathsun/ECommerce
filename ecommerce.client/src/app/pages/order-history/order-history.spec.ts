import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Order } from '../../models/order';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { OrderHistory } from './order-history';

describe('OrderHistory', () => {
  let fixture: ComponentFixture<OrderHistory>;

  const orders: Order[] = [{
    orderId: 12,
    orderDate: '2026-12-10T12:00:00Z',
    totalAmount: 25,
    orderStatus: 'Processing',
    deliveryAddress: '12 Example Street',
    items: [],
    payment: { paymentMethod: 'SimulatedCard', amount: 25, paymentStatus: 'Paid' },
  }];
  const orderService = { getHistory: vi.fn(() => of(orders)) };

  beforeEach(async () => {
    orderService.getHistory.mockReturnValue(of(orders));
    await TestBed.configureTestingModule({
      imports: [OrderHistory],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { accessToken: 'test-token' } },
        { provide: OrderService, useValue: orderService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(OrderHistory);
    fixture.detectChanges();
  });

  it('loads the signed-in customer order history', () => {
    expect(orderService.getHistory).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('#12');
    expect(fixture.nativeElement.textContent).toContain('Processing');
    expect(fixture.nativeElement.textContent).toContain('$25.00');
    expect(fixture.nativeElement.querySelector('a[href="/orders/12"]')).not.toBeNull();
  });
});
