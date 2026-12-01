import { Routes, Route } from 'react-router-dom'
import Inicio from './pages/Inicio'
import Login from './pages/Login'
import Zona from './pages/Zona.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/login" element={<Login />} />
      <Route path="/zona" element={<Zona />} />
      {/* Nuevas pantallas: agregar aquí su <Route> */}
    </Routes>
  )
}
