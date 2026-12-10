import { useState } from 'react'
import { Container, Tabs, Tab, Table, Modal, Form, Button, Badge, Alert } from 'react-bootstrap'
import { useProductos } from '../context/ProductosContext'
import { STOCK_CRITICO } from '../data/discos'


//datos precargados
const USUARIOS = [
  { id: 1, run: '123456785', nombre: 'Ana Pérez', correo: 'ana@gmail.com', rol: 'CLIENTE', comuna: 'Santiago' },
  { id: 2, run: '111111111', nombre: 'Luis Rojas', correo: 'luis@duoc.cl', rol: 'VENDEDOR', comuna: 'Maipú' },
  { id: 3, run: '98765433', nombre: 'Camila Soto', correo: 'camila@gmail.com', rol: 'CLIENTE', comuna: 'Ñuñoa' },
]

const BOLETAS = [
  { id: 1001, fecha: '2026-12-01', cliente: 'Ana Pérez', total: 42980, estado: 'Pagada',
    items: [{ titulo: 'Hybrid Theory', cantidad: 1, precio: 12990 }, { titulo: 'Meteora (20th Anniversary)', cantidad: 1, precio: 29990 }] },
  { id: 1002, fecha: '2026-12-03', cliente: 'Camila Soto', total: 29990, estado: 'Pagada',
    items: [{ titulo: 'Nightmare', cantidad: 1, precio: 29990 }] },
  { id: 1003, fecha: '2026-12-05', cliente: 'Luis Rojas', total: 39990, estado: 'Rechazada',
    items: [{ titulo: 'The Stage (Deluxe)', cantidad: 1, precio: 39990 }] },
]

const clp = n => `$${n.toLocaleString('es-CL')}`

