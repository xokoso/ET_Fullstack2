import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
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
    <CartProvider>
      <BrowserRouter>
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pago-exitoso" element={<Pago ok />} />
          <Route path="/pago-error" element={<Pago />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}