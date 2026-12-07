import { Container, Table } from 'react-bootstrap'
import { Link, useLocation } from 'react-router-dom'

export default function Pago({ ok }) {
  const orden = useLocation().state

  if (!ok) {
    return (
      <Container className="py-5 text-center" style={{ maxWidth: 520 }}>
        <div className="panel p-4">
          <h2 style={{ color: '#ff4d4d' }}>❌ No se pudo procesar el pago</h2>
          <p className="text-secondary">Tu carrito sigue guardado. Puedes intentarlo de nuevo.</p>
          <Link to="/checkout" className="btn btn-neon">Reintentar pago</Link>
        </div>
      </Container>
    )
  }

  if (!orden) {
    return (
      <Container className="py-5 text-center">
        <h3>No hay una compra reciente</h3>
        <Link to="/" className="btn btn-neon mt-3">Volver a la tienda</Link>
      </Container>
    )
  }

  return (
    <Container className="py-5" style={{ maxWidth: 640 }}>
      <div className="panel p-4">
        <h2 style={{ color: 'var(--neon)' }}>✅ ¡Pago exitoso!</h2>
        <p className="text-secondary">Boleta N° {orden.numero} · Enviaremos tus discos a {orden.envio.direccion}, {orden.envio.comuna}.</p>
        <Table size="sm">
          <thead><tr><th>Disco</th><th>Cant.</th><th>Subtotal</th></tr></thead>
          <tbody>
            {orden.items.map(i => (
              <tr key={i.id}>
                <td>{i.titulo}</td><td>{i.cantidad}</td>
                <td>${(i.precio * i.cantidad).toLocaleString('es-CL')}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        <h5 className="text-end" style={{ color: 'var(--neon)' }}>Total: ${orden.total.toLocaleString('es-CL')}</h5>
        <Link to="/" className="btn btn-neon w-100 mt-2">Seguir comprando</Link>
      </div>
    </Container>
  )
}