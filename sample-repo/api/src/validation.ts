import type { CreateOrderRequest, LoginRequest, OrderItemInput, ProductInput } from '@orderdesk/shared';
import { badRequest } from './errors';

function asObject(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw badRequest('Request body must be a JSON object');
  }
  return value as Record<string, unknown>;
}

function requireText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw badRequest(`${field} is required`);
  }
  return value.trim();
}

function requireInteger(value: unknown, field: string, min: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min) {
    throw badRequest(`${field} must be an integer of at least ${min}`);
  }
  return value;
}

const PLAIN_ID = /^[1-9]\d*$/;

export function parseId(value: unknown): number {
  const id = Number(value);
  if (!PLAIN_ID.test(String(value)) || !Number.isSafeInteger(id)) {
    throw badRequest('id must be a positive integer');
  }
  return id;
}

export function parseLogin(body: unknown): LoginRequest {
  const data = asObject(body);
  return { email: requireText(data.email, 'email'), password: requireText(data.password, 'password') };
}

export function parseProduct(body: unknown): ProductInput {
  const data = asObject(body);
  return {
    name: requireText(data.name, 'name'),
    priceCents: requireInteger(data.priceCents, 'priceCents', 1),
    stock: requireInteger(data.stock, 'stock', 0),
  };
}

export function parseProductPatch(body: unknown): Partial<ProductInput> {
  const data = asObject(body);
  const patch: Partial<ProductInput> = {};
  if (data.name !== undefined) patch.name = requireText(data.name, 'name');
  if (data.priceCents !== undefined) patch.priceCents = requireInteger(data.priceCents, 'priceCents', 1);
  if (data.stock !== undefined) patch.stock = requireInteger(data.stock, 'stock', 0);
  if (Object.keys(patch).length === 0) {
    throw badRequest('Nothing to update');
  }
  return patch;
}

function parseItem(value: unknown): OrderItemInput {
  const data = asObject(value);
  return {
    productId: requireInteger(data.productId, 'productId', 1),
    quantity: requireInteger(data.quantity, 'quantity', 1),
  };
}

export function parseOrderRequest(body: unknown): CreateOrderRequest {
  const data = asObject(body);
  if (!Array.isArray(data.items) || data.items.length === 0) {
    throw badRequest('items must be a non-empty array');
  }
  const items = data.items.map(parseItem);
  if (new Set(items.map((item) => item.productId)).size !== items.length) {
    throw badRequest('Each product may appear only once');
  }
  const discountCode =
    data.discountCode === undefined ? undefined : requireText(data.discountCode, 'discountCode');
  return { items, discountCode };
}
