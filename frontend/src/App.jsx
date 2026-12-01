import { useEffect } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import Inicio from './pages/Inicio.jsx'
import Login from './pages/Login.jsx'
import Zona from './pages/Zona.jsx'
import { Protegida, Marco, Registro, CrearCustodio, Bestiario, Encuentro, Equipo, Inventario, Tienda, Historial, Archivo, Mapa, NoEncontrada } from './pages/Juego.jsx'
import './juego.css'
export default function App() { const navegar = useNavigate(); useEffect(() => { const salir = () => navegar('/login', { replace: true }); window.addEventListener('vaelthyra:sesion-expirada', salir); return () => window.removeEventListener('vaelthyra:sesion-expirada', salir) }, [navegar]); return <Routes><Route path="/" element={<Inicio />} /><Route path="/login" element={<Login />} /><Route path="/registro" element={<Registro />} /><Route path="/bestiario" element={<Bestiario />} /><Route element={<Protegida />}><Route path="/personaje/nuevo" element={<CrearCustodio />} /><Route path="/encuentro" element={<Encuentro />} /><Route element={<Marco />}><Route path="/zona" element={<Zona />} /><Route path="/equipo" element={<Equipo />} /><Route path="/inventario" element={<Inventario />} /><Route path="/tienda" element={<Tienda />} /><Route path="/historial" element={<Historial />} /><Route path="/archivo" element={<Archivo />} /><Route path="/mapa" element={<Mapa />} /></Route></Route><Route path="*" element={<NoEncontrada />} /></Routes> }
