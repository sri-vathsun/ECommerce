import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Category } from '../../models/category';
import { Product } from '../../models/product';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { EditProduct } from './edit-product';

describe('EditProduct', () => {
  let fixture: ComponentFixture<EditProduct>;
  const product: Product = {
    productId: 5,
    productName: 'Keyboard',
    description: 'Mechanical keyboard',
    price: 75,
    stockQuantity: 2,
    categoryId: 1,
    categoryName: 'Accessories',
    isActive: true,
  };
  const categoryService = {
    getAll: vi.fn(() => of<Category[]>([
      { categoryId: 1, categoryName: 'Accessories', description: 'Devices', isActive: true },
    ])),
  };
  const productService = {
    getById: vi.fn(() => of<Product>(product)),
    update: vi.fn(() => of<Product>(product)),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditProduct],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => '5' } } },
        },
        { provide: CategoryService, useValue: categoryService },
        { provide: ProductService, useValue: productService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(EditProduct);
  });

  it('loads the selected product and its available categories', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    expect(productService.getById).toHaveBeenCalledWith(5);
    expect((fixture.nativeElement.querySelector('input[name="productName"]') as HTMLInputElement).value)
      .toBe('Keyboard');
    expect(fixture.nativeElement.textContent).toContain('Accessories');
  });

  it('sends updates for the route product id', () => {
    fixture.detectChanges();
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.componentInstance.save({
      productName: 'Keyboard',
      description: 'Mechanical keyboard',
      price: 75,
      stockQuantity: 2,
      categoryId: 1,
      isActive: true,
    });

    expect(productService.update).toHaveBeenCalledWith(5, expect.objectContaining({
      productName: 'Keyboard',
      categoryId: 1,
    }));
  });
});
