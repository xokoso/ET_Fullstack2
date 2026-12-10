import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Pago from './Pago';

describe('Página Pago', () => {
  it('muestra mensaje de error y enlace a /checkout cuando ok es false', () => {
    render(
      <MemoryRouter initialEntries={['/pago-fallido']}>
        <Pago ok={false} />
      </MemoryRouter>
    );

    expect(screen.getByText(/No se pudo procesar el pago/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Reintentar pago/i })).toHaveAttribute('href', '/checkout');
  });

  it('muestra mensaje de sin compra reciente cuando ok es true pero no hay state', () => {
    render(
      <MemoryRouter initialEntries={['/pago-exitoso']}>
        <Pago ok={true} />
      </MemoryRouter>
    );

    expect(screen.getByText(/No hay una compra reciente/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Volver a la tienda/i })).toHaveAttribute('href', '/');
  });

  it('renderiza el detalle de la boleta y el total cuando el pago es exitoso y hay orden', () => {
    const ordenMock = {
      numero: 78910,
      total: 42980,
      envio: {
        direccion: 'Av. Providencia 1234',
        comuna: 'Providencia'
      },
      items: [
        { id: 1, titulo: 'Hybrid Theory', cantidad: 1, precio: 12990 },
        { id: 2, titulo: 'Meteora', cantidad: 1, precio: 29990 }
      ]
    };

    render(
      <MemoryRouter initialEntries={[{ pathname: '/pago-exitoso', state: ordenMock }]}>
        <Pago ok={true} />
      </MemoryRouter>
    );

    expect(screen.getByText(/¡Pago exitoso!/i)).toBeInTheDocument();
    expect(screen.getByText(/Boleta N° 78910/i)).toBeInTheDocument();
    expect(screen.getByText(/Av\. Providencia 1234, Providencia/i)).toBeInTheDocument();
    expect(screen.getByText('Hybrid Theory')).toBeInTheDocument();
    expect(screen.getByText('Meteora')).toBeInTheDocument();
    expect(screen.getByText(/Total: \$42\.980/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Seguir comprando/i })).toHaveAttribute('href', '/');
  });

  it('avisa a qué correo se envió la boleta y permite ver el correo', () => {
    const ordenMock = {
      numero: 111,
      total: 12990,
      envio: { nombre: 'Ana', correo: 'ana@gmail.com', direccion: 'Calle 1', comuna: 'Santiago' },
      items: [{ id: 1, titulo: 'Hybrid Theory', cantidad: 1, precio: 12990 }],
      pago: { tarjeta: '6623', autorizacion: '123456' },
    };

    render(
      <MemoryRouter initialEntries={[{ pathname: '/pago-exitoso', state: ordenMock }]}>
        <Pago ok={true} />
      </MemoryRouter>
    );

    expect(screen.getByText('ana@gmail.com')).toBeInTheDocument();
    expect(screen.getByText(/tarjeta terminada en 6623/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Ver correo/i }));
    expect(screen.getByText(/Tu boleta N° 111 - DISCORAMA/i)).toBeInTheDocument();
  });
});
