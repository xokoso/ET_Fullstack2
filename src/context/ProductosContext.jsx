import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { DISCOS } from '../data/discos'
import {
  listarProductos,
  actualizarProductoApi,
  eliminarProductoApi,
} from '../services/productos'

const ProductosContext = createContext({
  productos: DISCOS,
  actualizar: () => {},
  cambiarStock: () => {},
  descontarStock: () => {},
  eliminar: () => {},
})
export const useProductos = () => useContext(ProductosContext)

export function ProductosProvider({ children }) {
  const [productos, setProductos] = useState(DISCOS)

  const cargar = useCallback(async () => {
    try {
      const data = await listarProductos()
      if (Array.isArray(data) && data.length > 0) setProductos(data)
    } catch {
      // mantiene respaldo local si el servicio no responde
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const persistir = async (id, cambios) => {
    setProductos(prev => prev.map(p => (p.id === id ? { ...p, ...cambios } : p)))
    try {
      const actualizado = await actualizarProductoApi({ id, ...cambios })
      if (actualizado && typeof actualizado === 'object') {
        setProductos(prev => prev.map(p => (p.id === id ? { ...p, ...actualizado } : p)))
      }
    } catch { /* sin conexión */ }
  }

  const actualizar = producto => persistir(producto.id, producto)
  const cambiarStock = (id, stock) => persistir(id, { stock: Math.max(0, Number(stock) || 0) })

  const descontarStock = items => {
    setProductos(prev => prev.map(p => {
      const comprado = items.find(i => i.id === p.id)
      if (!comprado) return p
      const stock = Math.max(0, p.stock - comprado.cantidad)
      actualizarProductoApi({ id: p.id, stock }).catch(() => {})
      return { ...p, stock }
    }))
  }

  const eliminar = id => {
    setProductos(prev => prev.filter(p => p.id !== id))
    eliminarProductoApi(id).catch(() => {})
  }

  return (
    <ProductosContext.Provider value={{ productos, actualizar, cambiarStock, descontarStock, eliminar }}>
      {children}
    </ProductosContext.Provider>
  )
}