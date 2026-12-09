import { useState } from 'react'
import { Container, Form, Button, Alert } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const enviar = e => {
    e.preventDefault()
    const res = login(correo, password)
    if (!res.ok) return setError(res.error)
    navigate(state?.from || '/', { replace: true })
  }

  return (
    <Container className="py-5" style={{ maxWidth: 420 }}>
      <div className="panel p-4">
        <h3 className="mb-4" style={{ color: '#00ff66' }}>Iniciar sesión</h3>
        {state?.aviso && <Alert variant="info" className="py-2">{state.aviso}</Alert>}
        {error && <Alert variant="danger" className="py-2">{error}</Alert>}
        <Form onSubmit={enviar}>
          <Form.Group className="mb-3">
            <Form.Label>Correo</Form.Label>
            <Form.Control type="email" required value={correo} onChange={e => setCorreo(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control type="password" required value={password} onChange={e => setPassword(e.target.value)} />
          </Form.Group>
          <Button type="submit" className="btn-neon w-100 mb-2">Entrar</Button>
          <Button variant="outline-light" className="w-100">Continuar con Google</Button>
        </Form>
        <p className="mt-3 mb-0 small">¿No tienes cuenta? <Link to="/registro" state={state}>Regístrate</Link></p>
      </div>
    </Container>
  )
}
