import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Category } from '../../models/category';
import { ProductRequest } from '../../models/product';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { ProductForm } from '../../components/product-form/product-form';

@Component({
  imports: [ProductForm, RouterLink],
  selector: 'app-add-product',
  styleUrl: './product-form-page.scss',
  templateUrl: './add-product.html',
})
export class AddProduct implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);

  categories: Category[] = [];
  form: ProductRequest = this.emptyForm();
  errorMessage = '';
  saving = false;

  ngOnInit(): void {
    this.categoryService.getAll().subscribe({
      next: (categories) => {
        this.categories = categories.filter((category) => category.isActive);
      },
      error: () => {
        this.errorMessage = 'Could not load categories.';
      },
    });
  }

  save(request: ProductRequest): void {
    this.errorMessage = '';
    this.saving = true;
    this.productService.create(request).subscribe({
      next: (product) => {
        void this.router.navigate(['/products', product.productId]);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = error.error?.detail ?? 'Could not create the product.';
        this.saving = false;
      },
    });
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
