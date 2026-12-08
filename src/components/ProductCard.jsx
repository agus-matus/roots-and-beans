import { Button, Card } from 'react-bootstrap';
import { formatPrice } from '../lib/format.js';

export default function ProductCard({ product, onAdd }){
  return (
    <Card as="article" className="product-card h-100">
      <Card.Img variant="top" src={product.image} alt={product.name} />
      <Card.Body className="d-flex flex-column">
        <Card.Title as="h3" className="h6 mb-2">{product.name}</Card.Title>
        <Card.Text className="mb-3">{formatPrice(product.price)}</Card.Text>
        <Button variant="coffee" className="mt-auto" type="button" onClick={() => onAdd(product.id)}>
          Agregar al carrito
        </Button>
      </Card.Body>
    </Card>
  );
}
