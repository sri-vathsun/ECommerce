import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  filter,
  from,
  map,
  mergeMap,
  of,
  shareReplay,
  startWith,
  Subject,
  switchMap,
  tap,
  toArray,
} from 'rxjs';
import { Category } from '../../models/category';
import { ProductPage, ProductSearchParams } from '../../models/product';
import { AuthService } from '../../services/auth.service';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';

const EMPTY_PAGE: ProductPage = {
  items: [],
  totalCount: 0,
  page: 1,
  pageSize: 12,
  totalPages: 0,
};

@Component({
  imports: [AsyncPipe, CurrencyPipe, ReactiveFormsModule, RouterLink],
  selector: 'app-products',
  styleUrl: './products.scss',
  templateUrl: './products.html',
})
export class Products {
  readonly auth = inject(AuthService);
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNumber = new BehaviorSubject(1);
  private readonly refreshRequests = new Subject<void>();

  readonly filtersForm = new FormGroup({
    keyword: new FormControl(''),
    categoryId: new FormControl<number | null>(null),
    minPrice: new FormControl<number | null>(null),
    maxPrice: new FormControl<number | null>(null),
    sortBy: new FormControl<'name' | 'price'>('name', { nonNullable: true }),
    descending: new FormControl(false, { nonNullable: true }),
  });

  readonly categories$ = this.categoryService.getAll().pipe(
    mergeMap((categories) => from(categories)),
    filter((category: Category) => category.isActive),
    toArray(),
    catchError(() => {
      this.categoryError = 'Could not load categories.';
      return of([] as Category[]);
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  readonly page$ = combineLatest([
    this.filtersForm.valueChanges.pipe(
      startWith(this.filtersForm.getRawValue()),
      debounceTime(200),
      map((values): ProductSearchParams => ({
        keyword: values.keyword?.trim() ?? '',
        categoryId: values.categoryId,
        minPrice: values.minPrice,
        maxPrice: values.maxPrice,
        sortBy: values.sortBy ?? 'name',
        descending: values.descending ?? false,
        includeInactive: this.auth.isAdmin(),
      })),
      distinctUntilChanged((first, second) => JSON.stringify(first) === JSON.stringify(second)),
      tap(() => this.pageNumber.next(1)),
    ),
    this.pageNumber.asObservable(),
    this.refreshRequests.pipe(startWith(void 0)),
  ]).pipe(
    map(([filters, page]) => ({ filters, page })),
    tap(() => {
      this.loading = true;
      this.errorMessage = '';
    }),
    switchMap(({ filters, page }) => {
      if (filters.minPrice != null && filters.maxPrice != null &&
          filters.minPrice > filters.maxPrice) {
        this.errorMessage = 'Minimum price cannot exceed maximum price.';
        this.loading = false;
        return of(EMPTY_PAGE);
      }

      return this.productService.search({ ...filters, page, pageSize: 12 }).pipe(
        tap(() => this.loading = false),
        catchError(() => {
          this.errorMessage = 'Could not load products.';
          this.loading = false;
          return of(EMPTY_PAGE);
        }),
      );
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  loading = false;
  errorMessage = '';
  categoryError = '';

  setPage(page: number): void {
    this.pageNumber.next(page);
  }

  deleteProduct(id: number): void {
    this.errorMessage = '';
    this.productService.delete(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.refreshRequests.next(),
        error: (error: HttpErrorResponse) => {
          this.errorMessage = error.error?.detail ?? 'Could not delete the product.';
        },
      });
  }
}
