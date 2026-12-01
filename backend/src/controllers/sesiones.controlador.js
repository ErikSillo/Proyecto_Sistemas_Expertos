import { iniciarSesion } from '../services/sesiones.services.js'
import { sesionVista } from '../views/sesiones.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function crear(req, res) {
    res.json(respuestaExitosa(sesionVista(await iniciarSesion(req.body))))
}
