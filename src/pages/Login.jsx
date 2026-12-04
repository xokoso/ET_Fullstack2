import { Container, Form, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'

export default function Login() {
  return (
    <Container className="py-5" style={{ maxWidth: 420 }}>
      <div className="panel p-4">
        <h3 className="mb-4" style={{ color: '#00ff66' }}>Iniciar sesión</h3>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Correo</Form.Label>
            <Form.Control type="email" required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control type="password" required />
          </Form.Group>
          <Button type="submit" className="btn-neon w-100 mb-2">Entrar</Button>
          <Button variant="outline-light" className="w-100">Continuar con Google</Button>
        </Form>
        <p className="mt-3 mb-0 small">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
      </div>
    </Container>
  )
}