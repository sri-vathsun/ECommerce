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

export interface ProductSearchParams {
  keyword?: string;
  categoryId?: number | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  sortBy?: 'name' | 'price';
  descending?: boolean;
  page?: number;
  pageSize?: number;
  includeInactive?: boolean;
}

export interface ProductPage {
  items: Product[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
