import { useState } from 'react'
import { Container, Row, Col, Form } from 'react-bootstrap'
import Filtros from '../components/Filtros'
import DiscoCard from '../components/DiscoCard'

export const DISCOS = [
  // Linkin Park
  { id: 1, titulo: 'Hybrid Theory', artista: 'Linkin Park', anio: 2000, genero: 'Rock', formato: 'CD', precio: 12990, imagen: 'HybridTheory.jpg' },
  { id: 2, titulo: 'Hybrid Theory (20th Anniversary)', artista: 'Linkin Park', anio: 2020, genero: 'Rock', formato: 'Vinilo', precio: 39990, imagen: 'HybridTheory20Year.jpg' },
  { id: 3, titulo: 'Reanimation', artista: 'Linkin Park', anio: 2002, genero: 'Rock', formato: 'CD', precio: 12990, imagen: 'Reanimation.jpeg' },
  { id: 4, titulo: 'Meteora', artista: 'Linkin Park', anio: 2003, genero: 'Rock', formato: 'CD', precio: 12990, imagen: 'Meteora.jpeg' },
  { id: 5, titulo: 'Meteora (20th Anniversary)', artista: 'Linkin Park', anio: 2023, genero: 'Rock', formato: 'Vinilo', precio: 39990, imagen: 'Meteora20Year.jpg' },
  { id: 6, titulo: 'Minutes to Midnight', artista: 'Linkin Park', anio: 2007, genero: 'Rock', formato: 'CD', precio: 12990, imagen: 'MinutesToMidnight.jpg' },
  { id: 7, titulo: 'A Thousand Suns', artista: 'Linkin Park', anio: 2010, genero: 'Rock', formato: 'Vinilo', precio: 29990, imagen: 'AThousandSun.jpg' },
  { id: 8, titulo: 'Living Things', artista: 'Linkin Park', anio: 2012, genero: 'Rock', formato: 'CD', precio: 12990, imagen: 'LivingThings.jpg' },
  { id: 9, titulo: 'One More Light', artista: 'Linkin Park', anio: 2017, genero: 'Rock', formato: 'Vinilo', precio: 29990, imagen: 'OneMoreLight.jpeg' },
  { id: 10, titulo: 'Papercuts', artista: 'Linkin Park', anio: 2024, genero: 'Rock', formato: 'CD', precio: 12990, imagen: 'Papercuts.jpeg' },
  { id: 11, titulo: 'From Zero', artista: 'Linkin Park', anio: 2024, genero: 'Rock', formato: 'Vinilo', precio: 29990, imagen: 'FromZero.jpg' },
  { id: 12, titulo: 'From Zero (Deluxe)', artista: 'Linkin Park', anio: 2025, genero: 'Rock', formato: 'Vinilo', precio: 39990, imagen: 'FromZeroDeluxe.jpg' },
  // Avenged Sevenfold
  { id: 13, titulo: 'Sounding the Seventh Trumpet', artista: 'Avenged Sevenfold', anio: 2002, genero: 'Metal', formato: 'Cassette', precio: 9990, imagen: 'SoundingTheSeven.jpg' },
  { id: 14, titulo: 'Waking the Fallen', artista: 'Avenged Sevenfold', anio: 2003, genero: 'Metal', formato: 'CD', precio: 12990, imagen: 'WalkingTheFallen.jpeg' },
  { id: 15, titulo: 'City of Evil', artista: 'Avenged Sevenfold', anio: 2005, genero: 'Metal', formato: 'CD', precio: 12990, imagen: 'CityOfEvil.jpeg' },
  { id: 16, titulo: 'Avenged Sevenfold', artista: 'Avenged Sevenfold', anio: 2007, genero: 'Metal', formato: 'CD', precio: 12990, imagen: 'Av7.jpg' },
  { id: 17, titulo: 'Diamonds in the Rough', artista: 'Avenged Sevenfold', anio: 2020, genero: 'Metal', formato: 'Cassette', precio: 9990, imagen: 'DiamondInTheRough.jpg' },
  { id: 18, titulo: 'Nightmare', artista: 'Avenged Sevenfold', anio: 2010, genero: 'Metal', formato: 'Vinilo', precio: 29990, imagen: 'Nightmare.jpg' },
  { id: 19, titulo: 'Hail to the King', artista: 'Avenged Sevenfold', anio: 2013, genero: 'Metal', formato: 'Vinilo', precio: 29990, imagen: 'HailToThrKing.jpeg' },
  { id: 20, titulo: 'The Stage', artista: 'Avenged Sevenfold', anio: 2016, genero: 'Metal', formato: 'Vinilo', precio: 29990, imagen: 'TheStage.jpeg' },
  { id: 21, titulo: 'The Stage (Deluxe)', artista: 'Avenged Sevenfold', anio: 2017, genero: 'Metal', formato: 'Vinilo', precio: 39990, imagen: 'TheStageDeluxe.jpeg' },
  { id: 22, titulo: 'Life Is But a Dream...', artista: 'Avenged Sevenfold', anio: 2023, genero: 'Metal', formato: 'Vinilo', precio: 29990, imagen: 'LifeButIsADream.jpg' },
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