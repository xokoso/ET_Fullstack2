import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import Admin from './Admin';
import { ProductosProvider } from '../context/ProductosContext';

vi.mock('../services/api', async () => {
  const actual = await vi.importActual('../services/api');
  return {
    ...actual,
    orderApi: {
      get: vi.fn(() =>
        Promise.resolve({
          data: [
            {
              numero: 1001,
              cliente: 'Ana Pérez',
              fecha: '2026-12-01',
              total: 12990,
              estado: 'PAGADA',
              items: [{ titulo: 'Hybrid Theory', cantidad: 1, precio: 12990 }],
            },
          ],
        })
      ),
      post: vi.fn(() => Promise.resolve({ data: {} })),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
  };
});

const boletasMock = [
  {
    numero: 1001,
    cliente: 'Ana Pérez',
    fecha: '2026-12-01',
    total: 12990,
    items: [{ titulo: 'Hybrid Theory', cantidad: 1, precio: 12990 }],
  },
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
    vi.restoreAllMocks();
    global.fetch = vi.fn((url) => {
      if (String(url).includes('/boletas')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(boletasMock),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    });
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

  it('cambia a la pestaña de boletas y abre el detalle de una boleta', async () => {
    renderAdmin();

    fireEvent.click(screen.getByRole('tab', { name: /Boletas/i }));
    expect(await screen.findByText('#1001')).toBeInTheDocument();

    const botonesDetalle = screen.getAllByRole('button', { name: /Ver detalle/i });
    fireEvent.click(botonesDetalle[0]);

    expect(screen.getByText(/Boleta #1001/i)).toBeInTheDocument();
    expect(screen.getByText(/Ana Pérez · 2026-12-01/i)).toBeInTheDocument();
  });
});