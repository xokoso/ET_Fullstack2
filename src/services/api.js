import axios from 'axios'

export const catalogApi = axios.create({
  baseURL: import.meta.env.VITE_API_CATALOG_URL || 'http://localhost:8082/api/v1',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

export const orderApi = axios.create({
  baseURL: import.meta.env.VITE_API_ORDER_URL || 'http://localhost:8083/api/v1',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

const attachToken = (config) => {
  try {
    const sesion = JSON.parse(localStorage.getItem('sesion') || 'null')
    if (sesion?.token) {
      config.headers.Authorization = `Bearer ${sesion.token}`
    }
  } catch {
    // Ignorar errores de lectura de sesión
  }
  return config
}

catalogApi.interceptors.request.use(attachToken)
orderApi.interceptors.request.use(attachToken)