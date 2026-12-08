import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-product-card',
  standalone: true,
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  productName = input.required<string>();

  addToCart = output<string>();

  addProduct() {
    this.addToCart.emit(this.productName());
  }
}