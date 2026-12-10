import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { CartProvider, useCart } from './CartContext';

const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;

const discoA = {
  id: 1,
  titulo: 'Hybrid Theory',
  artista: 'Linkin Park',
  precio: 12990,
  imagen: 'HybridTheory.jpg',
};

const discoB = {
  id: 2,
  titulo: 'Meteora',
  artista: 'Linkin Park',
  precio: 29990,
  imagen: 'Meteora.jpg',
};

describe('Contexto CartContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('inicia vacío por defecto y carga ítems desde localStorage si existen', () => {
    const { result: vacio } = renderHook(() => useCart(), { wrapper });
    expect(vacio.current.items).toEqual([]);
    expect(vacio.current.cantidadTotal).toBe(0);
    expect(vacio.current.total).toBe(0);

    localStorage.setItem(
      'carrito',
      JSON.stringify([{ ...discoA, cantidad: 2 }])
    );

    const { result: precargado } = renderHook(() => useCart(), { wrapper });
    expect(precargado.current.items).toHaveLength(1);
    expect(precargado.current.cantidadTotal).toBe(2);
    expect(precargado.current.total).toBe(25980);
  });

  it('agrega discos nuevos, acumula cantidades de existentes y sincroniza localStorage', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.agregar(discoA);
    });
    expect(result.current.items).toEqual([{ ...discoA, cantidad: 1 }]);
    expect(result.current.cantidadTotal).toBe(1);
    expect(result.current.total).toBe(12990);

    act(() => {
      result.current.agregar(discoA, 2);
      result.current.agregar(discoB);
    });
    expect(result.current.items).toHaveLength(2);
    expect(result.current.items[0].cantidad).toBe(3);
    expect(result.current.items[1].cantidad).toBe(1);
    expect(result.current.cantidadTotal).toBe(4);
    expect(result.current.total).toBe(12990 * 3 + 29990);

    const guardado = JSON.parse(localStorage.getItem('carrito'));
    expect(guardado).toHaveLength(2);
  });

  it('cambia la cantidad, elimina si es menor a 1, quita por id y vacía el carrito', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.agregar(discoA, 2);
      result.current.agregar(discoB, 1);
    });

    act(() => {
      result.current.cambiarCantidad(discoA.id, 5);
    });
    expect(result.current.items.find((i) => i.id === discoA.id).cantidad).toBe(5);
    expect(result.current.cantidadTotal).toBe(6);

    act(() => {
      result.current.cambiarCantidad(discoA.id, 0);
    });
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].id).toBe(discoB.id);

    act(() => {
      result.current.quitar(discoB.id);
    });
    expect(result.current.items).toEqual([]);

    act(() => {
      result.current.agregar(discoA);
      result.current.agregar(discoB);
      result.current.vaciar();
    });
    expect(result.current.items).toEqual([]);
    expect(result.current.total).toBe(0);
    expect(JSON.parse(localStorage.getItem('carrito'))).toEqual([]);
  });
});