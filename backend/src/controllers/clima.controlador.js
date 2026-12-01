import { obtenerClima } from '../services/clima.services.js'
import { climaVista } from '../views/clima.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function obtener(req, res) {
    res.status(200).json(respuestaExitosa(climaVista(await obtenerClima())))
}
