import { useState } from 'react'
import { Container, Row, Col, Form } from 'react-bootstrap'
import Filtros from '../components/Filtros'
import DiscoCard from '../components/DiscoCard'

const DISCOS = [
  { id: 1, titulo: 'Abbey Road', artista: 'The Beatles', anio: 1969, genero: 'Rock', formato: 'Vinilo', precio: 29990 },
  { id: 2, titulo: 'Kind of Blue', artista: 'Miles Davis', anio: 1959, genero: 'Jazz', formato: 'Vinilo', precio: 27990 },
  { id: 3, titulo: 'Discovery', artista: 'Daft Punk', anio: 2001, genero: 'Electronic', formato: 'CD', precio: 12990 },
  { id: 4, titulo: 'Thriller', artista: 'Michael Jackson', anio: 1982, genero: 'Pop', formato: 'CD', precio: 11990 },
  { id: 5, titulo: 'Illmatic', artista: 'Nas', anio: 1994, genero: 'Hip Hop', formato: 'Vinilo', precio: 31990 },
  { id: 6, titulo: 'Nevermind', artista: 'Nirvana', anio: 1991, genero: 'Rock', formato: 'Cassette', precio: 9990 },
]

export default function Home() {
  const [busqueda, setBusqueda] = useState('')
  const [genero, setGenero] = useState('Todos')
  const [formato, setFormato] = useState('Todos')
  const [precioMax, setPrecioMax] = useState(60000)

  const lista = DISCOS.filter(d =>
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