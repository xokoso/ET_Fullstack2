import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Home from './Home';
import { DISCOS } from '../data/discos';
import { ProductosProvider } from '../context/ProductosContext';

vi.mock('../components/Filtros', () => ({
  default: ({ setGenero, setFormato, setPrecioMax }) => (
    <div>
      <button onClick={() => setGenero('Metal')}>Filtrar Metal</button>
      <button onClick={() => setFormato('Vinilo')}>Filtrar Vinilo</button>
      <button onClick={() => setPrecioMax(10000)}>Max 10000</button>
    </div>
  ),
}));

vi.mock('../components/DiscoCard', () => ({
  default: ({ disco }) => <div data-testid="disco-card">{disco.titulo}</div>,
}));

const renderHome = () =>
  render(
    <ProductosProvider>
      <Home />
    </ProductosProvider>
  );

describe('Página Home', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renderiza el banner principal y muestra los 22 discos inicialmente', () => {
    renderHome();

    expect(screen.getByRole('heading', { name: /Lanzamiento de la semana/i })).toBeInTheDocument();
    expect(screen.getByText(`${DISCOS.length} resultados`)).toBeInTheDocument();
    expect(screen.getAllByTestId('disco-card')).toHaveLength(22);
  });

  it('filtra los discos por texto en el buscador (título o artista)', () => {
    renderHome();

    const buscador = screen.getByPlaceholderText(/Buscar por disco o artista/i);
    fireEvent.change(buscador, { target: { value: 'Nightmare' } });

    expect(screen.getByText('1 resultados')).toBeInTheDocument();
    expect(screen.getByText('Nightmare')).toBeInTheDocument();
  });

  it('filtra por género, formato y precio máximo', () => {
    renderHome();

    fireEvent.click(screen.getByRole('button', { name: /Filtrar Metal/i }));
    expect(screen.getByText('10 resultados')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Filtrar Vinilo/i }));
    expect(screen.getByText('5 resultados')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Max 10000/i }));
    expect(screen.getByText('0 resultados')).toBeInTheDocument();
  });
});