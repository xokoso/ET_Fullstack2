import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Alert, Button, Card, Container, Spinner } from 'react-bootstrap'
import { useCart } from '../context/CartContext'
import { useProductos } from '../context/ProductosContext'
import { useAuth } from '../context/AuthContext'
import * as webpayService from '../services/webpay'
import { crearBoleta } from '../services/boletas'

const formatoCLP = valor =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(valor || 0)

const extraerOrden = raw => {
  if (!raw) return null
  return raw.orden && typeof raw.orden === 'object' ? raw.orden : raw
}

const leerTransaccionSegura = token => {
  if (!token || typeof webpayService.obtenerTransaccion !== 'function') return null
  return webpayService.obtenerTransaccion(token)
}

const consumirTransaccionSegura = token => {
  if (!token) return null
  const fn =
    webpayService.consumirTransaccion ||
    webpayService.eliminarTransaccion ||
    webpayService.borrarTransaccion

  if (typeof fn === 'function') {
    return fn(token)
  }

  const actual = leerTransaccionSegura(token)
  for (const storage of [localStorage, sessionStorage]) {
    try {
      for (let i = storage.length - 1; i >= 0; i -= 1) {
        const key = storage.key(i)
        if (key && key.toLowerCase().includes('webpay')) {
          const parsed = JSON.parse(storage.getItem(key) || 'null')
          if (parsed && typeof parsed === 'object' && token in parsed) {
            delete parsed[token]
            storage.setItem(key, JSON.stringify(parsed))
          }
        }
      }
    } catch {
      // Ignorar si no es JSON
    }
  }
  return actual
}

export default function Webpay() {
  const { token } = useParams()
  const navigate = useNavigate()
  const { vaciar } = useCart()
  const { descontarStock } = useProductos()
  const { usuario } = useAuth()

  const [orden, setOrden] = useState(() => extraerOrden(leerTransaccionSegura(token)))
  const [autorizando, setAutorizando] = useState(false)

  useEffect(() => {
    setOrden(extraerOrden(leerTransaccionSegura(token)))
  }, [token])

  if (autorizando) {
    return (
      <Container className="py-5 text-center" style={{ maxWidth: 480 }}>
        <Card className="panel p-4">
          <div className="d-flex flex-column align-items-center gap-3">
            <Spinner animation="border" />
            <div>Autorizando pago con Webpay...</div>
          </div>
        </Card>
      </Container>
    )
  }

  if (!orden) {
    return (
      <Container className="py-5" style={{ maxWidth: 540 }}>
        <Alert variant="warning">Transacción no válida o expirada.</Alert>
      </Container>
    )
  }

  const pagar = async () => {
    setAutorizando(true)
    const consumida = extraerOrden(consumirTransaccionSegura(token))
    const aprobada = { ...(consumida || orden) }

    if (Array.isArray(aprobada.items) && aprobada.items.length > 0) {
      descontarStock(aprobada.items)
    }

    // Dentro de pagar(), después de descontarStock(aprobada.items):
    try {
      const creada = await crearBoleta({
        items: aprobada.items,
        total: aprobada.total,
        usuarioId: usuario?.id ?? null,
        cliente: aprobada.envio?.nombre || usuario?.nombre || 'Cliente',
      })
      if (creada?.numero != null) {
        aprobada.numero = creada.numero
      }
    } catch { /* continúa al comprobante */ }

    vaciar()

    const correoDestino = aprobada.envio?.correo || usuario?.correo
    if (correoDestino) {
      try {
        const correosPrevios = JSON.parse(localStorage.getItem('correosEnviados') || '[]')
        correosPrevios.push({
          para: correoDestino,
          asunto: `Comprobante de compra #${aprobada.numero}`,
          total: aprobada.total,
          fecha: new Date().toISOString(),
        })
        localStorage.setItem('correosEnviados', JSON.stringify(correosPrevios))
      } catch {
        // Ignorar errores de almacenamiento local
      }
    }

    navigate('/pago-exitoso', {
      replace: true,
      state: {
        ...aprobada,
        numero: aprobada.numero,
        pago: {
          metodo: 'Webpay',
          tarjeta: '6623',
        },
      },
    })
  }

  const anular = () => {
    consumirTransaccionSegura(token)
    navigate('/pago-error', { replace: true })
  }

  return (
    <Container className="py-5" style={{ maxWidth: 520 }}>
      <Card className="panel p-4">
        <h3 className="mb-3">Webpay Plus</h3>
        <p className="mb-1">
          <strong>Orden de compra:</strong> <span>{orden.numero}</span>
        </p>
        <p className="mb-4">
          <strong>Monto a pagar:</strong> <strong>{formatoCLP(orden.total)}</strong>
        </p>

        <div className="d-flex gap-2">
          <Button type="button" onClick={pagar}>
            Pagar {formatoCLP(orden.total)}
          </Button>
          <Button type="button" variant="outline-secondary" onClick={anular}>
            Anular compra
          </Button>
        </div>
      </Card>
    </Container>
  )
}