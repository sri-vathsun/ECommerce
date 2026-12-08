import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Category } from '../../models/category';
import { CategoryService } from '../../services/category.service';
import { CategoryManagement } from './category-management';

describe('CategoryManagement', () => {
  let fixture: ComponentFixture<CategoryManagement>;
  const service = {
    getAll: vi.fn(() => of<Category[]>([])),
    create: vi.fn(() => of<Category>({ categoryId: 1, categoryName: 'Books', description: 'Print', isActive: true })),
    update: vi.fn(() => of<Category>({ categoryId: 1, categoryName: 'Books', description: 'Print', isActive: true })),
    delete: vi.fn(() => of(void 0)),
  };

  beforeEach(async () => {
    service.getAll.mockReturnValue(of<Category[]>([
      { categoryId: 1, categoryName: 'Books', description: 'Printed books', isActive: true },
    ]));
    await TestBed.configureTestingModule({
      imports: [CategoryManagement],
      providers: [{ provide: CategoryService, useValue: service }],
    }).compileComponents();
    fixture = TestBed.createComponent(CategoryManagement);
  });

  it('renders categories from the service', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Books');
    expect(fixture.nativeElement.textContent).toContain('Printed books');
  });

  it('shows an error when category loading fails', () => {
    service.getAll.mockReturnValue(throwError(() => new Error('offline')));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Could not load categories.');
  });
});
