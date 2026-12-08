import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Home, { DISCOS } from './Home';

vi.mock('../components/Filtros', () => ({
  default: ({ setGenero, setFormato, setPrecioMax }) => (
    <div>
      <button onClick={() => setGenero('Metal')}>Filtrar Metal</button>
      <button onClick={() => setFormato('Vinilo')}>Filtrar Vinilo</button>
      <button onClick={() => setPrecioMax(10000)}>Max 10000</button>
    </div>
  )
}));

vi.mock('../components/DiscoCard', () => ({
  default: ({ disco }) => <div data-testid="disco-card">{disco.titulo}</div>
}));

describe('Página Home', () => {
  it('renderiza el banner principal y muestra los 22 discos inicialmente', () => {
    render(<Home />);

    expect(screen.getByRole('heading', { name: /Lanzamiento de la semana/i })).toBeInTheDocument();
    expect(screen.getByText(`${DISCOS.length} resultados`)).toBeInTheDocument();
    expect(screen.getAllByTestId('disco-card')).toHaveLength(22);
  });

  it('filtra los discos por texto en el buscador (título o artista)', () => {
    render(<Home />);

    const buscador = screen.getByPlaceholderText(/Buscar por disco o artista/i);
    fireEvent.change(buscador, { target: { value: 'Nightmare' } });

    expect(screen.getByText('1 resultados')).toBeInTheDocument();
    expect(screen.getByText('Nightmare')).toBeInTheDocument();
  });

  it('filtra por género, formato y precio máximo', () => {
    render(<Home />);

    fireEvent.click(screen.getByRole('button', { name: /Filtrar Metal/i }));
    expect(screen.getByText('10 resultados')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Filtrar Vinilo/i }));
    expect(screen.getByText('5 resultados')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Max 10000/i }));
    expect(screen.getByText('0 resultados')).toBeInTheDocument();
  });
});