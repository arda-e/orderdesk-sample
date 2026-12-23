import type {
  CreateOrderRequest,
  ErrorBody,
  LoginRequest,
  LoginResponse,
  Order,
  OrderStatus,
  Page,
  Product,
  Quote,
} from '@orderdesk/shared';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
  token?: string;
}

async function request<T>(path: string, { method = 'GET', body, token }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const failure = (await response.json().catch(() => null)) as ErrorBody | null;
    throw new Error(failure?.error.message ?? `Request failed with status ${response.status}`);
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export const api = {
  login: (body: LoginRequest) => request<LoginResponse>('/auth/login', { method: 'POST', body }),
  logout: (token: string) => request<void>('/auth/logout', { method: 'POST', token }),
  listProducts: (page: number, pageSize: number) =>
    request<Page<Product>>(`/products?page=${page}&pageSize=${pageSize}`),
  quote: (token: string, body: CreateOrderRequest) =>
    request<Quote>('/discounts/quote', { method: 'POST', body, token }),
  placeOrder: (token: string, body: CreateOrderRequest) =>
    request<Order>('/orders', { method: 'POST', body, token }),
  myOrders: (token: string, page: number) => request<Page<Order>>(`/orders?page=${page}`, { token }),
  payOrder: (token: string, id: number) => request<Order>(`/orders/${id}/pay`, { method: 'POST', token }),
  cancelOrder: (token: string, id: number) => request<Order>(`/orders/${id}/cancel`, { method: 'POST', token }),
  allOrders: (token: string, page: number, status?: OrderStatus) =>
    request<Page<Order>>(`/admin/orders?page=${page}${status ? `&status=${status}` : ''}`, { token }),
  setOrderStatus: (token: string, id: number, status: OrderStatus) =>
    request<Order>(`/admin/orders/${id}/status`, { method: 'PATCH', body: { status }, token }),
};
