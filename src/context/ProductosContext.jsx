import { createContext, useContext, useEffect, useState } from 'react'
import { DISCOS } from '../data/discos'

const ProductosContext = createContext()
export const useProductos = () => useContext(ProductosContext)

const CLAVE = 'productos'

export function ProductosProvider({ children }) {
  const [productos, setProductos] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || DISCOS } catch { return DISCOS }
  })

  // Persiste los cambios y los sincroniza con otras pestañas abiertas
  useEffect(() => { localStorage.setItem(CLAVE, JSON.stringify(productos)) }, [productos])
  useEffect(() => {
    const onStorage = e => {
      if (e.key === CLAVE && e.newValue) setProductos(JSON.parse(e.newValue))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const actualizar = producto =>
    setProductos(prev => prev.map(p => (p.id === producto.id ? { ...p, ...producto } : p)))

  const cambiarStock = (id, stock) =>
    setProductos(prev => prev.map(p => (p.id === id ? { ...p, stock: Math.max(0, Number(stock) || 0) } : p)))

  // Resta del stock lo comprado: items = [{ id, cantidad }]
  const descontarStock = items =>
    setProductos(prev => prev.map(p => {
      const comprado = items.find(i => i.id === p.id)
      return comprado ? { ...p, stock: Math.max(0, p.stock - comprado.cantidad) } : p
    }))

  const eliminar = id => setProductos(prev => prev.filter(p => p.id !== id))

  return (
    <ProductosContext.Provider value={{ productos, actualizar, cambiarStock, descontarStock, eliminar }}>
      {children}
    </ProductosContext.Provider>
  )
}
