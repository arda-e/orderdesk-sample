import type { OrderStatus } from '@orderdesk/shared';

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`status status-${status}`}>{status}</span>;
}
