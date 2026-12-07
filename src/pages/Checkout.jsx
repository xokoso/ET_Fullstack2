import { useState } from 'react'
import { Container, Row, Col, Form, Button } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const CAMPOS = [
  ['nombre', 'Nombre completo'],
  ['correo', 'Correo'],
  ['region', 'Región'],
  ['comuna', 'Comuna'],
  ['direccion', 'Dirección'],
]

export default function Checkout() {
  const { items, total, vaciar } = useCart()
  const [envio, setEnvio] = useState({})
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <Container className="py-5 text-center">
        <h3>No hay productos para pagar</h3>
        <Link to="/" className="btn btn-neon mt-3">Ver discos</Link>
      </Container>
    )
  }

  const pagar = e => {
    e.preventDefault()
    // SIMULADO: aquí se reemplazará por la llamada al order-payment-service (Webpay)
    const orden = { numero: Date.now(), items, total, envio }
    vaciar()
    navigate('/pago-exitoso', { state: orden })
  }

  return (
    <Container className="py-4">
      <h2 className="mb-4" style={{ color: 'var(--neon)' }}>Checkout</h2>
      <Row>
        <Col md={7} className="mb-4">
          <Form onSubmit={pagar} className="panel p-4">
            <h5 className="mb-3">Datos de envío</h5>
            {CAMPOS.map(([name, label]) => (
              <Form.Group className="mb-3" key={name}>
                <Form.Label>{label}</Form.Label>
                <Form.Control required type={name === 'correo' ? 'email' : 'text'}
                  onChange={e => setEnvio({ ...envio, [name]: e.target.value })} />
              </Form.Group>
            ))}
            <Button type="submit" className="btn-neon w-100">Pagar ${total.toLocaleString('es-CL')}</Button>
          </Form>
        </Col>
        <Col md={5}>
          <div className="panel p-4">
            <h5 className="mb-3">Resumen</h5>
            {items.map(i => (
              <div key={i.id} className="d-flex justify-content-between small mb-2">
                <span>{i.cantidad} × {i.titulo}</span>
                <span>${(i.precio * i.cantidad).toLocaleString('es-CL')}</span>
              </div>
            ))}
            <hr />
            <h5 className="d-flex justify-content-between mb-0" style={{ color: 'var(--neon)' }}>
              <span>Total</span><span>${total.toLocaleString('es-CL')}</span>
            </h5>
          </div>
        </Col>
      </Row>
    </Container>
  )
}