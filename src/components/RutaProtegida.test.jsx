import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import RutaProtegida from './RutaProtegida';
import { useAuth } from '../context/AuthContext';

vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }));

const renderRuta = () =>
  render(
    <MemoryRouter initialEntries={['/checkout']}>
      <Routes>
        <Route path="/login" element={<div>Pantalla de login</div>} />
        <Route path="/checkout" element={<RutaProtegida><div>Contenido privado</div></RutaProtegida>} />
      </Routes>
    </MemoryRouter>
  );

describe('RutaProtegida', () => {
  it('redirige a /login si no hay sesión', () => {
    useAuth.mockReturnValue({ usuario: null });
    renderRuta();
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
    expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument();
  });

  it('muestra el contenido si hay sesión', () => {
    useAuth.mockReturnValue({ usuario: { nombre: 'Ana' } });
    renderRuta();
    expect(screen.getByText('Contenido privado')).toBeInTheDocument();
  });
});
