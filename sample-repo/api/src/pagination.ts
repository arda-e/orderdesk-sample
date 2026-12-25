import type { Page } from '@orderdesk/shared';
import { badRequest } from './errors';

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;
const PLAIN_POSITIVE = /^[1-9]\d*$/;

export interface PageRequest {
  page: number;
  pageSize: number;
}

function readPositive(value: unknown, fallback: number, field: string): number {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!PLAIN_POSITIVE.test(String(value)) || !Number.isSafeInteger(parsed)) {
    throw badRequest(`${field} must be a positive integer`);
  }
  return parsed;
}

export function parsePageRequest(query: Record<string, unknown>): PageRequest {
  const page = readPositive(query.page, 1, 'page');
  const pageSize = readPositive(query.pageSize, DEFAULT_PAGE_SIZE, 'pageSize');
  if (pageSize > MAX_PAGE_SIZE) {
    throw badRequest(`pageSize must not exceed ${MAX_PAGE_SIZE}`);
  }
  return { page, pageSize };
}

export function offsetOf({ page, pageSize }: PageRequest): number {
  return (page - 1) * pageSize;
}

export function buildPage<T>(items: T[], total: number, { page, pageSize }: PageRequest): Page<T> {
  const totalPages = Math.max(1, Math.floor(total / pageSize));
  return { items, page, pageSize, total, totalPages };
}
