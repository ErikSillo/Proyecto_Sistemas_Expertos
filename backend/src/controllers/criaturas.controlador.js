import * as servicio from '../services/criaturas.services.js'
import { criaturaVista } from '../views/criaturas.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function listar(req, res) {
    res.status(200).json(respuestaExitosa({ criaturas: (await servicio.listar(req.usuario.id, req.consulta)).map(criaturaVista) }))
}

export async function obtener(req, res) {
    res.status(200).json(respuestaExitosa({ criatura: criaturaVista(await servicio.obtener(req.usuario.id, req.params.id)) }))
}

export async function actualizar(req, res) {
    res.status(200).json(respuestaExitosa({ criatura: criaturaVista(await servicio.actualizar(req.usuario.id, req.params.id, req.body)) }))
}

export async function liberar(req, res) {
    res.status(200).json(respuestaExitosa(await servicio.liberar(req.usuario.id, req.params.id)))
}

export async function curar(req, res) {
    const resultado = await servicio.curar(req.usuario.id, req.params.id, req.body.objeto)
    res.json(respuestaExitosa({ criatura: criaturaVista(resultado.criatura), eventos: resultado.eventos }))
}
