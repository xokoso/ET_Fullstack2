import { Form } from 'react-bootstrap'

const GENEROS = ['Todos', 'Rock', 'Metal', 'Pop', 'Jazz', 'Electronic', 'Hip Hop']
const FORMATOS = ['Todos', 'Vinilo', 'CD', 'Cassette']

export default function Filtros({ genero, setGenero, formato, setFormato, precioMax, setPrecioMax }) {
  return (
    <div className="panel p-3">
      <h6 style={{ color: '#00f0ff' }}>GÉNERO</h6>
      {GENEROS.map(g => (
        <Form.Check key={g} type="radio" name="genero" label={g}
          checked={genero === g} onChange={() => setGenero(g)} />
      ))}
      <h6 className="mt-4" style={{ color: '#00f0ff' }}>FORMATO</h6>
      <Form.Select value={formato} onChange={e => setFormato(e.target.value)}>
        {FORMATOS.map(f => <option key={f}>{f}</option>)}
      </Form.Select>
      <h6 className="mt-4" style={{ color: '#00f0ff' }}>PRECIO MÁXIMO</h6>
      <Form.Range min={5000} max={60000} step={1000} value={precioMax}
        onChange={e => setPrecioMax(Number(e.target.value))} />
      <small className="text-secondary">Hasta ${precioMax.toLocaleString('es-CL')}</small>
    </div>
  )
}