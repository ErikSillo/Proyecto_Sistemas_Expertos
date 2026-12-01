import { Historial } from '../models/index.js'
import { obtenerPersonaje } from './contexto.services.js'

export function registrar(personaje, tipo, descripcion, transaction, datos = {}) {
    return Historial.create({ personajeId: personaje.id, tipo, descripcion, datos }, { transaction })
}

export async function listar(usuarioId, { tipo, pagina = 1, limite = 10 }) {
    const personaje = await obtenerPersonaje(usuarioId)
    const { rows, count } = await Historial.findAndCountAll({
        where: { personajeId: personaje.id, ...(tipo ? { tipo } : {}) },
        limit: limite, offset: (pagina - 1) * limite, order: [['creadoEn', 'DESC'], ['id', 'DESC']]
    })
    return { registros: rows, pagina, limite, total: count }
}
