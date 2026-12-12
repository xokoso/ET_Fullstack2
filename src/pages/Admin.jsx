import { useState, useEffect, useCallback } from 'react'
import { Container, Tabs, Tab, Table, Modal, Form, Button, Badge, Alert } from 'react-bootstrap'
import { useProductos } from '../context/ProductosContext'
import { STOCK_CRITICO } from '../data/discos'
import { orderApi } from '../services/api'
import { listarBoletas } from '../services/boletas'

const API_AUTH = import.meta.env.VITE_API_AUTH_URL || 'http://localhost:8081/api/v1'

const clp = n => `$${Number(n || 0).toLocaleString('es-CL')}`
const fechaCorta = f => (f ? String(f).slice(0, 10) : '')

export default function Admin() {
  const { productos, actualizar, cambiarStock, eliminar } = useProductos()
  const [usuarios, setUsuarios] = useState([])
  const [boletas, setBoletas] = useState([])
  const [editando, setEditando] = useState(null)
  const [aEliminar, setAEliminar] = useState(null)
  const [boleta, setBoleta] = useState(null)

  const cargarDatos = useCallback(async () => {
    try {
      const res = await fetch(`${API_AUTH}/auth/usuarios`)
      if (res.ok) setUsuarios(await res.json())
    } catch { /* ignora */ }
    try {
      const data = await listarBoletas()
      if (Array.isArray(data)) setBoletas(data)
    } catch {
      try {
        const { data } = await orderApi.get('/boletas')
        if (Array.isArray(data)) setBoletas(data)
      } catch { /* ignora */ }
    }
  }, [])

  useEffect(() => { cargarDatos() }, [cargarDatos])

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

      <Tabs defaultActiveKey="productos" onSelect={() => cargarDatos()} className="mb-3">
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
                        <Button size="sm" variant="outline-secondary" disabled={p.stock <= 0} onClick={() => cambiarStock(p.id, p.stock - 1)}>−</Button>
                        <Form.Control size="sm" type="number" min="0" style={{ width: 70 }} value={p.stock} onChange={e => cambiarStock(p.id, e.target.value)} />
                        <Button size="sm" variant="outline-secondary" onClick={() => cambiarStock(p.id, p.stock + 1)}>+</Button>
                        {p.stock <= STOCK_CRITICO && (
                          <Badge bg={p.stock === 0 ? 'danger' : 'warning'} text={p.stock === 0 ? undefined : 'dark'}>
                            {p.stock === 0 ? 'Agotado' : 'Crítico'}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="text-end text-nowrap">
                      <Button size="sm" className="btn-cyan me-2" onClick={() => setEditando({ descripcion: '', ...p })}>Editar</Button>
                      <Button size="sm" variant="outline-danger" onClick={() => setAEliminar(p)}>Eliminar</Button>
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
                {usuarios.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.run || '-'}</td>
                    <td>{u.nombre}</td>
                    <td>{u.correo}</td>
                    <td>{u.comuna || '-'}</td>
                    <td><Badge bg="secondary">{u.rol}</Badge></td>
                  </tr>
                ))}
                {usuarios.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-secondary">Sin usuarios registrados aún.</td></tr>
                )}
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
                {boletas.map((b, idx) => (
                  <tr key={b.id ?? b.numero ?? idx}>
                    <td>#{b.numero || b.id}</td>
                    <td>{fechaCorta(b.fecha)}</td>
                    <td>{b.cliente}</td>
                    <td>{clp(b.total)}</td>
                    <td><Badge bg={String(b.estado).toUpperCase() === 'PAGADA' ? 'success' : 'danger'}>{b.estado}</Badge></td>
                    <td className="text-end">
                      <Button size="sm" className="btn-cyan" onClick={() => setBoleta(b)}>Ver detalle</Button>
                    </td>
                  </tr>
                ))}
                {boletas.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-secondary">Sin boletas emitidas aún.</td></tr>
                )}
              </tbody>
            </Table>
          </div>
        </Tab>
      </Tabs>

      {/* Modales Editar, Eliminar y Detalle Boleta */}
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

      <Modal show={!!aEliminar} onHide={() => setAEliminar(null)} centered>
        <Modal.Header closeButton><Modal.Title>Eliminar producto</Modal.Title></Modal.Header>
        <Modal.Body>¿Seguro que deseas eliminar <strong>{aEliminar?.titulo}</strong>?</Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setAEliminar(null)}>Cancelar</Button>
          <Button variant="danger" onClick={confirmarEliminar}>Eliminar</Button>
        </Modal.Footer>
      </Modal>

      <Modal show={!!boleta} onHide={() => setBoleta(null)} centered>
        <Modal.Header closeButton><Modal.Title>Boleta #{boleta?.numero || boleta?.id}</Modal.Title></Modal.Header>
        {boleta && (
          <Modal.Body>
            <p className="mb-2">{boleta.cliente} · {fechaCorta(boleta.fecha)}</p>
            <Table size="sm">
              <thead><tr><th>Disco</th><th>Cant.</th><th>Precio</th></tr></thead>
              <tbody>
                {(boleta.items ?? []).map((i, idx) => (
                  <tr key={idx}><td>{i.titulo}</td><td>{i.cantidad}</td><td>{clp(i.precio)}</td></tr>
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