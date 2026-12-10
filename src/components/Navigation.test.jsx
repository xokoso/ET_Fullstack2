import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Navigation from './Navigation';
import { useCart } from '../context/CartContext';

vi.mock('../context/CartContext', () => ({
  useCart: vi.fn(),
}));

describe('Componente Navigation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza la marca, enlaces de navegación, botones de acceso y carrito vacío por defecto', () => {
    useCart.mockReturnValue({
      cantidadTotal: 0,
      total: 0,
    });

    render(
      <MemoryRouter>
        <Navigation />
      </MemoryRouter>
    );

    const marcaLink = screen.getByRole('link', { name: /DISCORAMA/i });
    expect(marcaLink).toHaveAttribute('href', '/');

    expect(screen.getByRole('link', { name: /Tienda/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /Ofertas/i })).toHaveAttribute('href', '/');

    expect(screen.getByRole('link', { name: /Carrito \(0\) · \$0/i })).toHaveAttribute('href', '/carrito');
    expect(screen.getByRole('link', { name: /Ingresar/i })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: /Registrarse/i })).toHaveAttribute('href', '/registro');
  });

  it('muestra la cantidad total de ítems y el total formateado en el enlace del carrito', () => {
    useCart.mockReturnValue({
      cantidadTotal: 3,
      total: 55970,
    });

    render(
      <MemoryRouter>
        <Navigation />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /Carrito \(3\) · \$55\.970/i })).toHaveAttribute('href', '/carrito');
  });
});