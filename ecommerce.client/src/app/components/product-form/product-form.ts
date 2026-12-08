import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category } from '../../models/category';
import { ProductRequest } from '../../models/product';

@Component({
  imports: [FormsModule],
  selector: 'app-product-form',
  styleUrl: './product-form.scss',
  templateUrl: './product-form.html',
})
export class ProductForm {
  @Input({ required: true }) product!: ProductRequest;
  @Input() categories: Category[] = [];
  @Input() submitLabel = 'Save product';
  @Input() saving = false;
  @Output() save = new EventEmitter<ProductRequest>();

  submitForm(): void {
    this.save.emit({ ...this.product });
  }
}
