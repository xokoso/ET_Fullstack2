import { useState } from 'react'
import { Container, Form, Button, Row, Col, Alert } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const CAMPOS = [
  ['run', 'RUN (sin puntos ni guion)', 'text'],
  ['nombre', 'Nombre', 'text'],
  ['apellidos', 'Apellidos', 'text'],
  ['correo', 'Correo', 'email'],
  ['password', 'Contraseña', 'password'],
  ['fechaNacimiento', 'Fecha de nacimiento', 'date'],
  ['region', 'Región', 'text'],
  ['comuna', 'Comuna', 'text'],
  ['direccion', 'Dirección', 'text'],
]

export default function Registro() {
  const { registrar } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [datos, setDatos] = useState({})
  const [error, setError] = useState('')
  const cambiar = e => setDatos({ ...datos, [e.target.name]: e.target.value })

  const enviar = e => {
    e.preventDefault()
    const res = registrar(datos)
    if (!res.ok) return setError(res.error)
    navigate(state?.from || '/', { replace: true })
  }

  return (
    <Container className="py-5" style={{ maxWidth: 640 }}>
      <div className="panel p-4">
        <h3 className="mb-4" style={{ color: '#00ff66' }}>Crear cuenta</h3>
        {state?.aviso && <Alert variant="info" className="py-2">{state.aviso}</Alert>}
        {error && <Alert variant="danger" className="py-2">{error}</Alert>}
        <Form onSubmit={enviar}>
          <Row>
            {CAMPOS.map(([name, label, type]) => (
              <Col md={name === 'direccion' ? 12 : 6} key={name} className="mb-3">
                <Form.Label>{label}</Form.Label>
                <Form.Control name={name} type={type} onChange={cambiar} required />
              </Col>
            ))}
          </Row>
          <Button type="submit" className="btn-neon w-100 mb-2">Registrarme</Button>
          <Button variant="outline-light" className="w-100">Continuar con Google</Button>
        </Form>
        <p className="mt-3 mb-0 small">¿Ya tienes cuenta? <Link to="/login" state={state}>Inicia sesión</Link></p>
      </div>
    </Container>
  )
}