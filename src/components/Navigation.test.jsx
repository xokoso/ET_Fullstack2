import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Navigation from './Navigation';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../context/CartContext', () => ({
  useCart: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('Componente Navigation', () => {
  const mockCerrarSesion = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useCart.mockReturnValue({ cantidadTotal: 0, total: 0 });
    useAuth.mockReturnValue({ usuario: null, cerrarSesion: mockCerrarSesion });
  });

  it('renderiza la marca, enlaces, botones de acceso y carrito vacío cuando no hay sesión', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Navigation />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /DISCORAMA/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /Tienda/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /Ofertas/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /Carrito \(0\) · \$0/i })).toHaveAttribute('href', '/carrito');
    expect(screen.getByRole('link', { name: /Ingresar/i })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: /Registrarse/i })).toHaveAttribute('href', '/registro');
  });

  it('muestra cantidad y total del carrito, saludo de usuario y permite cerrar sesión', () => {
    useCart.mockReturnValue({ cantidadTotal: 3, total: 55970 });
    useAuth.mockReturnValue({
      usuario: { id: 1, nombre: 'Pedro', correo: 'pedro@vinilos.cl' },
      cerrarSesion: mockCerrarSesion,
    });

    render(
      <MemoryRouter initialEntries={['/carrito']}>
        <Navigation />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /Carrito \(3\) · \$55\.970/i })).toHaveAttribute('href', '/carrito');
    expect(screen.getByText(/Hola, Pedro/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Ingresar/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Salir/i }));
    expect(mockCerrarSesion).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('no renderiza la barra de navegación en rutas /webpay', () => {
    render(
      <MemoryRouter initialEntries={['/webpay']}>
        <Navigation />
      </MemoryRouter>
    );

    expect(screen.queryByRole('link', { name: /DISCORAMA/i })).not.toBeInTheDocument();
  });
});