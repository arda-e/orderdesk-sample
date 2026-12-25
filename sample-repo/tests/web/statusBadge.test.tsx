// @vitest-environment jsdom
import { ORDER_STATUSES } from '@orderdesk/shared';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { StatusBadge } from '../../web/src/components/StatusBadge';

afterEach(cleanup);

it('shows every order status with a capital letter', () => {
  render(ORDER_STATUSES.map((status) => <StatusBadge key={status} status={status} />));
  const labels = ['Pending', 'Paid', 'Shipped', 'Delivered', 'Cancelled'];
  expect(labels.map((label) => screen.getByText(label).className)).toEqual(
    ORDER_STATUSES.map((status) => `status status-${status}`),
  );
});
