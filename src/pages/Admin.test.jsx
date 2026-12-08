import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Admin from './Admin';

vi.mock('./Home', () => ({
  DISCOS: [
    { id: 1, titulo: 'Hybrid Theory', artista: 'Linkin Park', formato: 'LP', precio: 12990 },
    { id: 2, titulo: 'Nightmare', artista: 'Avenged Sevenfold', formato: 'LP', precio: 29990 }
  ]
}));

describe('Página Admin', () => {
  it('renderiza el panel y la tabla de productos', () => {
    render(<Admin />);
    expect(screen.getByText(/Panel de administración/i)).toBeInTheDocument();
    expect(screen.getByText('Hybrid Theory')).toBeInTheDocument();
    expect(screen.getByText('Nightmare')).toBeInTheDocument();
  });

  it('permite editar el nombre y precio de un producto desde el modal', () => {
    render(<Admin />);

    const botonesEditar = screen.getAllByRole('button', { name: /Editar/i });
    fireEvent.click(botonesEditar[0]);

    const inputNombre = screen.getByDisplayValue('Hybrid Theory');
    fireEvent.change(inputNombre, { target: { name: 'titulo', value: 'Hybrid Theory (Remaster)' } });

    fireEvent.click(screen.getByRole('button', { name: /Guardar/i }));

    expect(screen.getByText('Hybrid Theory (Remaster)')).toBeInTheDocument();
  });

  it('cambia a la pestaña de boletas y abre el detalle de una boleta', () => {
    render(<Admin />);

    fireEvent.click(screen.getByRole('tab', { name: /Boletas/i }));
    expect(screen.getByText('#1001')).toBeInTheDocument();

    const botonesDetalle = screen.getAllByRole('button', { name: /Ver detalle/i });
    fireEvent.click(botonesDetalle[0]);

    expect(screen.getByText(/Boleta #1001/i)).toBeInTheDocument();
    expect(screen.getByText(/Ana Pérez · 2026-12-01/i)).toBeInTheDocument();
  });
});