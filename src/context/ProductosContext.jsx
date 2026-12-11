import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { DISCOS } from '../data/discos'

const API_CATALOG = import.meta.env.VITE_API_CATALOG_URL || 'http://localhost:8082/api/v1'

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
      const res = await fetch(`${API_CATALOG}/productos`)
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data) && data.length > 0) setProductos(data)
      }
    } catch {
      // mantiene respaldo local si el servicio no responde
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const persistir = async (id, cambios) => {
    setProductos(prev => prev.map(p => (p.id === id ? { ...p, ...cambios } : p)))
    try {
      const res = await fetch(`${API_CATALOG}/productos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cambios),
      })
      if (res.ok) {
        const actualizado = await res.json()
        setProductos(prev => prev.map(p => (p.id === id ? actualizado : p)))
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
      fetch(`${API_CATALOG}/productos/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock }),
      }).catch(() => {})
      return { ...p, stock }
    }))
  }

  const eliminar = id => {
    setProductos(prev => prev.filter(p => p.id !== id))
    fetch(`${API_CATALOG}/productos/${id}`, { method: 'DELETE' }).catch(() => {})
  }

  return (
    <ProductosContext.Provider value={{ productos, actualizar, cambiarStock, descontarStock, eliminar }}>
      {children}
    </ProductosContext.Provider>
  )
}