export default function Admin() {
  const { productos, actualizar, cambiarStock, eliminar } = useProductos()
  const [editando, setEditando] = useState(null)
  const [aEliminar, setAEliminar] = useState(null)
  const [boleta, setBoleta] = useState(null)

  const cambiar = e => setEditando({
    ...editando,
    [e.target.name]: e.target.name === 'precio' ? Number(e.target.value) : e.target.value,
  })

  const guardar = () => {
    actualizar(editando)
    setEditando(null)
  }

  const criticos = productos.filter(p => p.stock <= STOCK_CRITICO)

  const confirmarEliminar = () => {
    eliminar(aEliminar.id)
    setAEliminar(null)
  }

  return (
    <Container fluid className="px-4 px-xl-5 py-4">
      <h2 className="mb-4" style={{ color: 'var(--neon)' }}>Panel de administración</h2>

      <Tabs defaultActiveKey="productos" className="mb-3">
        <Tab eventKey="productos" title="Productos">
          <div className="panel p-3">
            {criticos.length > 0 && (
              <Alert variant="warning" className="py-2">
                ⚠️ {criticos.length} producto{criticos.length > 1 ? 's' : ''} con stock crítico (≤ {STOCK_CRITICO}):{' '}
                {criticos.map(p => p.titulo).join(', ')}
              </Alert>
            )}

            <Table hover responsive className="align-middle mb-0">
              <thead>
                <tr><th>ID</th><th>Nombre</th><th>Artista</th><th>Formato</th><th>Precio</th><th>Stock</th><th></th></tr>
              </thead>
              <tbody>
                {productos.map(p => (
                  <tr key={p.id} className={p.stock <= STOCK_CRITICO ? 'table-danger' : ''}>
                    <td>{p.id}</td>
                    <td>{p.titulo}</td>
                    <td>{p.artista}</td>
                    <td>{p.formato}</td>
                    <td>{clp(p.precio)}</td>
                    <td style={{ minWidth: 190 }}>
                      <div className="d-flex align-items-center gap-1">
                        <Button
                          size="sm"
                          variant="outline-secondary"
                          aria-label={`Restar stock de ${p.titulo}`}
                          disabled={p.stock <= 0}
                          onClick={() => cambiarStock(p.id, p.stock - 1)}
                        >
                          −
                        </Button>
                        <Form.Control
                          size="sm"
                          type="number"
                          min="0"
                          style={{ width: 70 }}
                          aria-label={`Stock de ${p.titulo}`}
                          value={p.stock}
                          onChange={e => cambiarStock(p.id, e.target.value)}
                        />
                        <Button
                          size="sm"
                          variant="outline-secondary"
                          aria-label={`Sumar stock a ${p.titulo}`}
                          onClick={() => cambiarStock(p.id, p.stock + 1)}
                        >
                          +
                        </Button>
                        {p.stock <= STOCK_CRITICO && (
                          <Badge bg={p.stock === 0 ? 'danger' : 'warning'} text={p.stock === 0 ? undefined : 'dark'}>
                            {p.stock === 0 ? 'Agotado' : 'Crítico'}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="text-end text-nowrap">
                      <Button size="sm" className="btn-cyan me-2" onClick={() => setEditando({ descripcion: '', ...p })}>
                        Editar
                      </Button>
                      <Button size="sm" variant="outline-danger" onClick={() => setAEliminar(p)}>
                        Eliminar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Tab>

        <Tab eventKey="usuarios" title="Usuarios">
          <div className="panel p-3">
            <Table hover responsive className="align-middle mb-0">
              <thead>
                <tr><th>ID</th><th>RUN</th><th>Nombre</th><th>Correo</th><th>Comuna</th><th>Rol</th></tr>
              </thead>
              <tbody>
                {USUARIOS.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.run}</td>
                    <td>{u.nombre}</td>
                    <td>{u.correo}</td>
                    <td>{u.comuna}</td>
                    <td><Badge bg="secondary">{u.rol}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Tab>

        <Tab eventKey="boletas" title="Boletas">
          <div className="panel p-3">
            <Table hover responsive className="align-middle mb-0">
              <thead>
                <tr><th>N° boleta</th><th>Fecha</th><th>Cliente</th><th>Total</th><th>Estado</th><th></th></tr>
              </thead>
              <tbody>
                {BOLETAS.map(b => (
                  <tr key={b.id}>
                    <td>#{b.id}</td>
                    <td>{b.fecha}</td>
                    <td>{b.cliente}</td>
                    <td>{clp(b.total)}</td>
                    <td><Badge bg={b.estado === 'Pagada' ? 'success' : 'danger'}>{b.estado}</Badge></td>
                    <td className="text-end">
                      <Button size="sm" className="btn-cyan" onClick={() => setBoleta(b)}>Ver detalle</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Tab>
      </Tabs>

      {/* Editar producto */}
      <Modal show={!!editando} onHide={() => setEditando(null)} centered>
        <Modal.Header closeButton><Modal.Title>Editar producto</Modal.Title></Modal.Header>
        {editando && (
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control name="titulo" value={editando.titulo} onChange={cambiar} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control as="textarea" rows={3} name="descripcion" value={editando.descripcion} onChange={cambiar} />
            </Form.Group>
            <Form.Group>
              <Form.Label>Precio</Form.Label>
              <Form.Control type="number" min="0" name="precio" value={editando.precio} onChange={cambiar} />
            </Form.Group>
          </Modal.Body>
        )}
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setEditando(null)}>Cancelar</Button>
          <Button className="btn-neon" onClick={guardar}>Guardar</Button>
        </Modal.Footer>
      </Modal>

      {/* Confirmar eliminación */}
      <Modal show={!!aEliminar} onHide={() => setAEliminar(null)} centered>
        <Modal.Header closeButton><Modal.Title>Eliminar producto</Modal.Title></Modal.Header>
        <Modal.Body>
          ¿Seguro que deseas eliminar <strong>{aEliminar?.titulo}</strong>? Esta acción no se puede deshacer.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setAEliminar(null)}>Cancelar</Button>
          <Button variant="danger" onClick={confirmarEliminar}>Eliminar</Button>
        </Modal.Footer>
      </Modal>

      {/* Detalle de boleta */}
      <Modal show={!!boleta} onHide={() => setBoleta(null)} centered>
        <Modal.Header closeButton><Modal.Title>Boleta #{boleta?.id}</Modal.Title></Modal.Header>
        {boleta && (
          <Modal.Body>
            <p className="mb-2">{boleta.cliente} · {boleta.fecha}</p>
            <Table size="sm">
              <thead><tr><th>Disco</th><th>Cant.</th><th>Precio</th></tr></thead>
              <tbody>
                {boleta.items.map(i => (
                  <tr key={i.titulo}><td>{i.titulo}</td><td>{i.cantidad}</td><td>{clp(i.precio)}</td></tr>
                ))}
              </tbody>
            </Table>
            <h5 className="text-end mb-0" style={{ color: 'var(--neon)' }}>Total: {clp(boleta.total)}</h5>
          </Modal.Body>
        )}
      </Modal>
    </Container>
  )
}