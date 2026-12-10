export type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export type PaymentMethod = 'SimulatedCard' | 'CashOnDelivery';

export type PaymentStatus = 'Pending' | 'Paid' | 'Refunded' | 'Cancelled';

export interface CheckoutOrderRequest {
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
}

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Payment {
  paymentMethod: PaymentMethod;
  amount: number;
  paymentStatus: PaymentStatus;
}

export interface Order {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: OrderStatus;
  deliveryAddress: string;
  items: OrderItem[];
  payment: Payment;
}
