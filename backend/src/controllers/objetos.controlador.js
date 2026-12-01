import * as servicio from '../services/objetos.services.js'
import { objetoVista } from '../views/objetos.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function listar(req, res) {
    res.status(200).json(respuestaExitosa({ objetos: (await servicio.listar(req.consulta)).map(objetoVista) }))
}
