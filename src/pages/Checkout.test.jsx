import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Checkout from './Checkout';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useProductos } from '../context/ProductosContext';
import { obtenerTransaccion } from '../services/webpay';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});
vi.mock('../context/CartContext', () => ({ useCart: vi.fn() }));
vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../context/ProductosContext', () => ({ useProductos: vi.fn() }));

const renderCheckout = () =>
  render(
    <MemoryRouter>
      <Checkout />
    </MemoryRouter>
  );

describe('Página Checkout', () => {
  const mockVaciar = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useAuth.mockReturnValue({ usuario: null });
    useProductos.mockReturnValue({
      productos: [
        { id: 1, stock: 10 },
        { id: 2, stock: 10 },
      ],
    });
  });

  it('muestra mensaje cuando no hay productos para pagar', () => {
    useCart.mockReturnValue({ items: [], total: 0, vaciar: mockVaciar });
    renderCheckout();

    expect(screen.getByText(/No hay productos para pagar/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver discos/i })).toHaveAttribute('href', '/');
  });

  it('renderiza los datos de envío, el resumen y el total', () => {
    useCart.mockReturnValue({
      items: [
        { id: 1, titulo: 'Hybrid Theory', precio: 12990, cantidad: 1 },
        { id: 2, titulo: 'Meteora', precio: 29990, cantidad: 1 },
      ],
      total: 42980,
    });
    renderCheckout();

    expect(screen.getByText(/Nombre completo/i)).toBeInTheDocument();
    expect(screen.getByText(/Correo/i)).toBeInTheDocument();
    expect(screen.getByText(/Región/i)).toBeInTheDocument();
    expect(screen.getByText(/Comuna/i)).toBeInTheDocument();
    expect(screen.getByText(/Dirección/i)).toBeInTheDocument();
    expect(screen.getByText(/1 × Hybrid Theory/i)).toBeInTheDocument();
    expect(screen.getByText(/1 × Meteora/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pagar \$42\.980/i })).toBeInTheDocument();
  });

  it('precarga los datos de la cuenta del usuario', () => {
    useAuth.mockReturnValue({
      usuario: { nombre: 'Ana', apellidos: 'Pérez', correo: 'ana@gmail.com', region: 'RM', comuna: 'Santiago', direccion: 'Calle 1' },
    });
    useCart.mockReturnValue({ items: [{ id: 1, titulo: 'Hybrid Theory', precio: 12990, cantidad: 1 }], total: 12990 });
    const { container } = renderCheckout();

    const inputs = container.querySelectorAll('form input');
    expect(inputs[0]).toHaveValue('Ana Pérez');
    expect(inputs[1]).toHaveValue('ana@gmail.com');
    expect(inputs[4]).toHaveValue('Calle 1');
  });

  it('crea la transacción y redirige a la pasarela sin vaciar el carrito', () => {
    useCart.mockReturnValue({
      items: [{ id: 1, titulo: 'Hybrid Theory', precio: 12990, cantidad: 1 }],
      total: 12990,
      vaciar: mockVaciar,
    });
    const { container } = renderCheckout();

    const inputs = container.querySelectorAll('form input');
    fireEvent.change(inputs[0], { target: { value: 'Ana Pérez' } });
    fireEvent.change(inputs[1], { target: { value: 'ana@gmail.com' } });
    fireEvent.change(inputs[2], { target: { value: 'Metropolitana' } });
    fireEvent.change(inputs[3], { target: { value: 'Santiago' } });
    fireEvent.change(inputs[4], { target: { value: 'Av. Siempre Viva 123' } });
    fireEvent.click(screen.getByRole('button', { name: /Pagar \$12\.990/i }));

    expect(mockVaciar).not.toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith(expect.stringMatching(/^\/webpay\/[a-z0-9]+$/));

    const token = mockNavigate.mock.calls[0][0].split('/').pop();
    expect(obtenerTransaccion(token)).toMatchObject({
      total: 12990,
      envio: {
        nombre: 'Ana Pérez',
        correo: 'ana@gmail.com',
        region: 'Metropolitana',
        comuna: 'Santiago',
        direccion: 'Av. Siempre Viva 123',
      },
    });
  });

  it('bloquea el pago si algún producto no tiene stock suficiente', () => {
    useProductos.mockReturnValue({ productos: [{ id: 1, stock: 0 }] });
    useCart.mockReturnValue({ items: [{ id: 1, titulo: 'Hybrid Theory', precio: 12990, cantidad: 1 }], total: 12990 });
    renderCheckout();

    expect(screen.getByText(/Sin stock suficiente: Hybrid Theory/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pagar \$12\.990/i })).toBeDisabled();
  });
});
