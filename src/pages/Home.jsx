import { useState } from 'react'
import { Container, Row, Col, Form } from 'react-bootstrap'
import Filtros from '../components/Filtros'
import DiscoCard from '../components/DiscoCard'
import { useProductos } from '../context/ProductosContext'

export { DISCOS } from '../data/discos'

export default function Home() {
  const { productos } = useProductos()
  const [busqueda, setBusqueda] = useState('')
  const [genero, setGenero] = useState('Todos')
  const [formato, setFormato] = useState('Todos')
  const [precioMax, setPrecioMax] = useState(60000)

  const lista = productos.filter(d =>
    (genero === 'Todos' || d.genero === genero) &&
    (formato === 'Todos' || d.formato === formato) &&
    d.precio <= precioMax &&
    (d.titulo + d.artista).toLowerCase().includes(busqueda.toLowerCase())
  )

  return (
    <Container className="py-4">
      <div className="hero p-5 mb-4">
        <h1 style={{ color: '#00ff66' }}>Lanzamiento de la semana</h1>
        <p className="text-secondary mb-0">Vinilos, CDs y cassettes con envío a todo Chile.</p>
      </div>

      <Form.Control className="mb-4" placeholder="Buscar por disco o artista..."
        value={busqueda} onChange={e => setBusqueda(e.target.value)} />

      <Row>
        <Col md={3} className="mb-4">
          <Filtros genero={genero} setGenero={setGenero} formato={formato}
            setFormato={setFormato} precioMax={precioMax} setPrecioMax={setPrecioMax} />
        </Col>
        <Col md={9}>
          <p className="text-secondary">{lista.length} resultados</p>
          <Row xs={2} lg={3} className="g-3">
            {lista.map(d => <Col key={d.id}><DiscoCard disco={d} /></Col>)}
          </Row>
        </Col>
      </Row>
    </Container>
  )
}