import type { OrderStatus } from './orderStatus';

export type Role = 'customer' | 'admin';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
}

export interface Product {
  id: number;
  name: string;
  priceCents: number;
  stock: number;
}

export interface OrderLine {
  productId: number;
  productName: string;
  unitPriceCents: number;
  quantity: number;
}

export interface Quote {
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  discountCode: string | null;
}

export interface Order extends Quote {
  id: number;
  customerId: number;
  status: OrderStatus;
  createdAt: string;
  lines: OrderLine[];
}
