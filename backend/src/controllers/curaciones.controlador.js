import { curar } from '../services/curaciones.services.js'
import { curacionVista } from '../views/curaciones.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function crear(req, res) {
    res.status(201).json(respuestaExitosa(curacionVista(await curar(req.usuario.id))))
}
