// src/services/productos.js
import { catalogApi } from './api'

export async function listarProductos() {
  const { data } = await catalogApi.get('/productos')
  return data
}

export async function actualizarProductoApi(producto) {
  const { data } = await catalogApi.put(`/productos/${producto.id}`, producto)
  return data
}

export async function eliminarProductoApi(id) {
  await catalogApi.delete(`/productos/${id}`)
}