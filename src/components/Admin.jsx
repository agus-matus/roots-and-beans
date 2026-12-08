import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Form, Spinner, Table } from 'react-bootstrap';
import api, { getErrorMessage } from '../api.js';
import { formatPrice } from '../lib/format.js';
import { validateProduct } from '../lib/validation.js';

const emptyForm = { name: '', price: '' };

export default function Admin({ products, onSave, onDelete }){
  const [authenticated, setAuthenticated] = useState(null);
  const [password, setPassword] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const imageInput = useRef(null);

  useEffect(() => {
    checkSession();
  }, []);

  function handleError(error){
    if (error.response?.status === 401){
      setAuthenticated(false);
    }
    setError(getErrorMessage(error));
  }

  async function checkSession(){
    try{
      await api.get('/session');
      setAuthenticated(true);
    } catch (error){
      setAuthenticated(false);
      if (error.response?.status !== 401){
        setError(getErrorMessage(error));
      }
    }
  }

  async function login(event){
    event.preventDefault();
    if (!password){
      setError('Ingresa la contraseña.');
      return;
    }
    setBusy(true);
    setError('');
    try{
      await api.post('/login', new URLSearchParams({ username: 'admin', password }));
      setPassword('');
      await checkSession();
    } catch (error){
      setError(error.response?.status === 401 ? 'Contraseña incorrecta.' : getErrorMessage(error));
    } finally{
      setBusy(false);
    }
  }

  async function logout(){
    setBusy(true);
    try{
      await api.post('/logout');
      setAuthenticated(false);
      setForm(emptyForm);
      setError('');
      setNotice('');
    } catch (error){
      handleError(error);
    } finally{
      setBusy(false);
    }
  }

  function editProduct(product = emptyForm){
    setForm(product);
    setErrors({});
    setNotice('');
    imageInput.current.value = '';
  }

  async function saveProduct(event){
    event.preventDefault();
    const image = imageInput.current.files[0];
    const nextErrors = validateProduct(form);
    if (!form.id && !image){
      nextErrors.image = 'Selecciona una imagen.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length){
      return;
    }
    const data = new FormData();
    data.append('product', new Blob([JSON.stringify({ name: form.name.trim(), price: Number(form.price) })], { type: 'application/json' }));
    if (image){
      data.append('image', image);
    }
    setBusy(true);
    setError('');
    try{
      const response = form.id ? await api.put(`/products/${form.id}`, data) : await api.post('/products', data);
      onSave(response.data);
      editProduct();
      setNotice('Producto guardado.');
    } catch (error){
      handleError(error);
    } finally{
      setBusy(false);
    }
  }

  async function deleteProduct(product){
    if (!window.confirm(`¿Eliminar ${product.name}?`)){
      return;
    }
    setBusy(true);
    setError('');
    try{
      await api.delete(`/products/${product.id}`);
      onDelete(product.id);
      if (form.id === product.id){
        editProduct();
      }
      setNotice('Producto eliminado.');
    } catch (error){
      handleError(error);
    } finally{
      setBusy(false);
    }
  }

  if (authenticated === null){
    return <Spinner animation="border" role="status"><span className="visually-hidden">Cargando</span></Spinner>;
  }

  if (!authenticated){
    return (
      <section>
        <h1 className="mb-4">Iniciar sesión</h1>
        <Form className="contact-form bg-white border rounded-2 p-4" noValidate onSubmit={login}>
          <Form.Label htmlFor="password">Contraseña del administrador</Form.Label>
          <Form.Control className="mb-3" id="password" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} />
          <Button variant="coffee" type="submit" disabled={busy}>Entrar</Button>
          {error && <p className="error mt-3 mb-0" role="alert">{error}</p>}
        </Form>
      </section>
    );
  }

  return (
    <section>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h1 className="mb-0">Administrador</h1>
        <Button variant="outline-secondary" disabled={busy} onClick={logout}>Cerrar sesión</Button>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {notice && <Alert variant="success">{notice}</Alert>}
      <h2 className="h4 mb-3">{form.id ? 'Editar producto' : 'Nuevo producto'}</h2>
      <Form className="contact-form bg-white border rounded-2 p-4 mb-4" noValidate onSubmit={saveProduct}>
        <div className="mb-3">
          <Form.Label htmlFor="product-name">Nombre</Form.Label>
          <Form.Control id="product-name" value={form.name} maxLength={100} onChange={event => setForm({ ...form, name: event.target.value })} aria-invalid={Boolean(errors.name)} />
          {errors.name && <p className="error mt-1">{errors.name}</p>}
        </div>
        <div className="mb-3">
          <Form.Label htmlFor="product-price">Precio</Form.Label>
          <Form.Control id="product-price" type="number" min={1} step={1} value={form.price} onChange={event => setForm({ ...form, price: event.target.value })} aria-invalid={Boolean(errors.price)} />
          {errors.price && <p className="error mt-1">{errors.price}</p>}
        </div>
        <div className="mb-3">
          <Form.Label htmlFor="product-image">Imagen</Form.Label>
          {form.image && <img className="d-block rounded mb-2" src={form.image} alt={form.name} width={120} />}
          <Form.Control ref={imageInput} id="product-image" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" aria-invalid={Boolean(errors.image)} />
          {errors.image && <p className="error mt-1">{errors.image}</p>}
        </div>
        <Button variant="coffee" type="submit" disabled={busy}>Guardar producto</Button>
        {form.id && <Button variant="outline-secondary" className="ms-2" disabled={busy} onClick={() => editProduct()}>Cancelar</Button>}
      </Form>
      <Table responsive className="align-middle">
        <thead><tr><th>Producto</th><th>Precio</th><th>Acciones</th></tr></thead>
        <tbody>
          {products.map(product => (
            <tr key={product.id}>
              <td>{product.name}</td><td className="text-nowrap">{formatPrice(product.price)}</td>
              <td><div className="d-flex gap-2"><Button variant="outline-secondary" size="sm" disabled={busy} onClick={() => editProduct(product)}>Editar</Button><Button variant="outline-danger" size="sm" disabled={busy} onClick={() => deleteProduct(product)}>Eliminar</Button></div></td>
            </tr>
          ))}
        </tbody>
      </Table>
      {products.length === 0 && <p>No hay productos registrados.</p>}
    </section>
  );
}
