import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Carrito from './Carrito';
import { useCart } from '../context/CartContext';

vi.mock('../context/CartContext', () => ({
  useCart: vi.fn()
}));

describe('Página Carrito', () => {
  const mockCambiarCantidad = vi.fn();
  const mockQuitar = vi.fn();
  const mockVaciar = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra el estado vacío y el enlace a discos cuando no hay ítems', () => {
    useCart.mockReturnValue({
      items: [],
      cambiarCantidad: mockCambiarCantidad,
      quitar: mockQuitar,
      vaciar: mockVaciar,
      total: 0
    });

    render(
      <MemoryRouter>
        <Carrito />
      </MemoryRouter>
    );

    expect(screen.getByText(/Tu carrito está vacío/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver discos/i })).toHaveAttribute('href', '/');
  });

  it('renderiza los discos, sus subtotales y el total', () => {
    useCart.mockReturnValue({
      items: [
        { id: 1, titulo: 'Hybrid Theory', artista: 'Linkin Park', precio: 12990, cantidad: 2, imagen: 'ht.jpg' },
        { id: 2, titulo: 'Nightmare', artista: 'Avenged Sevenfold', precio: 29990, cantidad: 1, imagen: '' }
      ],
      cambiarCantidad: mockCambiarCantidad,
      quitar: mockQuitar,
      vaciar: mockVaciar,
      total: 55970
    });

    render(
      <MemoryRouter>
        <Carrito />
      </MemoryRouter>
    );

    expect(screen.getByText('Hybrid Theory')).toBeInTheDocument();
    expect(screen.getByText('Linkin Park')).toBeInTheDocument();
    expect(screen.getByText('Nightmare')).toBeInTheDocument();
    expect(screen.getByText('$25.980')).toBeInTheDocument();
    expect(screen.getByText(/Total: \$55\.970/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ir a pagar/i })).toHaveAttribute('href', '/checkout');
  });

  it('llama a las funciones del carrito al cambiar cantidad, quitar o vaciar', () => {
    useCart.mockReturnValue({
      items: [
        { id: 10, titulo: 'Meteora', artista: 'Linkin Park', precio: 29990, cantidad: 1, imagen: 'm.jpg' }
      ],
      cambiarCantidad: mockCambiarCantidad,
      quitar: mockQuitar,
      vaciar: mockVaciar,
      total: 29990
    });

    render(
      <MemoryRouter>
        <Carrito />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: '+' }));
    expect(mockCambiarCantidad).toHaveBeenCalledWith(10, 2);

    fireEvent.click(screen.getByRole('button', { name: '−' }));
    expect(mockCambiarCantidad).toHaveBeenCalledWith(10, 0);

    fireEvent.click(screen.getByRole('button', { name: /Quitar/i }));
    expect(mockQuitar).toHaveBeenCalledWith(10);

    fireEvent.click(screen.getByRole('button', { name: /Vaciar carrito/i }));
    expect(mockVaciar).toHaveBeenCalledTimes(1);
  });
});