import { useState } from 'react'
import { Container, Table, Alert, Button, Modal } from 'react-bootstrap'
import { Link, useLocation } from 'react-router-dom'
import { armarCorreoBoleta } from '../services/correo'

export default function Pago({ ok }) {
  const orden = useLocation().state
  const [verCorreo, setVerCorreo] = useState(false)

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
        {orden.envio.correo && (
          <Alert variant="success" className="py-2 d-flex justify-content-between align-items-center">
            <span>📧 Enviamos tu boleta a <strong>{orden.envio.correo}</strong></span>
            <Button size="sm" variant="outline-success" onClick={() => setVerCorreo(true)}>Ver correo</Button>
          </Alert>
        )}
        {orden.pago && (
          <p className="small text-secondary mb-2">
            Pagado con tarjeta terminada en {orden.pago.tarjeta} · Código de autorización {orden.pago.autorizacion}
          </p>
        )}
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

      {orden.envio.correo && (
        <Modal show={verCorreo} onHide={() => setVerCorreo(false)} centered>
          <Modal.Header closeButton><Modal.Title>Correo enviado (simulado)</Modal.Title></Modal.Header>
          <Modal.Body>
            <p className="mb-1 small"><strong>Para:</strong> {armarCorreoBoleta(orden).para}</p>
            <p className="small"><strong>Asunto:</strong> {armarCorreoBoleta(orden).asunto}</p>
            <pre className="mb-0" style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{armarCorreoBoleta(orden).cuerpo}</pre>
          </Modal.Body>
        </Modal>
      )}
    </Container>
  )
}