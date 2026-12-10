import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import DiscoCard from './DiscoCard';
import { useCart } from '../context/CartContext';

vi.mock('../context/CartContext', () => ({
  useCart: vi.fn(),
}));

describe('Componente DiscoCard', () => {
  const mockAgregar = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useCart.mockReturnValue({ agregar: mockAgregar });
  });

  it('renderiza la información del disco con imagen y llama a agregar al hacer clic en Añadir', () => {
    const disco = {
      id: 1,
      titulo: 'Hybrid Theory',
      artista: 'Linkin Park',
      anio: 2000,
      formato: 'CD',
      precio: 12990,
      imagen: 'HybridTheory.jpg',
    };

    const { container } = render(<DiscoCard disco={disco} />);

    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', '/img/discos/HybridTheory.jpg');
    expect(screen.getByText('CD')).toBeInTheDocument();
    expect(screen.getByText('Hybrid Theory')).toBeInTheDocument();
    expect(screen.getByText('Linkin Park · 2000')).toBeInTheDocument();
    expect(screen.getByText('$12.990')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Añadir/i }));
    expect(mockAgregar).toHaveBeenCalledTimes(1);
    expect(mockAgregar).toHaveBeenCalledWith(disco);
  });

  it('muestra el ícono por defecto cuando no hay imagen y omite el año si no viene', () => {
    const discoSinImagen = {
      id: 2,
      titulo: 'Meteora',
      artista: 'Linkin Park',
      formato: 'Vinilo',
      precio: 29990,
      imagen: '',
    };

    render(<DiscoCard disco={discoSinImagen} />);

    expect(screen.getByText('💿')).toBeInTheDocument();
    expect(screen.getByText('Linkin Park')).toBeInTheDocument();
    expect(screen.getByText('$29.990')).toBeInTheDocument();
  });
});