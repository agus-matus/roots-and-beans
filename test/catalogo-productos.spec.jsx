import { addItem, removeItem, cartTotal } from '../src/lib/cart.js';

const products = [
  { id: 1, name: 'Te Chai', price: 8000 },
  { id: 2, name: 'Te Verde', price: 8000 },
  { id: 3, name: 'Te Menta', price: 8000 },
  { id: 4, name: 'Cafe Arabe', price: 15000 },
  { id: 5, name: 'Cafe Liberica', price: 15000 },
  { id: 6, name: 'Cafe Robusta', price: 18000 }
];

const formatPriceCLP = (amount) => '$' + amount.toLocaleString('es-CL');

describe('Roots & Beans - Catalogo de cafe y te y carrito', () => {
  test('1. formatea correctamente los precios del catalogo en formato CLP', () => {
    expect(formatPriceCLP(8000)).toBe('$8.000');
    expect(formatPriceCLP(15000)).toBe('$15.000');
  });

  test('2. agrega un producto valido de cafe o te a un carrito vacio', () => {
    expect(addItem([], 4, products)).toEqual([{ id: 4, quantity: 1 }]);
  });

  test('3. incrementa la cantidad al agregar nuevamente el mismo producto', () => {
    const once = addItem([], 1, products);
    expect(addItem(once, 1, products)).toEqual([{ id: 1, quantity: 2 }]);
  });

  test('4. ignora un id de producto inexistente al agregar al carrito', () => {
    const initial = [{ id: 2, quantity: 1 }];
    expect(addItem(initial, 999, products)).toEqual(initial);
  });

  test('5. reduce en 1 la cantidad al quitar una unidad cuando hay mas de una', () => {
    expect(removeItem([{ id: 5, quantity: 3 }], 5)).toEqual([{ id: 5, quantity: 2 }]);
  });

  test('6. elimina el producto del carrito cuando su cantidad llega a 1 al quitar', () => {
    expect(removeItem([{ id: 3, quantity: 1 }], 3)).toEqual([]);
  });

  test('7. ignora quitar un producto que no esta en el carrito', () => {
    const initial = [{ id: 1, quantity: 1 }];
    expect(removeItem(initial, 6)).toEqual(initial);
  });

  test('8. calcula el total acumulado del carrito segun precios del catalogo', () => {
    expect(cartTotal([{ id: 1, quantity: 2 }, { id: 6, quantity: 1 }], products)).toBe(34000);
  });

  test('9. devuelve 0 en el total cuando el carrito esta vacio', () => {
    expect(cartTotal([], products)).toBe(0);
  });

  test('10. permite encadenar agregar y quitar productos manteniendo consistencia', () => {
    const step1 = addItem([], 4, products);
    const step2 = addItem(step1, 1, products);
    const step3 = removeItem(step2, 4);
    expect(step3).toEqual([{ id: 1, quantity: 1 }]);
    expect(cartTotal(step3, products)).toBe(8000);
  });
});
