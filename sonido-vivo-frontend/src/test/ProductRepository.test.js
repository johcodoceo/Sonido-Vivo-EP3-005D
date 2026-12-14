import { describe, expect, it } from 'vitest';
import { filterProducts, formatCLP, isProduct, validateProduct } from '../services/productRepository.js';

const validForm = {
  name: '  Guitarra Prueba EFT  ',
  brand: ' Yamaha ',
  model: ' PAC112V ',
  categorySlug: 'guitarras-electricas',
  description: '  Producto de prueba para Sonido Vivo EFT.  ',
  price: '199990',
  stock: '10',
};

const catalog = [
  { id: 'SV-1', name: 'Guitarra Electrica', brand: 'Yamaha', model: 'PAC', categorySlug: 'guitarras-electricas', description: 'Guitarra de práctica', price: 200000, stock: 4 },
  { id: 'SV-2', name: 'Bajo Electrico', brand: 'Ibanez', model: 'SR', categorySlug: 'bajos-electricos', description: 'Bajo de práctica', price: 250000, stock: 0 },
  { id: 'SV-3', name: 'Otra Guitarra', brand: 'Fender', model: 'Strat', categorySlug: 'guitarras-electricas', description: 'Guitarra eléctrica', price: 350000, stock: 2 },
];

describe('Validaciones del formulario de productos', () => {
  it('acepta valores válidos, elimina espacios y convierte precio y stock a números', () => {
    const result = validateProduct(validForm);
    expect(result.errors).toEqual({});
    expect(result.data).toEqual({
      name: 'Guitarra Prueba EFT', brand: 'Yamaha', model: 'PAC112V',
      categorySlug: 'guitarras-electricas', description: 'Producto de prueba para Sonido Vivo EFT.',
      price: 199990, stock: 10,
    });
  });

  it.each([
    [{ name: 'AB' }, 'name'],
    [{ brand: 'A' }, 'brand'],
    [{ model: '' }, 'model'],
    [{ categorySlug: 'categoria-falsa' }, 'categorySlug'],
    [{ description: 'Corta' }, 'description'],
    [{ price: '' }, 'price'],
    [{ price: '0' }, 'price'],
    [{ price: '-100' }, 'price'],
    [{ price: '100.50' }, 'price'],
    [{ stock: '' }, 'stock'],
    [{ stock: '-1' }, 'stock'],
    [{ stock: '2.5' }, 'stock'],
  ])('rechaza datos incorrectos (%o) con error en %s', (changes, field) => {
    const result = validateProduct({ ...validForm, ...changes });
    expect(result.errors[field]).toBeTruthy();
  });

  it('rechaza nombres duplicados sin distinguir mayúsculas/minúsculas', () => {
    const result = validateProduct({ ...validForm, name: 'guitarra electrica' }, catalog);
    expect(result.errors.name).toMatch(/existe/i);
  });

  it('permite conservar el mismo nombre al editar su propio producto', () => {
    const result = validateProduct({ ...validForm, name: 'Guitarra Electrica' }, catalog, 'SV-1');
    expect(result.errors).toEqual({});
  });

  it('no permite el nombre de otro producto al editar', () => {
    const result = validateProduct({ ...validForm, name: 'Bajo Electrico' }, catalog, 'SV-1');
    expect(result.errors.name).toMatch(/existe/i);
  });
});

describe('Funciones de catálogo', () => {
  it('identifica un producto con estructura válida', () => {
    expect(isProduct(catalog[0])).toBe(true);
  });

  it('rechaza productos con precio o stock inválidos', () => {
    expect(isProduct({ ...catalog[0], price: -10 })).toBe(false);
    expect(isProduct({ ...catalog[0], stock: -1 })).toBe(false);
    expect(isProduct({ ...catalog[0], categorySlug: 'desconocida' })).toBe(false);
  });

  it('filtra por búsqueda y categoría', () => {
    const result = filterProducts(catalog, { query: 'guitarra', categorySlug: 'guitarras-electricas' });
    expect(result.map((item) => item.id)).toEqual(['SV-1', 'SV-3']);
  });

  it('oculta productos sin stock si se solicita disponibilidad', () => {
    const result = filterProducts(catalog, { availableOnly: true });
    expect(result.map((item) => item.id)).not.toContain('SV-2');
    expect(result).toHaveLength(2);
  });

  it('ordena por precio de menor a mayor', () => {
    const result = filterProducts(catalog, { sort: 'price-asc' });
    expect(result.map((item) => item.id)).toEqual(['SV-1', 'SV-2', 'SV-3']);
  });

  it('formatea montos en pesos chilenos', () => {
    expect(formatCLP(199990)).toContain('199.990');
  });
});
