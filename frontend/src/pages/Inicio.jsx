import { useEffect, useState } from 'react'
import { consultarSalud } from '../services/salud.services.js'

export default function Inicio() {
    const [estado, setEstado] = useState('comprobando...')

    useEffect(() => {
        consultarSalud()
        .then((d) => setEstado(d.ok ? 'API y base de datos conectadas' : 'Error en la API'))
        .catch(() => setEstado('Sin conexión con la API'))
    }, [])

    return <h1>Aventura Web - {estado}</h1>
}
