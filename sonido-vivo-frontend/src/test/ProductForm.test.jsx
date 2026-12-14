import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ProductForm from '../components/ProductForm.jsx';

const validProduct = {
  id: 'SV-TEST', name: 'Guitarra Prueba EFT', brand: 'Yamaha', model: 'PAC112V',
  categorySlug: 'guitarras-electricas', description: 'Producto de prueba para la EFT.',
  price: 199990, stock: 10,
};

function fillForm({ name = validProduct.name, price = '199990', stock = '10' } = {}) {
  fireEvent.change(screen.getByLabelText('Nombre del producto *'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Marca *'), { target: { value: 'Yamaha' } });
  fireEvent.change(screen.getByLabelText('Modelo *'), { target: { value: 'PAC112V' } });
  fireEvent.change(screen.getByLabelText('Categoría *'), { target: { value: 'guitarras-electricas' } });
  fireEvent.change(screen.getByLabelText('Descripción *'), { target: { value: 'Producto de prueba para la EFT.' } });
  fireEvent.change(screen.getByLabelText('Precio en CLP *'), { target: { value: price } });
  fireEvent.change(screen.getByLabelText('Existencias *'), { target: { value: stock } });
}

describe('Formulario ProductForm', () => {
  it('no envía productos vacíos y muestra errores junto a los campos', () => {
    const onSave = vi.fn();
    render(<ProductForm products={[]} onSave={onSave} onCancel={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('El nombre debe tener entre 3 y 110 caracteres.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa un precio entero mayor que cero.')).toBeInTheDocument();
  });

  it('valida precio y stock antes de realizar el POST', () => {
    const onSave = vi.fn();
    render(<ProductForm products={[]} onSave={onSave} onCancel={vi.fn()} />);
    fillForm({ price: '0', stock: '-1' });
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Ingresa un precio entero mayor que cero.')).toBeInTheDocument();
    expect(screen.getByText('El stock debe ser un número entero desde cero.')).toBeInTheDocument();
  });

  it('envía datos válidos normalizados al guardar', async () => {
    const onSave = vi.fn().mockResolvedValue({});
    render(<ProductForm products={[]} onSave={onSave} onCancel={vi.fn()} />);
    fillForm();
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      name: validProduct.name, price: 199990, stock: 10,
      categorySlug: 'guitarras-electricas',
    })));
  });

  it('impide crear productos con nombre duplicado', () => {
    const onSave = vi.fn();
    render(<ProductForm products={[validProduct]} onSave={onSave} onCancel={vi.fn()} />);
    fillForm({ name: 'guitarra prueba eft' });
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Ya existe un producto con ese nombre.')).toBeInTheDocument();
  });

  it('muestra el error devuelto por el backend sin declarar éxito', async () => {
    const onSave = vi.fn().mockResolvedValue({ general: 'Servidor fuera de servicio' });
    render(<ProductForm products={[]} onSave={onSave} onCancel={vi.fn()} />);
    fillForm();
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect(await screen.findByText('Servidor fuera de servicio')).toBeInTheDocument();
  });

  it('permite editar los datos del producto existente', async () => {
    const onSave = vi.fn().mockResolvedValue({});
    render(<ProductForm product={validProduct} products={[validProduct]} onSave={onSave} onCancel={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Precio en CLP *'), { target: { value: '249990' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      name: validProduct.name, price: 249990, stock: 10,
    })));
  });
});
