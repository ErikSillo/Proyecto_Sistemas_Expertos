import { obtenerActivo, actuar } from '../services/encuentros.services.js'
import { encuentroVista, resultadoTurnoVista } from '../views/encuentros.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function obtener(req, res) {
    res.json(respuestaExitosa({ encuentro: encuentroVista(await obtenerActivo(req.usuario.id)) }))
}

async function resolver(req, res, accion) {
    const resultado = await actuar(req.usuario.id, req.params.id, req.body, accion)
    res.json(respuestaExitosa(resultadoTurnoVista(resultado)))
}

export const atacar = (req, res) => resolver(req, res, 'ATAQUE')
export const especial = (req, res) => resolver(req, res, 'ESPECIAL')
export const capturar = (req, res) => resolver(req, res, 'CAPTURA')
export const curar = (req, res) => resolver(req, res, 'CURACION')
export const huir = (req, res) => resolver(req, res, 'HUIDA')
export const elegir = (req, res) => resolver(req, res, 'ELECCION')
export const relevar = (req, res) => resolver(req, res, 'RELEVO')
export const defender = (req, res) => resolver(req, res, 'DEFENSA')
export const cerrar = (req, res) => resolver(req, res, 'CIERRE')
