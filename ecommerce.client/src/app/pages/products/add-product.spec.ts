import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Category } from '../../models/category';
import { Product } from '../../models/product';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { AddProduct } from './add-product';

describe('AddProduct', () => {
  let fixture: ComponentFixture<AddProduct>;
  const categories: Category[] = [
    { categoryId: 1, categoryName: 'Books', description: 'Printed books', isActive: true },
    { categoryId: 2, categoryName: 'Archived', description: 'Inactive items', isActive: false },
  ];
  const created: Product = {
    productId: 4,
    productName: 'Novel',
    description: 'A book',
    price: 12,
    stockQuantity: 5,
    categoryId: 1,
    categoryName: 'Books',
    isActive: true,
  };
  const categoryService = { getAll: vi.fn(() => of<Category[]>(categories)) };
  const productService = { create: vi.fn(() => of<Product>(created)) };

  beforeEach(async () => {
    categoryService.getAll.mockReturnValue(of<Category[]>(categories));
    productService.create.mockReturnValue(of<Product>(created));
    await TestBed.configureTestingModule({
      imports: [AddProduct],
      providers: [
        provideRouter([]),
        { provide: CategoryService, useValue: categoryService },
        { provide: ProductService, useValue: productService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(AddProduct);
  });

  it('loads active categories for product creation', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Books');
    expect(fixture.nativeElement.textContent).not.toContain('Archived');
  });

  it('submits product data to the product service', () => {
    fixture.detectChanges();
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.componentInstance.save({
      productName: 'Novel',
      description: 'A book',
      price: 12,
      stockQuantity: 5,
      categoryId: 1,
      isActive: true,
    });

    expect(productService.create).toHaveBeenCalledWith({
      productName: 'Novel',
      description: 'A book',
      price: 12,
      stockQuantity: 5,
      categoryId: 1,
      isActive: true,
    });
  });
});
