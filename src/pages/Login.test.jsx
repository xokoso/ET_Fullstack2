import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Login from './Login';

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

const mockLogin = vi.fn((correo, password) => {
  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
  const u = usuarios.find(
    (x) => x.correo === correo.trim().toLowerCase() && x.password === password
  );
  if (!u) return { ok: false, error: 'Correo o contraseña incorrectos.' };
  const publico = { ...u };
  delete publico.password;
  mockIniciarSesion(publico);
  return { ok: true };
});

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    usuario: JSON.parse(localStorage.getItem('sesion') || 'null'),
    iniciarSesion: mockIniciarSesion,
    cerrarSesion: mockCerrarSesion,
    login: mockLogin,
  }),
}));

const renderLogin = () =>
  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe('Página Login', () => {
  it('renderiza el formulario, botones y enlace de registro', () => {
    const { container } = renderLogin();

    expect(screen.getByRole('heading', { name: /Iniciar sesión/i })).toBeInTheDocument();
    expect(container.querySelector('input[type="email"]')).toBeRequired();
    expect(container.querySelector('input[type="password"]')).toBeRequired();
    expect(screen.getByRole('button', { name: /Entrar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continuar con Google/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Regístrate/i })).toHaveAttribute('href', '/registro');
  });

  it('permite escribir en los campos de correo y contraseña', () => {
    const { container } = renderLogin();

    const inputCorreo = container.querySelector('input[type="email"]');
    const inputPass = container.querySelector('input[type="password"]');

    fireEvent.change(inputCorreo, { target: { value: 'usuario@vinilos.cl' } });
    fireEvent.change(inputPass, { target: { value: '123456' } });

    expect(inputCorreo).toHaveValue('usuario@vinilos.cl');
    expect(inputPass).toHaveValue('123456');
  });

  it('muestra error si las credenciales no existen', () => {
    const { container } = renderLogin();
    fireEvent.change(container.querySelector('input[type="email"]'), { target: { value: 'nadie@x.cl' } });
    fireEvent.change(container.querySelector('input[type="password"]'), { target: { value: 'mala' } });
    fireEvent.click(screen.getByRole('button', { name: /Entrar/i }));

    expect(screen.getByText(/Correo o contraseña incorrectos/i)).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('inicia sesión con una cuenta registrada y redirige', () => {
    localStorage.setItem(
      'usuarios',
      JSON.stringify([{ id: 1, nombre: 'Ana', correo: 'ana@gmail.com', password: '123456' }])
    );
    const { container } = renderLogin();
    fireEvent.change(container.querySelector('input[type="email"]'), { target: { value: 'ana@gmail.com' } });
    fireEvent.change(container.querySelector('input[type="password"]'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /Entrar/i }));

    expect(mockNavigate).toHaveBeenCalledWith('/', { replace: true });
    expect(JSON.parse(localStorage.getItem('sesion'))).toMatchObject({ correo: 'ana@gmail.com' });
    expect(JSON.parse(localStorage.getItem('sesion')).password).toBeUndefined();
  });
});