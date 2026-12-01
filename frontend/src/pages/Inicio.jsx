import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { consultarSalud } from '../services/salud.services.js'
import { obtenerToken } from '../services/api.services.js'
export default function Inicio() { const [estado,setEstado] = useState('Comprobando conexión…'); useEffect(() => { consultarSalud().then(d => setEstado(d.ok ? 'Servidor disponible' : 'Servidor no disponible')).catch(() => setEstado('Servidor no disponible')) }, []); return <main className="portada"><p className="eyebrow">GUARDIANES ELEMENTALES</p><h1>Vaelthyra</h1><p>La Orden de los Ángeles Azules te espera, Custodio.</p><div className="acciones"><Link className="boton boton--primario" to={obtenerToken() ? '/zona' : '/login'}>{obtenerToken() ? 'Continuar aventura' : 'Iniciar sesión'}</Link><Link className="boton" to="/registro">Crear cuenta</Link><Link className="boton" to="/bestiario">Ver criaturas</Link></div><small>{estado}</small></main> }
