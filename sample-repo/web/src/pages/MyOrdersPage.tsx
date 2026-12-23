import { canTransition, formatMoney, type Order, type Page } from '@orderdesk/shared';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Pager } from '../components/Pager';
import { StatusBadge } from '../components/StatusBadge';

export function MyOrdersPage() {
  const { session } = useAuth();
  const token = session!.token;
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Page<Order> | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => api.myOrders(token, page).then(setResult), [token, page]);

  useEffect(() => {
    load().catch((failure: Error) => setError(failure.message));
  }, [load]);

  const act = (action: Promise<Order>) =>
    action.then(load).catch((failure: Error) => setError(failure.message));

  if (!result) return <p>{error || 'Loading…'}</p>;

  return (
    <section>
      <h1>My orders</h1>
      {error && <p role="alert">{error}</p>}
      <ul>
        {result.items.map((order) => (
          <li key={order.id}>
            <span>Order #{order.id}</span> <StatusBadge status={order.status} />{' '}
            <span>{formatMoney(order.totalCents)}</span>
            {canTransition(order.status, 'paid') && (
              <button type="button" onClick={() => act(api.payOrder(token, order.id))}>
                Pay
              </button>
            )}
            {canTransition(order.status, 'cancelled') && (
              <button type="button" onClick={() => act(api.cancelOrder(token, order.id))}>
                Cancel
              </button>
            )}
          </li>
        ))}
      </ul>
      <Pager page={result.page} totalPages={result.totalPages} onChange={setPage} />
    </section>
  );
}
