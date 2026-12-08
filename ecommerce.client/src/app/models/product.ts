export interface Product {
  productId: number;
  productName: string;
  description: string;
  price: number;
  stockQuantity: number;
  categoryId: number;
  categoryName: string;
  isActive: boolean;
}

export type ProductRequest = Omit<Product, 'productId' | 'categoryName'>;
