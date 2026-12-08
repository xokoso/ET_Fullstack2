import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Registro from './Registro';

describe('Página Registro', () => {
  it('renderiza el título, los 9 campos requeridos, botones y enlace a /login', () => {
    const { container } = render(
      <MemoryRouter>
        <Registro />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Crear cuenta/i })).toBeInTheDocument();

    const campos = container.querySelectorAll('form input');
    expect(campos).toHaveLength(9);
    campos.forEach((input) => {
      expect(input).toBeRequired();
    });

    expect(screen.getByRole('button', { name: /Registrarme/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continuar con Google/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Inicia sesión/i })).toHaveAttribute('href', '/login');
  });

  it('actualiza los valores al escribir y evita recargar la página al enviar', () => {
    const { container } = render(
      <MemoryRouter>
        <Registro />
      </MemoryRouter>
    );

    const inputNombre = container.querySelector('input[name="nombre"]');
    const inputCorreo = container.querySelector('input[name="correo"]');
    const inputPass = container.querySelector('input[name="password"]');

    fireEvent.change(inputNombre, { target: { name: 'nombre', value: 'Ana' } });
    fireEvent.change(inputCorreo, { target: { name: 'correo', value: 'ana@gmail.com' } });
    fireEvent.change(inputPass, { target: { name: 'password', value: '123456' } });

    expect(inputNombre).toHaveValue('Ana');
    expect(inputCorreo).toHaveValue('ana@gmail.com');
    expect(inputPass).toHaveValue('123456');

    fireEvent.click(screen.getByRole('button', { name: /Registrarme/i }));
    expect(screen.getByRole('heading', { name: /Crear cuenta/i })).toBeInTheDocument();
  });
});