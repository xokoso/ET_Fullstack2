import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Login from './Login';

describe('Página Login', () => {
  it('renderiza el formulario, botones y enlace de registro', () => {
    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Iniciar sesión/i })).toBeInTheDocument();
    expect(container.querySelector('input[type="email"]')).toBeRequired();
    expect(container.querySelector('input[type="password"]')).toBeRequired();
    expect(screen.getByRole('button', { name: /Entrar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continuar con Google/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Regístrate/i })).toHaveAttribute('href', '/registro');
  });

  it('permite escribir en los campos de correo y contraseña', () => {
    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const inputCorreo = container.querySelector('input[type="email"]');
    const inputPass = container.querySelector('input[type="password"]');

    fireEvent.change(inputCorreo, { target: { value: 'usuario@vinilos.cl' } });
    fireEvent.change(inputPass, { target: { value: '123456' } });

    expect(inputCorreo).toHaveValue('usuario@vinilos.cl');
    expect(inputPass).toHaveValue('123456');
  });
});