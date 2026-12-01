import { comprar } from '../services/compras.services.js'
import { compraVista } from '../views/compras.vista.js'
import { respuestaExitosa } from '../views/respuesta.vista.js'

export async function crear(req, res) {
    res.status(201).json(respuestaExitosa(compraVista(await comprar(req.usuario.id, req.body))))
}
