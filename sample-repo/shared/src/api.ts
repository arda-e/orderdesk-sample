import type { User } from './domain';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface OrderItemInput {
  productId: number;
  quantity: number;
}

export interface CreateOrderRequest {
  items: OrderItemInput[];
  discountCode?: string;
}

export interface ProductInput {
  name: string;
  priceCents: number;
  stock: number;
}

export interface ErrorBody {
  error: { code: string; message: string };
}
