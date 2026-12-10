import { useState } from 'react'
import { Form, Button, Spinner, Alert } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useProductos } from '../context/ProductosContext'
import { obtenerTransaccion, cerrarTransaccion } from '../services/webpay'
import { enviarBoleta } from '../services/correo'

export const DEMORA_MS = 1500
const clp = n => `$${n.toLocaleString('es-CL')}`

// SIMULADA: imita la pantalla de pago de Webpay Plus. No se realiza ningún cobro.
export default function Webpay() {
  const { token } = useParams()
  const navigate = useNavigate()
  const { vaciar } = useCart()
  const { descontarStock } = useProductos()
  const [orden] = useState(() => obtenerTransaccion(token))
  const [procesando, setProcesando] = useState(false)

  const pagar = e => {
    e.preventDefault()
    const numero = e.currentTarget.elements.numero.value
    setProcesando(true)

    // Simula el tiempo que tarda el banco en autorizar
    setTimeout(async () => {
      const aprobada = {
        ...orden,
        pago: {
          autorizacion: String(Math.floor(100000 + Math.random() * 900000)),
          tarjeta: numero.replace(/\D/g, '').slice(-4),
          tipo: 'Crédito',
          fecha: new Date().toISOString(),
        },
      }
      descontarStock(aprobada.items)
      await enviarBoleta(aprobada)
      cerrarTransaccion(token)
      vaciar()
      navigate('/pago-exitoso', { replace: true, state: aprobada })
    }, DEMORA_MS)
  }

  const anular = () => {
    cerrarTransaccion(token)
    navigate('/pago-error', { replace: true })
  }

  return (
    <div data-bs-theme="light" style={{ minHeight: '100vh', background: '#f1f1f5', color: '#222', padding: '32px 12px' }}>
      <div style={{ maxWidth: 460, margin: '0 auto', background: '#fff', borderRadius: 8, overflow: 'hidden', boxShadow: '0 2px 14px rgba(0,0,0,.15)' }}>
        <div style={{ background: '#b3004f', color: '#fff', padding: '16px 24px' }}>
          <div style={{ fontWeight: 800, fontSize: 22 }}>Webpay Plus</div>
          <small>Pasarela de pago simulada · no se realiza ningún cobro</small>
        </div>

        {!orden ? (
          <div className="p-4 text-center">
            <h5>Transacción no válida o expirada</h5>
            <Link to="/carrito" className="btn btn-outline-dark mt-2">Volver al carrito</Link>
          </div>
        ) : (
          <Form onSubmit={pagar} className="p-4">
            <div className="d-flex justify-content-between small text-secondary">
              <span>Comercio</span><strong className="text-dark">DISCORAMA</strong>
            </div>
            <div className="d-flex justify-content-between small text-secondary">
              <span>Orden de compra</span><strong className="text-dark">{orden.numero}</strong>
            </div>
            <div className="d-flex justify-content-between align-items-center mt-2 mb-3">
              <span className="text-secondary">Monto a pagar</span>
              <span style={{ fontSize: 26, fontWeight: 800 }}>{clp(orden.total)}</span>
            </div>
            <hr />

            <Alert variant="light" className="small border">
              Datos de prueba: tarjeta <strong>4051 8856 0044 6623</strong>, cualquier fecha futura y CVV <strong>123</strong>.
            </Alert>

            <Form.Group className="mb-3">
              <Form.Label>Número de tarjeta</Form.Label>
              <Form.Control name="numero" defaultValue="4051 8856 0044 6623" required
                inputMode="numeric" pattern="[0-9 ]{16,19}" disabled={procesando} />
            </Form.Group>
            <div className="d-flex gap-3 mb-4">
              <Form.Group className="flex-fill">
                <Form.Label>Vencimiento</Form.Label>
                <Form.Control name="vencimiento" placeholder="MM/AA" defaultValue="12/30" required
                  pattern="(0[1-9]|1[0-2])/[0-9]{2}" disabled={procesando} />
              </Form.Group>
              <Form.Group className="flex-fill">
                <Form.Label>CVV</Form.Label>
                <Form.Control name="cvv" type="password" defaultValue="123" required
                  inputMode="numeric" pattern="[0-9]{3}" disabled={procesando} />
              </Form.Group>
            </div>

            <Button type="submit" className="w-100 mb-2 border-0" style={{ background: '#b3004f' }} disabled={procesando}>
              {procesando
                ? <><Spinner size="sm" className="me-2" />Autorizando pago…</>
                : `Pagar ${clp(orden.total)}`}
            </Button>
            <Button variant="outline-secondary" className="w-100" onClick={anular} disabled={procesando}>
              Anular compra y volver al comercio
            </Button>
          </Form>
        )}
      </div>
    </div>
  )
}
