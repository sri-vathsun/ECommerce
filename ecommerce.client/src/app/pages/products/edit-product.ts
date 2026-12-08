import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Category } from '../../models/category';
import { Product, ProductRequest } from '../../models/product';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { ProductForm } from '../../components/product-form/product-form';

@Component({
  imports: [ProductForm, RouterLink],
  selector: 'app-edit-product',
  styleUrl: './product-form-page.scss',
  templateUrl: './edit-product.html',
})
export class EditProduct implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly categoryService = inject(CategoryService);
  private readonly productService = inject(ProductService);

  categories: Category[] = [];
  form: ProductRequest = this.emptyForm();
  errorMessage = '';
  loading = true;
  saving = false;
  private productId = 0;

  ngOnInit(): void {
    this.productId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(this.productId) || this.productId < 1) {
      this.errorMessage = 'Invalid product id.';
      this.loading = false;
      return;
    }

    this.categoryService.getAll().subscribe({
      next: (categories) => this.categories = categories,
      error: () => this.errorMessage = 'Could not load categories.',
    });
    this.productService.getById(this.productId).subscribe({
      next: (product) => {
        this.form = this.toRequest(product);
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = error.error?.detail ?? 'Could not load the product.';
        this.loading = false;
      },
    });
  }

  save(request: ProductRequest): void {
    this.errorMessage = '';
    this.saving = true;
    this.productService.update(this.productId, request).subscribe({
      next: () => void this.router.navigate(['/products', this.productId]),
      error: (error: HttpErrorResponse) => {
        this.errorMessage = error.error?.detail ?? 'Could not update the product.';
        this.saving = false;
      },
    });
  }

  private toRequest(product: Product): ProductRequest {
    return {
      productName: product.productName,
      description: product.description,
      price: product.price,
      stockQuantity: product.stockQuantity,
      categoryId: product.categoryId,
      isActive: product.isActive,
    };
  }

  private emptyForm(): ProductRequest {
    return {
      productName: '',
      description: '',
      price: 0,
      stockQuantity: 0,
      categoryId: 0,
      isActive: true,
    };
  }
}
