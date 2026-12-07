import { Container, Table, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const clp = n => `$${n.toLocaleString('es-CL')}`

export default function Carrito() {
  const { items, cambiarCantidad, quitar, vaciar, total } = useCart()

  if (items.length === 0) {
    return (
      <Container className="py-5 text-center">
        <h3>Tu carrito está vacío</h3>
        <Link to="/" className="btn btn-neon mt-3">Ver discos</Link>
      </Container>
    )
  }

  return (
    <Container className="py-4">
      <h2 className="mb-4" style={{ color: 'var(--neon)' }}>Carrito</h2>
      <div className="panel p-3 mb-3">
        <Table responsive className="align-middle mb-0">
          <thead>
            <tr><th></th><th>Disco</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr>
          </thead>
          <tbody>
            {items.map(i => (
              <tr key={i.id}>
                <td style={{ width: 70 }}>
                  {i.imagen
                    ? <img src={`/img/discos/${i.imagen}`} alt="" width="56" height="56" style={{ objectFit: 'cover' }} />
                    : '💿'}
                </td>
                <td>{i.titulo}<div className="small text-secondary">{i.artista}</div></td>
                <td>{clp(i.precio)}</td>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    <Button size="sm" variant="outline-secondary" onClick={() => cambiarCantidad(i.id, i.cantidad - 1)}>−</Button>
                    <span>{i.cantidad}</span>
                    <Button size="sm" variant="outline-secondary" onClick={() => cambiarCantidad(i.id, i.cantidad + 1)}>+</Button>
                  </div>
                </td>
                <td>{clp(i.precio * i.cantidad)}</td>
                <td><Button size="sm" variant="outline-danger" onClick={() => quitar(i.id)}>Quitar</Button></td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
      <div className="d-flex justify-content-between align-items-center">
        <Button variant="outline-secondary" onClick={vaciar}>Vaciar carrito</Button>
        <div className="text-end">
          <h4 style={{ color: 'var(--neon)' }}>Total: {clp(total)}</h4>
          <Link to="/checkout" className="btn btn-neon">Ir a pagar</Link>
        </div>
      </div>
    </Container>
  )
}