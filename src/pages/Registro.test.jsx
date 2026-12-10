import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Registro from './Registro';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => mockNavigate,
}));

const mockIniciarSesion = vi.fn((datos) => {
  localStorage.setItem('sesion', JSON.stringify(datos));
});

const mockCerrarSesion = vi.fn(() => {
  localStorage.removeItem('sesion');
});

const mockRegistrar = vi.fn((datos) => {
  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
  const correo = datos.correo.trim().toLowerCase();
  if (usuarios.some((u) => u.correo === correo)) {
    return { ok: false, error: 'Ya existe una cuenta con ese correo.' };
  }
  const nuevo = { id: Date.now(), ...datos, correo };
  localStorage.setItem('usuarios', JSON.stringify([...usuarios, nuevo]));
  const publico = { ...nuevo };
  delete publico.password;
  mockIniciarSesion(publico);
  return { ok: true };
});

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    usuario: JSON.parse(localStorage.getItem('sesion') || 'null'),
    iniciarSesion: mockIniciarSesion,
    cerrarSesion: mockCerrarSesion,
    registrar: mockRegistrar,
  }),
}));

const renderRegistro = () =>
  render(
    <MemoryRouter>
      <Registro />
    </MemoryRouter>
  );

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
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