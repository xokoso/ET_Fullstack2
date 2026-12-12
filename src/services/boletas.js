// src/services/boletas.js
import { orderApi } from './api'

export async function listarBoletas() {
  const { data } = await orderApi.get('/boletas')
  return data
}

export async function crearBoleta(payload) {
  const { data } = await orderApi.post('/boletas', payload)
  return data
}