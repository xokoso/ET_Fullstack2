import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import GoogleBoton from './GoogleBoton';
import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { loginConGoogle } from '../services/auth';
import { useAuth } from '../context/AuthContext';

vi.mock('@react-oauth/google', () => ({
  GoogleLogin: vi.fn(({ onSuccess, onError }) => (
    <div>
      <button type="button" onClick={() => onSuccess({ credential: 'token-google-123' })}>
        Simular éxito Google
      </button>
      <button type="button" onClick={onError}>
        Simular error Google
      </button>
    </div>
  )),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

vi.mock('../services/auth', () => ({
  loginConGoogle: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('Componente GoogleBoton', () => {
  const mockIniciarSesion = vi.fn();
  const mockNavigate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ iniciarSesion: mockIniciarSesion });
    useNavigate.mockReturnValue(mockNavigate);
  });

  it('inicia sesión y redirige a / cuando Google responde con éxito', async () => {
    const usuarioGoogle = { id: 1, nombre: 'Pedro', correo: 'pedro@gmail.com' };
    loginConGoogle.mockResolvedValueOnce(usuarioGoogle);

    render(<GoogleBoton />);

    expect(GoogleLogin).toHaveBeenCalledWith(
      expect.objectContaining({
        theme: 'filled_black',
        text: 'continue_with',
      }),
      undefined
    );

    fireEvent.click(screen.getByRole('button', { name: /Simular éxito Google/i }));

    await waitFor(() => {
      expect(loginConGoogle).toHaveBeenCalledWith('token-google-123');
      expect(mockIniciarSesion).toHaveBeenCalledWith(usuarioGoogle);
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });

    expect(screen.queryByText(/Google canceló el inicio de sesión/i)).not.toBeInTheDocument();
  });

  it('muestra el mensaje de error si loginConGoogle rechaza la credencial', async () => {
    loginConGoogle.mockRejectedValueOnce(new Error('Token inválido de Google'));

    render(<GoogleBoton />);
    fireEvent.click(screen.getByRole('button', { name: /Simular éxito Google/i }));

    await waitFor(() => {
      expect(screen.getByText('Token inválido de Google')).toBeInTheDocument();
    });

    expect(mockIniciarSesion).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('muestra el mensaje de cancelación cuando Google dispara onError', () => {
    render(<GoogleBoton />);

    fireEvent.click(screen.getByRole('button', { name: /Simular error Google/i }));

    expect(screen.getByText('Google canceló el inicio de sesión')).toBeInTheDocument();
  });
});