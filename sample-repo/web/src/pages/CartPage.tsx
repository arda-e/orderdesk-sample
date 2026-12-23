import { formatMoney, type CreateOrderRequest, type Quote } from '@orderdesk/shared';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { useCart } from '../cart/CartContext';

export function CartPage() {
  const { session } = useAuth();
  const { lines, subtotalCents, changeQuantity, remove, clear } = useCart();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState('');

  useEffect(() => setQuote(null), [lines]);

  const orderRequest = (): CreateOrderRequest => ({
    items: lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
    discountCode: code.trim() || undefined,
  });

  const run = async (action: () => Promise<void>) => {
    setError('');
    try {
      await action();
    } catch (failure) {
      setError((failure as Error).message);
    }
  };

  const applyCode = () => run(async () => setQuote(await api.quote(session!.token, orderRequest())));

  const checkout = () =>
    run(async () => {
      await api.placeOrder(session!.token, orderRequest());
      clear();
      navigate('/orders');
    });

  if (lines.length === 0) return <p>Your cart is empty.</p>;

  return (
    <section>
      <h1>Cart</h1>
      <ul>
        {lines.map(({ product, quantity }) => (
          <li key={product.id}>
            <span>{product.name}</span>
            <input
              type="number"
              aria-label={`Quantity of ${product.name}`}
              min={1}
              max={product.stock}
              value={quantity}
              onChange={(event) => changeQuantity(product.id, Number(event.target.value))}
            />
            <span>{formatMoney(product.priceCents * quantity)}</span>
            <button type="button" onClick={() => remove(product.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <label>
        Discount code
        <input value={code} onChange={(event) => setCode(event.target.value)} />
      </label>
      <button type="button" onClick={applyCode}>
        Apply
      </button>
      <dl>
        <dt>Subtotal</dt>
        <dd data-testid="subtotal">{formatMoney(subtotalCents)}</dd>
        <dt>Discount</dt>
        <dd data-testid="discount">{formatMoney(quote?.discountCents ?? 0)}</dd>
        <dt>Total</dt>
        <dd data-testid="total">{formatMoney(quote?.totalCents ?? subtotalCents)}</dd>
      </dl>
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={checkout}>
        Place order
      </button>
    </section>
  );
}
