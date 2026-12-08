import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Container, Row, Spinner } from 'react-bootstrap';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import api, { getErrorMessage } from './api.js';
import Admin from './components/Admin.jsx';
import Cart from './components/Cart.jsx';
import ContactForm from './components/ContactForm.jsx';
import ProductCard from './components/ProductCard.jsx';
import { addItem, readCart, removeItem } from './lib/cart.js';

const pages = [
  { path: '/', label: 'Inicio' },
  { path: '/productos', label: 'Productos' },
  { path: '/contacto', label: 'Contacto' },
  { path: '/carrito', label: 'Carrito' }
];

export default function App(){
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState(readCart);
  const count = cart.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(cart));
  }, [cart]);

  async function loadProducts(){
    setLoading(true);
    try{
      const { data } = await api.get('/products');
      setProducts(data);
      setCart(current => current.filter(item => data.some(product => product.id === item.id)));
      setError('');
    } catch (error){
      setError(getErrorMessage(error));
    } finally{
      setLoading(false);
    }
  }

  function addProduct(id){
    setCart(current => addItem(current, id, products));
  }

  function removeProduct(id){
    setCart(current => removeItem(current, id));
  }

  function saveProduct(product){
    setProducts(current => current.some(item => item.id === product.id) ? current.map(item => item.id === product.id ? product : item) : [...current, product]);
  }

  function deleteProduct(id){
    setProducts(current => current.filter(product => product.id !== id));
    setCart(current => current.filter(item => item.id !== id));
  }

  return (
    <div className="site d-flex flex-column min-vh-100">
      <header className="site-header py-3">
        <Container className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
          <Link className="brand text-white" to="/">
            Roots &amp; Beans
          </Link>
          <nav aria-label="Navegación principal" className="d-flex flex-wrap justify-content-center gap-2">
            {pages.map(item => (
              <NavLink key={item.path} to={item.path} aria-label={item.path === '/carrito' ? `Carrito: ${count}` : undefined} className={({ isActive }) => `nav-button d-inline-flex align-items-center gap-1 ${isActive ? 'selected' : ''}`}>
                {item.path === '/carrito' ? (
                  <>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                      <path d="M3 3h2l3 12h10l3-9H6" />
                      <circle cx="9" cy="20" r="1" />
                      <circle cx="18" cy="20" r="1" />
                    </svg>
                    {count > 0 && <Badge pill bg="light" text="dark" aria-hidden="true">{count}</Badge>}
                  </>
                ) : item.label}
              </NavLink>
            ))}
          </nav>
        </Container>
      </header>

      <Container as="main" className="py-5 flex-grow-1">
        {error && <Alert variant="danger">{error} <Button variant="outline-danger" size="sm" onClick={loadProducts}>Reintentar</Button></Alert>}
        <Routes>
          <Route path="/" element={
            <Row as="section" className="intro align-items-center g-4">
              <Col lg={7}>
                <h1>Bienvenido a Roots &amp; Beans</h1>
                <p>Roots &amp; Beans es una tienda de café de especialidad y té orgánico, con productos seleccionados directamente de nuestros proveedores.</p>
                <Button as={Link} variant="coffee" to="/productos">Ver productos</Button>
              </Col>
              <Col lg={5} className="text-center">
                <video className="intro-video rounded-2" controls playsInline preload="none" poster="/neko-poster.jpg" aria-label="Video de un gato junto a un café">
                  <source src="/video.mp4" type="video/mp4" />
                  Tu navegador no permite reproducir el video.
                </video>
              </Col>
            </Row>
          } />

          <Route path="/productos" element={
            <section>
              <h1 className="mb-4">Productos</h1>
              {loading && <Spinner animation="border" role="status"><span className="visually-hidden">Cargando productos</span></Spinner>}
              {!loading && !error && products.length === 0 && <p>No hay productos disponibles.</p>}
              <Row xs={1} md={2} lg={3} className="g-4">
                {products.map(product => (
                  <Col key={product.id}>
                    <ProductCard product={product} onAdd={addProduct} />
                  </Col>
                ))}
              </Row>
            </section>
          } />

          <Route path="/contacto" element={
            <section>
              <h1 className="mb-4">Contacto</h1>
              <ContactForm />
            </section>
          } />

          <Route path="/carrito" element={
            <section>
              <h1 className="mb-4">Carrito</h1>
              {loading ? <Spinner animation="border" role="status"><span className="visually-hidden">Cargando carrito</span></Spinner> : !error && <Cart cart={cart} products={products} onRemove={removeProduct} />}
            </section>
          } />
          <Route path="/admin" element={<Admin products={products} onSave={saveProduct} onDelete={deleteProduct} />} />
          <Route path="*" element={<section><h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link></section>} />
        </Routes>
      </Container>

      <footer className="site-footer py-3 text-center">2026 Roots &amp; Beans <Link className="ms-3 text-reset" to="/admin">Administrador</Link></footer>
    </div>
  );
}
