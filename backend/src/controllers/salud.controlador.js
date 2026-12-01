import { obtenerEstado } from '../services/salud.services.js'

export async function consultarSalud(req, res) {
    const estado = await obtenerEstado()
    res.status(estado.ok ? 200 : 500).json(estado)
}
