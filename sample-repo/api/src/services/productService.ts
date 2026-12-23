import type { Page, Product, ProductInput } from '@orderdesk/shared';
import { notFound } from '../errors';
import { buildPage, offsetOf, type PageRequest } from '../pagination';
import type { ProductRepository } from '../repositories/productRepository';

export class ProductService {
  constructor(private readonly products: ProductRepository) {}

  list(request: PageRequest): Page<Product> {
    const items = this.products.list(request.pageSize, offsetOf(request));
    return buildPage(items, this.products.count(), request);
  }

  get(id: number): Product {
    const product = this.products.findById(id);
    if (!product) {
      throw notFound(`Product ${id} not found`);
    }
    return product;
  }

  create(input: ProductInput): Product {
    return this.get(this.products.insert(input));
  }

  update(id: number, patch: Partial<ProductInput>): Product {
    const product = { ...this.get(id), ...patch };
    this.products.update(product);
    return product;
  }
}
