import { createContext, useContext, useState } from 'react'

const AuthContext = createContext()
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sesion')) } catch { return null }
  })

  const iniciarSesion = datos => {
    localStorage.setItem('sesion', JSON.stringify(datos))
    setUsuario(datos)
  }

  const cerrarSesion = () => {
    localStorage.removeItem('sesion')
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  )
}