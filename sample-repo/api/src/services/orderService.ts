import {
  canTransition,
  type CreateOrderRequest,
  type Order,
  type OrderItemInput,
  type OrderLine,
  type OrderStatus,
  type Page,
  type Quote,
  type User,
} from '@orderdesk/shared';
import { conflict, notFound } from '../errors';
import { buildPage, offsetOf, type PageRequest } from '../pagination';
import type { OrderFilter, OrderRepository } from '../repositories/orderRepository';
import type { ProductRepository } from '../repositories/productRepository';
import type { DiscountService } from './discountService';

export class OrderService {
  constructor(
    private readonly orders: OrderRepository,
    private readonly products: ProductRepository,
    private readonly discounts: DiscountService,
  ) {}

  quote({ items, discountCode }: CreateOrderRequest): Quote {
    return this.discounts.quote(this.priceLines(items), discountCode);
  }

  place(customer: User, { items, discountCode }: CreateOrderRequest): Order {
    const lines = this.priceLines(items);
    const quote = this.discounts.quote(lines, discountCode);
    for (const line of lines) {
      this.products.adjustStock(line.productId, -line.quantity);
    }
    const id = this.orders.insert({
      ...quote,
      customerId: customer.id,
      status: 'pending',
      createdAt: new Date().toISOString(),
      lines,
    });
    return this.require(id);
  }

  list(filter: OrderFilter, request: PageRequest): Page<Order> {
    const items = this.orders.list(filter, request.pageSize, offsetOf(request));
    return buildPage(items, this.orders.count(filter), request);
  }

  get(user: User, id: number): Order {
    const order = this.require(id);
    if (user.role !== 'admin' && order.customerId !== user.id) {
      throw notFound(`Order ${id} not found`);
    }
    return order;
  }

  pay(user: User, id: number): Order {
    return this.transition(this.get(user, id), 'paid');
  }

  cancel(user: User, id: number): Order {
    return this.transition(this.get(user, id), 'cancelled');
  }

  changeStatus(id: number, status: OrderStatus): Order {
    return this.transition(this.require(id), status);
  }

  private transition(order: Order, next: OrderStatus): Order {
    if (!canTransition(order.status, next)) {
      throw conflict(`Cannot change order from ${order.status} to ${next}`, 'INVALID_TRANSITION');
    }
    if (next === 'cancelled' && order.status === 'pending') {
      this.releaseStock(order.lines);
    }
    this.orders.updateStatus(order.id, next);
    return this.require(order.id);
  }

  private releaseStock(lines: OrderLine[]): void {
    for (const line of lines) {
      this.products.adjustStock(line.productId, line.quantity);
    }
  }

  private priceLines(items: OrderItemInput[]): OrderLine[] {
    return items.map(({ productId, quantity }) => {
      const product = this.products.findById(productId);
      if (!product) {
        throw notFound(`Product ${productId} not found`);
      }
      if (product.stock < quantity) {
        throw conflict(`Not enough stock for ${product.name}`, 'INSUFFICIENT_STOCK');
      }
      return { productId, productName: product.name, unitPriceCents: product.priceCents, quantity };
    });
  }

  private require(id: number): Order {
    const order = this.orders.findById(id);
    if (!order) {
      throw notFound(`Order ${id} not found`);
    }
    return order;
  }
}
