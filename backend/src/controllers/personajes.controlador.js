import * as servicio from '../services/personajes.services.js'
import * as servicioUbicacion from '../services/ubicacion.services.js'
import * as servicioHistorial from '../services/historial.services.js'
import * as servicioLogros from '../services/logros.services.js'
import * as servicioMisiones from '../services/misiones.services.js'
import { personajeVista, inventarioVista, fragmentosVista } from '../views/personajes.vista.js'
import { historialVista } from '../views/historial.vista.js'
import { ubicacionVista } from '../views/ubicacion.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function crear(req, res) {
    res.status(201).json(respuestaExitosa({ personaje: personajeVista(await servicio.crear(req.usuario.id, req.body)) }))
}

export async function obtener(req, res) {
    res.status(200).json(respuestaExitosa({ personaje: personajeVista(await servicio.obtener(req.usuario.id)) }))
}

export async function inventario(req, res) {
    res.status(200).json(respuestaExitosa(inventarioVista(await servicio.inventario(req.usuario.id, req.consulta))))
}

export async function fragmentos(req, res) {
    res.status(200).json(respuestaExitosa(fragmentosVista(await servicio.fragmentos(req.usuario.id))))
}

export async function historial(req, res) {
    res.status(200).json(respuestaExitosa(historialVista(await servicioHistorial.listar(req.usuario.id, req.consulta))))
}

export async function ubicacion(req, res) {
    res.status(200).json(respuestaExitosa(ubicacionVista(await servicioUbicacion.obtenerUbicacion(req.usuario.id))))
}

export async function viajar(req, res) {
    const resultado = await servicioUbicacion.viajar(req.usuario.id, req.body.zona)
    res.json(respuestaExitosa({ ubicacion: ubicacionVista(resultado.ubicacion), eventos: resultado.eventos }))
}

export async function guardar(req, res) {
    const resultado = await servicioUbicacion.guardar(req.usuario.id)
    res.json(respuestaExitosa({ personaje: personajeVista(resultado.personaje), eventos: resultado.eventos }))
}

export async function logros(req, res) {
    res.status(200).json(respuestaExitosa(await servicioLogros.listar(req.usuario.id)))
}

export async function reclamarLogro(req, res) {
    res.status(200).json(respuestaExitosa(await servicioLogros.reclamar(req.usuario.id, req.params.codigo)))
}

export async function misiones(req, res) {
    res.status(200).json(respuestaExitosa(await servicioMisiones.listar(req.usuario.id)))
}

export async function aceptarMision(req, res) {
    res.status(200).json(respuestaExitosa(await servicioMisiones.aceptar(req.usuario.id, req.params.codigo)))
}

export async function completarMision(req, res) {
    res.status(200).json(respuestaExitosa(await servicioMisiones.completar(req.usuario.id, req.params.codigo)))
}
