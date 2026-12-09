import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Category } from '../../models/category';
import { Product, ProductPage } from '../../models/product';
import { AuthService } from '../../services/auth.service';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { Products } from './products';

describe('Products', () => {
  let fixture: ComponentFixture<Products>;
  let component: Products;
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
  const page: ProductPage = {
    items: [product],
    totalCount: 1,
    page: 1,
    pageSize: 12,
    totalPages: 1,
  };
  const categories: Category[] = [
    { categoryId: 2, categoryName: 'Accessories', description: 'Computer accessories', isActive: true },
    { categoryId: 3, categoryName: 'Hidden', description: 'Inactive category', isActive: false },
  ];
  const productService = {
    search: vi.fn(() => of(page)),
    delete: vi.fn(() => of(void 0)),
  };
  const categoryService = {
    getAll: vi.fn(() => of(categories)),
  };
  const authService = { isAdmin: () => false };

  beforeEach(async () => {
    productService.search.mockReturnValue(of(page));
    productService.delete.mockReturnValue(of(void 0));
    categoryService.getAll.mockReturnValue(of(categories));
    await TestBed.configureTestingModule({
      imports: [Products],
      providers: [
        provideRouter([]),
        { provide: ProductService, useValue: productService },
        { provide: CategoryService, useValue: categoryService },
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Products);
    component = fixture.componentInstance;
  });

  it('loads products and only offers active categories', async () => {
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 220));
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Wireless Mouse');
    expect(fixture.nativeElement.textContent).not.toContain('Inactive category');
    expect(productService.search).toHaveBeenCalledWith({
      keyword: '',
      categoryId: null,
      minPrice: null,
      maxPrice: null,
      sortBy: 'name',
      descending: false,
      includeInactive: false,
      page: 1,
      pageSize: 12,
    });
  });

  it('sends filters, sorting and pagination to the product API', async () => {
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 220));
    component.filtersForm.patchValue({
      keyword: 'mouse',
      categoryId: 2,
      minPrice: 10,
      maxPrice: 40,
      sortBy: 'price',
      descending: true,
    });
    await new Promise((resolve) => setTimeout(resolve, 220));
    component.setPage(2);
    await fixture.whenStable();

    expect(productService.search).toHaveBeenLastCalledWith({
      keyword: 'mouse',
      categoryId: 2,
      minPrice: 10,
      maxPrice: 40,
      sortBy: 'price',
      descending: true,
      includeInactive: false,
      page: 2,
      pageSize: 12,
    });
  });

  it('shows an error when the product API request fails', async () => {
    productService.search.mockReturnValue(throwError(() => new Error('offline')));
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 220));
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Could not load products.');
  });
});
