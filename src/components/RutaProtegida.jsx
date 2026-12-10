import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Si no hay sesión, manda a /login y recuerda a dónde volver.
export default function RutaProtegida({ children }) {
  const { usuario } = useAuth()
  const location = useLocation()

  if (!usuario) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, aviso: 'Debes iniciar sesión para comprar.' }}
      />
    )
  }
  return children
}
