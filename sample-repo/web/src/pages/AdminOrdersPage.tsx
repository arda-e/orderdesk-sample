import {
  ALLOWED_TRANSITIONS,
  ORDER_STATUSES,
  formatMoney,
  statusLabel,
  type Order,
  type OrderStatus,
  type Page,
} from '@orderdesk/shared';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Pager } from '../components/Pager';
import { StatusBadge } from '../components/StatusBadge';

export function AdminOrdersPage() {
  const { session } = useAuth();
  const token = session!.token;
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [result, setResult] = useState<Page<Order> | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(
    () => api.allOrders(token, page, status || undefined).then(setResult),
    [token, page, status],
  );

  useEffect(() => {
    load().catch((failure: Error) => setError(failure.message));
  }, [load]);

  const changeStatus = (id: number, next: OrderStatus) =>
    api
      .setOrderStatus(token, id, next)
      .then(load)
      .catch((failure: Error) => setError(failure.message));

  const filterBy = (next: OrderStatus | '') => {
    setStatus(next);
    setPage(1);
  };

  if (!result) return <p>{error || 'Loading…'}</p>;

  return (
    <section>
      <h1>All orders</h1>
      <label>
        Status
        <select value={status} onChange={(event) => filterBy(event.target.value as OrderStatus | '')}>
          <option value="">All</option>
          {ORDER_STATUSES.map((value) => (
            <option key={value} value={value}>
              {statusLabel(value)}
            </option>
          ))}
        </select>
      </label>
      {error && <p role="alert">{error}</p>}
      <ul>
        {result.items.map((order) => (
          <li key={order.id}>
            <span>
              Order #{order.id}, customer {order.customerId}
            </span>{' '}
            <StatusBadge status={order.status} /> <span>{formatMoney(order.totalCents)}</span>
            {ALLOWED_TRANSITIONS[order.status].map((next) => (
              <button key={next} type="button" onClick={() => changeStatus(order.id, next)}>
                Mark {next}
              </button>
            ))}
          </li>
        ))}
      </ul>
      <Pager page={result.page} totalPages={result.totalPages} onChange={setPage} />
    </section>
  );
}
