import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/product';
import { AuthService } from '../../services/auth.service';
import { ProductService } from '../../services/product.service';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-products',
  styleUrl: './products.scss',
  templateUrl: './products.html',
})
export class Products implements OnInit {
  readonly auth = inject(AuthService);
  private readonly productService = inject(ProductService);

  products: Product[] = [];
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';
    this.productService.getAll().subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Could not load products.';
        this.loading = false;
      },
    });
  }

  deleteProduct(id: number): void {
    this.errorMessage = '';
    this.productService.delete(id).subscribe({
      next: () => this.loadProducts(),
      error: (error: HttpErrorResponse) => {
        this.errorMessage = error.error?.detail ?? 'Could not delete the product.';
      },
    });
  }
}
