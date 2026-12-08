import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Product } from '../../models/product';
import { AuthService } from '../../services/auth.service';
import { ProductService } from '../../services/product.service';
import { Products } from './products';

describe('Products', () => {
  let fixture: ComponentFixture<Products>;
  const product: Product = {
    productId: 1,
    productName: 'Wireless Mouse',
    description: 'Ergonomic mouse',
    price: 29.99,
    stockQuantity: 3,
    categoryId: 2,
    categoryName: 'Accessories',
    isActive: true,
  };
  const service = {
    getAll: vi.fn(() => of([product])),
    delete: vi.fn(() => of(void 0)),
  };

  beforeEach(async () => {
    service.getAll.mockReturnValue(of([product]));
    await TestBed.configureTestingModule({
      imports: [Products],
      providers: [
        provideRouter([]),
        { provide: ProductService, useValue: service },
        { provide: AuthService, useValue: { isAdmin: () => false } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Products);
  });

  it('loads products with their category names', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Wireless Mouse');
    expect(fixture.nativeElement.textContent).toContain('Accessories');
  });

  it('shows an error when the API request fails', () => {
    service.getAll.mockReturnValue(throwError(() => new Error('offline')));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Could not load products.');
  });
});
