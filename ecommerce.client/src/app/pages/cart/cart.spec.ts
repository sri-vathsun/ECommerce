import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Cart as CartResponse } from '../../models/cart';
import { AuthService } from '../../services/auth.service';
import { Cart as CartComponent } from './cart';

describe('Cart', () => {
  let fixture: ComponentFixture<CartComponent>;
  let http: HttpTestingController;

  const cart: CartResponse = {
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { accessToken: 'token', isAuthenticated$: of(true) } },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CartComponent);
    fixture.detectChanges();
    http.expectOne('http://localhost:5003/api/cart').flush(cart);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('renders cart items and updates quantity and removal through the API', () => {
    expect(fixture.nativeElement.textContent).toContain('Mouse');
    expect(fixture.nativeElement.textContent).toContain('$40.00');
    expect(fixture.nativeElement.querySelector('a[href="/checkout"]')).not.toBeNull();

    const quantity = fixture.nativeElement.querySelector('input[type="number"]') as HTMLInputElement;
    quantity.value = '3';
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    );
    const updateButton = buttons
      .find((button) => button.textContent?.includes('Update')) as HTMLButtonElement;
    updateButton.click();
    const update = http.expectOne('http://localhost:5003/api/cart/items/4');
    expect(update.request.method).toBe('PUT');
    update.flush({ ...cart, items: [{ ...cart.items[0], quantity: 3, subtotal: 60 }], total: 60 });
    fixture.detectChanges();

    const removeButton = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    )
      .find((button) => button.textContent?.includes('Remove')) as HTMLButtonElement;
    removeButton.click();
    const remove = http.expectOne('http://localhost:5003/api/cart/items/4');
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Your cart is empty.');
  });

  it('shows an error and does not send an invalid quantity', () => {
    const quantity = fixture.nativeElement.querySelector('input[type="number"]') as HTMLInputElement;
    quantity.value = '0';
    const updateButton = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    )
      .find((button) => button.textContent?.includes('Update')) as HTMLButtonElement;
    updateButton.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('positive whole number');
    http.expectNone('http://localhost:5003/api/cart/items/4');
  });
});
