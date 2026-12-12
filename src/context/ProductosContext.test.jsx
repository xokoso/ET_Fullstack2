import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ProductosProvider, useProductos } from './ProductosContext';
import { DISCOS } from '../data/discos';

vi.mock('axios', () => {
  const makeInstance = () => ({
    get: vi.fn(() => Promise.reject(new Error('offline'))),
    post: vi.fn(() => Promise.reject(new Error('offline'))),
    put: vi.fn(() => Promise.reject(new Error('offline'))),
    patch: vi.fn(() => Promise.reject(new Error('offline'))),
    delete: vi.fn(() => Promise.reject(new Error('offline'))),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  });

  return {
    default: {
      create: vi.fn(() => makeInstance()),
    },
  };
});

const wrapper = ({ children }) => <ProductosProvider>{children}</ProductosProvider>;

describe('Contexto ProductosContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('carga DISCOS por defecto', () => {
    const { result } = renderHook(() => useProductos(), { wrapper });
    expect(result.current.productos).toEqual(DISCOS);
  });

  it('actualiza un producto y cambia el stock evitando negativos', () => {
    const { result } = renderHook(() => useProductos(), { wrapper });
    const primero = result.current.productos[0];

    act(() => {
      result.current.actualizar({
        id: primero.id,
        titulo: 'Título Actualizado',
        precio: 19990,
      });
    });

    const editado = result.current.productos.find((p) => p.id === primero.id);
    expect(editado.titulo).toBe('Título Actualizado');
    expect(editado.precio).toBe(19990);

    act(() => {
      result.current.cambiarStock(primero.id, 12);
    });
    expect(result.current.productos.find((p) => p.id === primero.id).stock).toBe(12);

    act(() => {
      result.current.cambiarStock(primero.id, -4);
    });
    expect(result.current.productos.find((p) => p.id === primero.id).stock).toBe(0);
  });

  it('descuenta stock según lo comprado y elimina un producto', () => {
    const { result } = renderHook(() => useProductos(), { wrapper });
    const totalInicial = result.current.productos.length;
    const stock1 = result.current.productos.find((p) => p.id === 1).stock;

    act(() => {
      result.current.descontarStock([
        { id: 1, cantidad: 3 },
        { id: 2, cantidad: 999 },
      ]);
    });

    expect(result.current.productos.find((p) => p.id === 1).stock).toBe(Math.max(0, stock1 - 3));
    expect(result.current.productos.find((p) => p.id === 2).stock).toBe(0);

    act(() => {
      result.current.eliminar(2);
    });
    expect(result.current.productos).toHaveLength(totalInicial - 1);
    expect(result.current.productos.find((p) => p.id === 2)).toBeUndefined();
  });
});