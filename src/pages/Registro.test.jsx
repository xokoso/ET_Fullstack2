import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Registro from './Registro';
import { AuthProvider } from '../context/AuthContext';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => mockNavigate,
}));

const renderRegistro = () =>
  render(
    <MemoryRouter>
      <AuthProvider><Registro /></AuthProvider>
    </MemoryRouter>
  );

beforeEach(() => {
  localStorage.clear();
  mockNavigate.mockClear();
});

describe('Página Registro', () => {
  it('renderiza el título, los 9 campos requeridos, botones y enlace a /login', () => {
    const { container } = renderRegistro();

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
    const { container } = renderRegistro();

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

  it('crea la cuenta, inicia sesión y redirige', () => {
    const { container } = renderRegistro();
    const valores = {
      run: '123456785', nombre: 'Ana', apellidos: 'Pérez', correo: 'Ana@Gmail.com', password: '123456',
      fechaNacimiento: '2000-01-01', region: 'Metropolitana', comuna: 'Santiago', direccion: 'Calle 1',
    };
    Object.entries(valores).forEach(([name, value]) => {
      fireEvent.change(container.querySelector(`input[name="${name}"]`), { target: { name, value } });
    });
    fireEvent.click(screen.getByRole('button', { name: /Registrarme/i }));

    expect(JSON.parse(localStorage.getItem('usuarios'))[0].correo).toBe('ana@gmail.com');
    expect(JSON.parse(localStorage.getItem('sesion')).nombre).toBe('Ana');
    expect(mockNavigate).toHaveBeenCalledWith('/', { replace: true });
  });

  it('no permite registrar un correo que ya existe', () => {
    localStorage.setItem('usuarios', JSON.stringify([{ id: 1, correo: 'ana@gmail.com', password: 'x' }]));
    const { container } = renderRegistro();
    const valores = {
      run: '1', nombre: 'Ana', apellidos: 'P', correo: 'ana@gmail.com', password: '123456',
      fechaNacimiento: '2000-01-01', region: 'R', comuna: 'C', direccion: 'D',
    };
    Object.entries(valores).forEach(([name, value]) => {
      fireEvent.change(container.querySelector(`input[name="${name}"]`), { target: { name, value } });
    });
    fireEvent.click(screen.getByRole('button', { name: /Registrarme/i }));

    expect(screen.getByText(/Ya existe una cuenta con ese correo/i)).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
