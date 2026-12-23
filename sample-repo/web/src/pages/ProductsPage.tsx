import { formatMoney, type Page, type Product } from '@orderdesk/shared';
import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { useCart } from '../cart/CartContext';
import { Pager } from '../components/Pager';

const PAGE_SIZE = 5;

export function ProductsPage() {
  const { session } = useAuth();
  const { add } = useCart();
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Page<Product> | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .listProducts(page, PAGE_SIZE)
      .then(setResult)
      .catch((failure: Error) => setError(failure.message));
  }, [page]);

  if (error) return <p role="alert">{error}</p>;
  if (!result) return <p>Loading…</p>;

  return (
    <section>
      <h1>Products</h1>
      <ul>
        {result.items.map((product) => (
          <li key={product.id}>
            <strong>{product.name}</strong> {formatMoney(product.priceCents)} ({product.stock} in stock)
            {session && (
              <button type="button" disabled={product.stock === 0} onClick={() => add(product)}>
                Add to cart
              </button>
            )}
          </li>
        ))}
      </ul>
      <Pager page={result.page} totalPages={result.totalPages} onChange={setPage} />
    </section>
  );
}
