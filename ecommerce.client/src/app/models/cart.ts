export interface CartItem {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  availableStock: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

export interface CartItemRequest {
  productId: number;
  quantity: number;
}

export interface AuthResponse {
  accessToken: string;
  expiresAt: string;
}

export interface Credentials {
  email: string;
  password: string;
}
