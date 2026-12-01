import { explorar } from '../services/exploraciones.services.js'
import { exploracionVista } from '../views/exploraciones.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function crear(req, res) {
    res.status(201).json(respuestaExitosa(exploracionVista(await explorar(req.usuario.id))))
}
