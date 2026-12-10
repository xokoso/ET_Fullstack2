import { createContext, useContext, useState } from 'react'

const AuthContext = createContext()
export const useAuth = () => useContext(AuthContext)

const leer = (clave, defecto) => {
  try { return JSON.parse(localStorage.getItem(clave)) ?? defecto } catch { return defecto }
}

// SIMULADO: usuarios y sesión viven en localStorage.
// Cuando exista el auth-user-service, estas funciones llamarán al backend
// (y la contraseña se guarda hasheada allá, nunca en el navegador).
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => leer('sesion', null))

  const iniciarSesion = u => {
    const publico = { ...u }
    delete publico.password
    localStorage.setItem('sesion', JSON.stringify(publico))
    setUsuario(publico)
  }

  const registrar = datos => {
    const usuarios = leer('usuarios', [])
    const correo = datos.correo.trim().toLowerCase()
    if (usuarios.some(u => u.correo === correo)) {
      return { ok: false, error: 'Ya existe una cuenta con ese correo.' }
    }
    const nuevo = { id: Date.now(), ...datos, correo }
    localStorage.setItem('usuarios', JSON.stringify([...usuarios, nuevo]))
    iniciarSesion(nuevo)
    return { ok: true }
  }

  const login = (correo, password) => {
    const u = leer('usuarios', []).find(
      x => x.correo === correo.trim().toLowerCase() && x.password === password
    )
    if (!u) return { ok: false, error: 'Correo o contraseña incorrectos.' }
    iniciarSesion(u)
    return { ok: true }
  }

  const logout = () => {
    localStorage.removeItem('sesion')
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, registrar, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
