import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Checkout from './Checkout';
import { useCart } from '../context/CartContext';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../context/CartContext', () => ({
  useCart: vi.fn(),
}));

describe('Página Checkout', () => {
  const mockVaciar = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra mensaje cuando no hay productos para pagar', () => {
    useCart.mockReturnValue({
      items: [],
      total: 0,
      vaciar: mockVaciar,
    });

    render(
      <MemoryRouter>
        <Checkout />
      </MemoryRouter>
    );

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
      vaciar: mockVaciar,
    });

    render(
      <MemoryRouter>
        <Checkout />
      </MemoryRouter>
    );

    expect(screen.getByText(/Nombre completo/i)).toBeInTheDocument();
    expect(screen.getByText(/Correo/i)).toBeInTheDocument();
    expect(screen.getByText(/Región/i)).toBeInTheDocument();
    expect(screen.getByText(/Comuna/i)).toBeInTheDocument();
    expect(screen.getByText(/Dirección/i)).toBeInTheDocument();

    expect(screen.getByText(/1 × Hybrid Theory/i)).toBeInTheDocument();
    expect(screen.getByText(/1 × Meteora/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pagar \$42\.980/i })).toBeInTheDocument();
  });

  it('vacía el carrito y navega a /pago-exitoso al enviar el formulario', () => {
    useCart.mockReturnValue({
      items: [{ id: 1, titulo: 'Hybrid Theory', precio: 12990, cantidad: 1 }],
      total: 12990,
      vaciar: mockVaciar,
    });

    const { container } = render(
      <MemoryRouter>
        <Checkout />
      </MemoryRouter>
    );

    const inputs = container.querySelectorAll('form input');
    fireEvent.change(inputs[0], { target: { value: 'Ana Pérez' } });
    fireEvent.change(inputs[1], { target: { value: 'ana@gmail.com' } });
    fireEvent.change(inputs[2], { target: { value: 'Metropolitana' } });
    fireEvent.change(inputs[3], { target: { value: 'Santiago' } });
    fireEvent.change(inputs[4], { target: { value: 'Av. Siempre Viva 123' } });

    fireEvent.click(screen.getByRole('button', { name: /Pagar \$12\.990/i }));

    expect(mockVaciar).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith(
      '/pago-exitoso',
      expect.objectContaining({
        state: expect.objectContaining({
          total: 12990,
          envio: {
            nombre: 'Ana Pérez',
            correo: 'ana@gmail.com',
            region: 'Metropolitana',
            comuna: 'Santiago',
            direccion: 'Av. Siempre Viva 123',
          },
        }),
      })
    );
  });
});