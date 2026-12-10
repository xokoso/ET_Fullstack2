import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { ProductosProvider, useProductos } from './ProductosContext';
import { DISCOS } from '../data/discos';

const wrapper = ({ children }) => <ProductosProvider>{children}</ProductosProvider>;

describe('Contexto ProductosContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('carga DISCOS por defecto o lee los productos guardados en localStorage', () => {
    const { result: porDefecto } = renderHook(() => useProductos(), { wrapper });
    expect(porDefecto.current.productos).toEqual(DISCOS);

    const personalizados = [
      { id: 99, titulo: 'Disco Test', artista: 'Artista Test', precio: 15000, stock: 5 },
    ];
    localStorage.setItem('productos', JSON.stringify(personalizados));

    const { result: desdeStorage } = renderHook(() => useProductos(), { wrapper });
    expect(desdeStorage.current.productos).toEqual(personalizados);
  });

  it('actualiza un producto, cambia el stock evitando negativos y persiste en localStorage', () => {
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

    const guardado = JSON.parse(localStorage.getItem('productos'));
    expect(guardado.find((p) => p.id === primero.id).stock).toBe(0);
  });

  it('descuenta stock según lo comprado, elimina un producto y responde al evento storage', () => {
    const productosIniciales = [
      { id: 1, titulo: 'Álbum Uno', precio: 10000, stock: 5 },
      { id: 2, titulo: 'Álbum Dos', precio: 20000, stock: 2 },
    ];
    localStorage.setItem('productos', JSON.stringify(productosIniciales));

    const { result } = renderHook(() => useProductos(), { wrapper });

    act(() => {
      result.current.descontarStock([
        { id: 1, cantidad: 3 },
        { id: 2, cantidad: 10 },
      ]);
    });

    expect(result.current.productos.find((p) => p.id === 1).stock).toBe(2);
    expect(result.current.productos.find((p) => p.id === 2).stock).toBe(0);

    act(() => {
      result.current.eliminar(2);
    });
    expect(result.current.productos).toHaveLength(1);
    expect(result.current.productos[0].id).toBe(1);

    const otraPestana = [{ id: 77, titulo: 'Sincronizado', precio: 18000, stock: 8 }];
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'productos',
          newValue: JSON.stringify(otraPestana),
        })
      );
    });

    expect(result.current.productos).toEqual(otraPestana);
  });
});