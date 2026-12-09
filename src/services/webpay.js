// SIMULADO: imita el flujo de Webpay Plus.
//  1) el comercio crea la transacción y recibe un token
//  2) redirige al cliente a la pasarela (/webpay/:token)
//  3) la pasarela confirma o anula y devuelve al cliente al comercio
// Con el order-payment-service real, crearTransaccion() llamará al backend,
// que usa el SDK de Transbank y devuelve { token, url }.
const CLAVE = 'webpayTx'

const leer = () => {
  try { return JSON.parse(localStorage.getItem(CLAVE)) || {} } catch { return {} }
}

export function crearTransaccion(orden) {
  const token = (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}${Math.random()}`)
    .replace(/[^a-z0-9]/gi, '')
  localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), [token]: orden }))
  return token
}

export const obtenerTransaccion = token => leer()[token] ?? null

export function cerrarTransaccion(token) {
  const todas = leer()
  delete todas[token]
  localStorage.setItem(CLAVE, JSON.stringify(todas))
}
