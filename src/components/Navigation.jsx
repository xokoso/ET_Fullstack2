import { Navbar, Container, Nav } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function Navigation() {
  const { cantidadTotal, total } = useCart()

  return (
    <Navbar variant="dark" style={{ background: '#1b1e24', borderBottom: '1px solid #2a2e37' }}>
      <Container>
        <Navbar.Brand as={Link} to="/" style={{ color: '#00ff66', fontWeight: 800 }}>
          💿 DISCORAMA
        </Navbar.Brand>
        <Nav className="me-auto">
          <Nav.Link as={Link} to="/">Tienda</Nav.Link>
          <Nav.Link as={Link} to="/">Ofertas</Nav.Link>
        </Nav>
        <Nav className="align-items-center gap-2">
          <Nav.Link as={Link} to="/carrito">
            🛒 Carrito ({cantidadTotal}) · ${total.toLocaleString('es-CL')}
          </Nav.Link>
          <Link to="/login" className="btn btn-cyan btn-sm">Ingresar</Link>
          <Link to="/registro" className="btn btn-neon btn-sm">Registrarse</Link>
        </Nav>
      </Container>
    </Navbar>
  )
}