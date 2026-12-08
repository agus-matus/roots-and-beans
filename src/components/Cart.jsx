import { Button } from 'react-bootstrap';
import { cartTotal } from '../lib/cart.js';
import { formatPrice } from '../lib/format.js';

export default function Cart({ cart, products, onRemove }){
  if (cart.length === 0){
    return <p className="text-muted mb-0">Tu carrito está vacío.</p>;
  }

  return (
    <div className="border-top">
      {cart.map(item => {
        const product = products.find(product => product.id === item.id);
        if (!product){
          return null;
        }

        return (
          <div className="border-bottom py-3 d-flex align-items-start justify-content-between gap-3" key={item.id}>
            <div className="cart-product flex-grow-1">
              <div className="fw-medium text-break">{product.name}</div>
              <div className="text-muted small mt-1">{item.quantity} {item.quantity === 1 ? 'unidad' : 'unidades'}</div>
            </div>
            <div className="text-end flex-shrink-0">
              <div className="cart-amount fw-medium mb-1">{formatPrice(product.price * item.quantity)}</div>
              <Button variant="outline-secondary" size="sm" type="button" onClick={() => onRemove(item.id)} aria-label={`Quitar una unidad de ${product.name}`}>
                Quitar
              </Button>
            </div>
          </div>
        );
      })}
      <p className="fw-medium text-end mt-3">Total: <span className="cart-amount">{formatPrice(cartTotal(cart, products))}</span></p>
    </div>
  );
}
