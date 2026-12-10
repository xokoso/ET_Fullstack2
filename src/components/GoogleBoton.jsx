import { useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import { useNavigate } from 'react-router-dom'
import { loginConGoogle } from '../services/auth'
import { useAuth } from '../context/AuthContext'

export default function GoogleBoton() {
  const { iniciarSesion } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const alExito = async ({ credential }) => {
    try {
      iniciarSesion(await loginConGoogle(credential))
      navigate('/')
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="d-flex flex-column align-items-center">
      <GoogleLogin onSuccess={alExito} onError={() => setError('Google canceló el inicio de sesión')}
        theme="filled_black" text="continue_with" />
      {error && <small className="text-danger mt-2">{error}</small>}
    </div>
  )
}