import { registrar } from '../services/usuarios.services.js'
import { usuarioVista } from '../views/usuarios.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function crear(req, res) {
    const usuario = await registrar(req.body)
    res.status(201).json(respuestaExitosa({ usuario: usuarioVista(usuario) }))
}
