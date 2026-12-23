import type { OrderLine, Quote } from '@orderdesk/shared';
import { badRequest } from '../errors';
import type { DiscountCode, DiscountRepository } from '../repositories/discountRepository';

export class DiscountService {
  constructor(private readonly discounts: DiscountRepository) {}

  quote(lines: OrderLine[], code?: string): Quote {
    const subtotalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
    if (!code) {
      return { subtotalCents, discountCents: 0, totalCents: subtotalCents, discountCode: null };
    }
    const discount = this.resolve(code, subtotalCents);
    const discountCents = lines.reduce(
      (sum, line) => sum + Math.floor((line.unitPriceCents * discount.percent) / 100) * line.quantity,
      0,
    );
    return {
      subtotalCents,
      discountCents,
      totalCents: subtotalCents - discountCents,
      discountCode: discount.code,
    };
  }

  private resolve(code: string, subtotalCents: number): DiscountCode {
    const discount = this.discounts.findByCode(code);
    if (!discount || !discount.active) {
      throw badRequest('Unknown or inactive discount code', 'INVALID_DISCOUNT');
    }
    if (subtotalCents < discount.minSubtotalCents) {
      throw badRequest('Order subtotal is below the minimum for this code', 'DISCOUNT_MINIMUM');
    }
    return discount;
  }
}
