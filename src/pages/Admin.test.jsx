import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import Admin from './Admin';
import { ProductosProvider } from '../context/ProductosContext';

const productosMock = [
  { id: 1, titulo: 'Hybrid Theory', artista: 'Linkin Park', formato: 'LP', precio: 12990, stock: 10 },
  { id: 2, titulo: 'Nightmare', artista: 'Avenged Sevenfold', formato: 'LP', precio: 29990, stock: 5 },
];

const renderAdmin = () =>
  render(
    <ProductosProvider>
      <Admin />
    </ProductosProvider>
  );

describe('Página Admin', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('productos', JSON.stringify(productosMock));
  });

  it('renderiza el panel y la tabla de productos', () => {
    renderAdmin();
    expect(screen.getByText(/Panel de administración/i)).toBeInTheDocument();
    expect(screen.getByText('Hybrid Theory')).toBeInTheDocument();
    expect(screen.getByText('Nightmare')).toBeInTheDocument();
  });

  it('permite editar el nombre y precio de un producto desde el modal', () => {
    renderAdmin();

    const botonesEditar = screen.getAllByRole('button', { name: /Editar/i });
    fireEvent.click(botonesEditar[0]);

    const inputNombre = screen.getByDisplayValue('Hybrid Theory');
    fireEvent.change(inputNombre, { target: { name: 'titulo', value: 'Hybrid Theory (Remaster)' } });

    fireEvent.click(screen.getByRole('button', { name: /Guardar/i }));

    expect(screen.getByText('Hybrid Theory (Remaster)')).toBeInTheDocument();
  });

  it('cambia a la pestaña de boletas y abre el detalle de una boleta', () => {
    renderAdmin();

    fireEvent.click(screen.getByRole('tab', { name: /Boletas/i }));
    expect(screen.getByText('#1001')).toBeInTheDocument();

    const botonesDetalle = screen.getAllByRole('button', { name: /Ver detalle/i });
    fireEvent.click(botonesDetalle[0]);

    expect(screen.getByText(/Boleta #1001/i)).toBeInTheDocument();
    expect(screen.getByText(/Ana Pérez · 2026-12-01/i)).toBeInTheDocument();
  });
});