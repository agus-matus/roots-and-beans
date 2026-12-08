import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import api from '../src/api.js';
import App from '../src/App.jsx';
import Cart from '../src/components/Cart.jsx';
import ContactForm from '../src/components/ContactForm.jsx';
import ProductCard from '../src/components/ProductCard.jsx';
import { addItem, readCart, removeItem } from '../src/lib/cart.js';
import { validateContact } from '../src/lib/validation.js';

jest.mock('../src/api.js', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
  getErrorMessage: () => 'No se pudo completar la operación.'
}));

const product = { id: 1, name: 'Té Chai', price: 8000, image: '/img/te_chai.jpg' };
const products = [product];
let container;
let root;

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

async function render(component){
  await act(async () => root.render(<MemoryRouter>{component}</MemoryRouter>));
}

async function click(element){
  await act(async () => element.click());
}

function fillField(id, value){
  const element = container.querySelector(`#${id}`);
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set;
  act(() => {
    setter.call(element, value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

beforeEach(() => {
  jest.resetAllMocks();
  api.get.mockResolvedValue({ data: products });
  jest.spyOn(window, 'open').mockImplementation(() => null);
  localStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  localStorage.clear();
  jest.restoreAllMocks();
});

describe('Roots & Beans', () => {
  it('abre el inicio con un carrito inválido', async () => {
    localStorage.setItem('carrito', 'datos-incorrectos');
    await render(<App />);
    expect(container.querySelector('h1').textContent).toContain('Roots & Beans');
    expect(container.querySelector('video')).not.toBeNull();
    await click(Array.from(container.querySelectorAll('nav a')).find(link => link.textContent === 'Contacto'));
    expect(container.querySelector('form')).not.toBeNull();
  });

  it('muestra los productos recibidos de la API', async () => {
    await render(<App />);
    await click(Array.from(container.querySelectorAll('nav a')).find(link => link.textContent === 'Productos'));
    expect(api.get).toHaveBeenCalledWith('/products');
    expect(container.querySelectorAll('.product-card').length).toBe(1);
  });

  it('añade un producto y actualiza el total', async () => {
    await render(<App />);
    await click(Array.from(container.querySelectorAll('nav a')).find(link => link.textContent === 'Productos'));
    await click(container.querySelector('.product-card button'));
    expect(container.querySelector('nav a[href="/carrito"]').getAttribute('aria-label')).toBe('Carrito: 1');
    await click(container.querySelector('nav a[href="/carrito"]'));
    expect(container.textContent).toContain('Total: $8.000');
    expect(JSON.parse(localStorage.getItem('carrito'))).toEqual([{ id: 1, quantity: 1 }]);
  });

  it('quita un producto del carrito', async () => {
    await render(<App />);
    await click(Array.from(container.querySelectorAll('nav a')).find(link => link.textContent === 'Productos'));
    await click(container.querySelector('.product-card button'));
    await click(container.querySelector('nav a[href="/carrito"]'));
    await click(container.querySelector('[aria-label="Quitar una unidad de Té Chai"]'));
    expect(container.textContent).toContain('Tu carrito está vacío.');
  });

  it('muestra el producto y ejecuta onAdd', async () => {
    const onAdd = jest.fn();
    await render(<ProductCard product={product} onAdd={onAdd} />);
    expect(container.textContent).toContain('Té Chai');
    expect(container.textContent).toContain('$8.000');
    await click(container.querySelector('button'));
    expect(onAdd).toHaveBeenCalledWith(1);
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('muestra el carrito y ejecuta onRemove', async () => {
    const onRemove = jest.fn();
    await render(<Cart cart={[{ id: 1, quantity: 2 }]} products={products} onRemove={onRemove} />);
    expect(container.textContent).toContain('2 unidades');
    expect(container.textContent).toContain('Total: $16.000');
    await click(container.querySelector('button'));
    expect(onRemove).toHaveBeenCalledWith(1);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('actualiza cantidades y recupera el carrito', () => {
    const once = addItem([], 1, products);
    const twice = addItem(once, 1, products);
    expect(twice).toEqual([{ id: 1, quantity: 2 }]);
    expect(removeItem(twice, 1)).toEqual([{ id: 1, quantity: 1 }]);
    expect(removeItem(once, 1)).toEqual([]);
    expect(addItem([], 999, products)).toEqual([]);
    localStorage.setItem('carrito', JSON.stringify([{ id: 1 }, { id: 1 }, { id: -1 }]));
    expect(readCart()).toEqual([{ id: 1, quantity: 2 }]);
  });

  it('valida los datos del contacto', () => {
    const errors = validateContact({ name: 'A', subject: '', message: 'Hola' });
    expect(Object.keys(errors).length).toBe(3);
    expect(errors.subject).toContain('Ingresa un asunto');
    expect(validateContact({ name: 'Juan Pérez', subject: 'Consulta sobre los productos', message: 'Mensaje de prueba para el formulario.' })).toEqual({});
  });

  it('muestra los errores del formulario', async () => {
    await render(<ContactForm />);
    await click(container.querySelector('button[type="submit"]'));
    expect(container.querySelectorAll('.error').length).toBe(3);
    expect(container.querySelector('[role="status"]')).toBeNull();
  });

  it('prepara el correo con los datos del formulario', async () => {
    await render(<ContactForm />);
    fillField('name', 'Juan Pérez');
    fillField('subject', 'Consulta sobre los productos');
    fillField('message', 'Mensaje de prueba para el formulario.');
    await click(container.querySelector('button[type="submit"]'));
    const [address, target] = window.open.mock.calls[0];
    expect(address).toContain('mailto:ma.toledod@duocuc.cl?');
    expect(new URL(address).searchParams.get('subject')).toBe('Consulta sobre los productos');
    expect(decodeURIComponent(address)).toContain('Mensaje de prueba para el formulario.');
    expect(target).toBe('_self');
  });
});
