import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

describe('Contexto AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('inicia con usuario null por defecto y recupera la sesión desde localStorage si existe', () => {
    const { result: sinSesion } = renderHook(() => useAuth(), { wrapper });
    expect(sinSesion.current.usuario).toBeNull();

    const sesionGuardada = { id: 10, nombre: 'Pedro', correo: 'pedro@vinilos.cl' };
    localStorage.setItem('sesion', JSON.stringify(sesionGuardada));

    const { result: conSesion } = renderHook(() => useAuth(), { wrapper });
    expect(conSesion.current.usuario).toEqual(sesionGuardada);
  });

  it('inicia sesión persistiendo en localStorage y limpia al llamar a cerrarSesion', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    const datosUsuario = { id: 1, nombre: 'Ana', correo: 'ana@vinilos.cl', rol: 'USER' };

    act(() => {
      result.current.iniciarSesion(datosUsuario);
    });

    expect(result.current.usuario).toEqual(datosUsuario);
    expect(JSON.parse(localStorage.getItem('sesion'))).toEqual(datosUsuario);

    act(() => {
      result.current.cerrarSesion();
    });

    expect(result.current.usuario).toBeNull();
    expect(localStorage.getItem('sesion')).toBeNull();
  });

  it('vuelve a usuario null si localStorage tiene un JSON corrupto', () => {
    localStorage.setItem('sesion', '{json-invalido');
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.usuario).toBeNull();
  });
});