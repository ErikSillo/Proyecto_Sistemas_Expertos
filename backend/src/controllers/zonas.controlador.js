import { listarZonas } from '../services/ubicacion.services.js'
import { zonasVista } from '../views/ubicacion.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function listar(req, res) {
    res.status(200).json(respuestaExitosa(zonasVista(await listarZonas(req.usuario.id))))
}
