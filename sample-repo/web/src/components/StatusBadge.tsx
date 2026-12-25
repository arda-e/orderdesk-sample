import { statusLabel, type OrderStatus } from '@orderdesk/shared';

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`status status-${status}`}>{statusLabel(status)}</span>;
}
