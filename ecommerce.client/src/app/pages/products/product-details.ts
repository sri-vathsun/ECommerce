import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Product } from '../../models/product';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';

@Component({
  imports: [AsyncPipe, CurrencyPipe, FormsModule, RouterLink],
  selector: 'app-product-details',
  styleUrl: './product-details.scss',
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  product: Product | null = null;
  loading = true;
  errorMessage = '';
  cartMessage = '';
  quantity = 1;
  readonly authenticated$ = this.authService.isAuthenticated$;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id < 1) {
      this.errorMessage = 'Invalid product id.';
      this.loading = false;
      return;
    }

    this.productService.getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (product) => {
          this.product = product;
          this.loading = false;
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = error.error?.detail ?? 'Could not load the product.';
          this.loading = false;
        },
      });
  }

  addToCart(): void {
    if (!this.product) {
      return;
    }

    this.cartMessage = '';
    this.cartService.addItem({ productId: this.product.productId, quantity: this.quantity })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.cartMessage = 'Added to your cart.',
        error: (error: HttpErrorResponse) => {
          this.cartMessage = error.error?.detail ?? 'Could not add this product to your cart.';
        },
      });
  }
}
