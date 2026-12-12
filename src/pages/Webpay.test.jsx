import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Webpay from './Webpay';
import { useCart } from '../context/CartContext';
import { useProductos } from '../context/ProductosContext';
import { useAuth } from '../context/AuthContext';
import { crearTransaccion, obtenerTransaccion } from '../services/webpay';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => mockNavigate,
}));
vi.mock('../context/CartContext', () => ({ useCart: vi.fn() }));
vi.mock('../context/ProductosContext', () => ({ useProductos: vi.fn() }));
vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }));

const orden = {
  numero: 555,
  total: 12990,
  items: [{ id: 1, titulo: 'Hybrid Theory', precio: 12990, cantidad: 2 }],
  envio: { nombre: 'Ana', correo: 'ana@gmail.com', comuna: 'Santiago', direccion: 'Calle 1' },
};

const renderWebpay = (token) =>
  render(
    <MemoryRouter initialEntries={[`/webpay/${token}`]}>
      <Routes>
        <Route path="/webpay/:token" element={<Webpay />} />
      </Routes>
    </MemoryRouter>
  );

describe('Pasarela Webpay (simulada)', () => {
  const vaciar = vi.fn();
  const descontarStock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useCart.mockReturnValue({ vaciar });
    useProductos.mockReturnValue({ descontarStock });
    useAuth.mockReturnValue({ usuario: { id: 1, nombre: 'Ana' } });
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ numero: 555 }),
      })
    );
  });

  it('muestra el monto y la orden de compra', () => {
    const token = crearTransaccion(orden);
    renderWebpay(token);

    expect(screen.getByText('555')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pagar \$12\.990/i })).toBeInTheDocument();
  });

  it('avisa si el token no existe', () => {
    renderWebpay('inexistente');
    expect(screen.getByText(/Transacción no válida o expirada/i)).toBeInTheDocument();
  });

  it('al pagar descuenta stock, vacía el carrito, envía la boleta y vuelve al comercio', async () => {
    const token = crearTransaccion(orden);
    renderWebpay(token);

    fireEvent.click(screen.getByRole('button', { name: /Pagar \$12\.990/i }));
    expect(screen.getByText(/Autorizando pago/i)).toBeInTheDocument();

    await waitFor(() => expect(mockNavigate).toHaveBeenCalled(), { timeout: 4000 });

    expect(descontarStock).toHaveBeenCalledWith(orden.items);
    expect(vaciar).toHaveBeenCalledTimes(1);
    expect(obtenerTransaccion(token)).toBeNull();

    const correos = JSON.parse(localStorage.getItem('correosEnviados'));
    expect(correos).toHaveLength(1);
    expect(correos[0]).toMatchObject({ para: 'ana@gmail.com', asunto: expect.stringContaining('555') });

    expect(mockNavigate).toHaveBeenCalledWith(
      '/pago-exitoso',
      expect.objectContaining({
        replace: true,
        state: expect.objectContaining({
          numero: 555,
          pago: expect.objectContaining({ tarjeta: '6623' }),
        }),
      })
    );
  });

  it('al anular vuelve a /pago-error sin tocar stock ni carrito', () => {
    const token = crearTransaccion(orden);
    renderWebpay(token);

    fireEvent.click(screen.getByRole('button', { name: /Anular compra/i }));

    expect(mockNavigate).toHaveBeenCalledWith('/pago-error', { replace: true });
    expect(descontarStock).not.toHaveBeenCalled();
    expect(vaciar).not.toHaveBeenCalled();
    expect(obtenerTransaccion(token)).toBeNull();
  });
});