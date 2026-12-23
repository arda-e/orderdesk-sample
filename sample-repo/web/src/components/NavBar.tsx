import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useCart } from '../cart/CartContext';

export function NavBar() {
  const { session, logout } = useAuth();
  const { itemCount } = useCart();

  return (
    <nav>
      <Link to="/products">Products</Link>
      {session ? (
        <>
          <Link to="/cart">Cart ({itemCount})</Link>
          <Link to="/orders">My orders</Link>
          {session.user.role === 'admin' && <Link to="/admin/orders">Admin orders</Link>}
          <span>{session.user.name}</span>
          <button type="button" onClick={() => void logout()}>
            Log out
          </button>
        </>
      ) : (
        <Link to="/login">Log in</Link>
      )}
    </nav>
  );
}
