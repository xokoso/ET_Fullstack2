import { Card, Badge, Button } from 'react-bootstrap'
import { useCart } from '../context/CartContext'
import { STOCK_CRITICO } from '../data/discos'

export default function DiscoCard({ disco }) {
  const { agregar, items } = useCart()
  const stock = disco.stock ?? Infinity
  const enCarrito = items?.find(i => i.id === disco.id)?.cantidad ?? 0
  const agotado = stock <= 0
  const sinMas = enCarrito >= stock

  return (
    <Card className="disco-card h-100 text-light">
      {disco.imagen
        ? <Card.Img src={`/img/discos/${disco.imagen}`} />
        : <div className="portada">💿</div>}
      <Card.Body className="d-flex flex-column">
        <Badge bg="dark" className="align-self-start mb-2" style={{ color: '#00f0ff' }}>{disco.formato}</Badge>
        <Card.Title className="fs-6">{disco.titulo}</Card.Title>
        <Card.Text className="text-secondary small">{disco.artista}{disco.anio ? ` · ${disco.anio}` : ''}</Card.Text>
        <small className={agotado ? 'text-danger' : stock <= STOCK_CRITICO ? 'text-warning' : 'text-secondary'}>
          {agotado ? 'Agotado' : stock <= STOCK_CRITICO ? `¡Quedan ${stock}!` : `Stock: ${stock}`}
        </small>
        <div className="mt-auto d-flex justify-content-between align-items-center">
          <strong style={{ color: '#00ff66' }}>${disco.precio.toLocaleString('es-CL')}</strong>
          <Button size="sm" className="btn-neon" disabled={sinMas} onClick={() => agregar(disco)}>
            {agotado ? 'Agotado' : 'Añadir'}
          </Button>
        </div>
      </Card.Body>
    </Card>
  )
}