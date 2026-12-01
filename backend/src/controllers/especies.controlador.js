import * as servicio from '../services/especies.services.js'
import { especieVista } from '../views/especies.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function listar(req, res) {
    res.status(200).json(respuestaExitosa({ especies: (await servicio.listar(req.consulta)).map(especieVista) }))
}

export async function obtener(req, res) {
    res.status(200).json(respuestaExitosa({ especie: especieVista(await servicio.obtener(req.params.codigo)) }))
}
