import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { CartProvider } from './context/CartContext'
import { ProductosProvider } from './context/ProductosContext'
import { AuthProvider } from './context/AuthContext'
import RutaProtegida from './components/RutaProtegida'
import Webpay from './pages/Webpay'
import Navigation from './components/Navigation'
import Home from './pages/Home'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Admin from './pages/Admin'
import Carrito from './pages/Carrito'
import Checkout from './pages/Checkout'
import Pago from './pages/Pago'

export default function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <ProductosProvider>
          <CartProvider>
            <BrowserRouter>
              <Navigation />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Registro />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/checkout" element={<RutaProtegida><Checkout /></RutaProtegida>} />
                <Route path="/webpay/:token" element={<RutaProtegida><Webpay /></RutaProtegida>} />
                <Route path="/pago-exitoso" element={<Pago ok />} />
                <Route path="/pago-error" element={<Pago />} />
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </ProductosProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  )
}