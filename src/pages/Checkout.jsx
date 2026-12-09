import { useState } from 'react'
import { Container, Row, Col, Form, Button, Alert } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useProductos } from '../context/ProductosContext'
import { crearTransaccion } from '../services/webpay'

const CAMPOS = [
  ['nombre', 'Nombre completo'],
  ['correo', 'Correo'],
  ['region', 'Región'],
  ['comuna', 'Comuna'],
  ['direccion', 'Dirección'],
]

export default function Checkout() {
  const { items, total } = useCart()
  const { usuario } = useAuth()
  const { productos } = useProductos()
  const navigate = useNavigate()
  // Datos de envío precargados con los de la cuenta
  const [envio, setEnvio] = useState({
    nombre: `${usuario?.nombre ?? ''} ${usuario?.apellidos ?? ''}`.trim(),
    correo: usuario?.correo ?? '',
    region: usuario?.region ?? '',
    comuna: usuario?.comuna ?? '',
    direccion: usuario?.direccion ?? '',
  })

  const sinStock = items.filter(i => (productos.find(p => p.id === i.id)?.stock ?? 0) < i.cantidad)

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
    // Crea la transacción y redirige a la pasarela. El carrito se vacía solo cuando el pago se aprueba.
    const orden = { numero: Date.now(), items, total, envio }
    const token = crearTransaccion(orden)
    navigate(`/webpay/${token}`)
  }

  return (
    <Container className="py-4">
      <h2 className="mb-4" style={{ color: 'var(--neon)' }}>Checkout</h2>
      <Row>
        <Col md={7} className="mb-4">
          <Form onSubmit={pagar} className="panel p-4">
            <h5 className="mb-3">Datos de envío</h5>
            {sinStock.length > 0 && (
              <Alert variant="danger" className="py-2">
                Sin stock suficiente: {sinStock.map(i => i.titulo).join(', ')}. Ajusta tu carrito para continuar.
              </Alert>
            )}
            {CAMPOS.map(([name, label]) => (
              <Form.Group className="mb-3" key={name}>
                <Form.Label>{label}</Form.Label>
                <Form.Control required type={name === 'correo' ? 'email' : 'text'} value={envio[name] ?? ''}
                  onChange={e => setEnvio({ ...envio, [name]: e.target.value })} />
              </Form.Group>
            ))}
            <Button type="submit" className="btn-neon w-100" disabled={sinStock.length > 0}>Pagar ${total.toLocaleString('es-CL')}</Button>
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