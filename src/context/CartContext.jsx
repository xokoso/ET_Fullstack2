import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext()
export const useCart = () => useContext(CartContext)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('carrito')) || [] } catch { return [] }
  })

  useEffect(() => { localStorage.setItem('carrito', JSON.stringify(items)) }, [items])

  const agregar = (disco, cantidad = 1) => setItems(prev => {
    const existe = prev.find(i => i.id === disco.id)
    if (existe) return prev.map(i => i.id === disco.id ? { ...i, cantidad: i.cantidad + cantidad } : i)
    const { id, titulo, artista, precio, imagen } = disco
    return [...prev, { id, titulo, artista, precio, imagen, cantidad }]
  })

  const cambiarCantidad = (id, cantidad) => setItems(prev =>
    cantidad < 1 ? prev.filter(i => i.id !== id) : prev.map(i => i.id === id ? { ...i, cantidad } : i))

  const quitar = id => setItems(prev => prev.filter(i => i.id !== id))
  const vaciar = () => setItems([])

  const cantidadTotal = items.reduce((s, i) => s + i.cantidad, 0)
  const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0)

  return (
    <CartContext.Provider value={{ items, agregar, cambiarCantidad, quitar, vaciar, cantidadTotal, total }}>
      {children}
    </CartContext.Provider>
  )
}