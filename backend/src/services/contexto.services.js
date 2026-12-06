import { Op } from 'sequelize'
import { sequelize, Personaje, Criatura, Especie, Encuentro, Objeto, Inventario } from '../models/index.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

export async function obtenerPersonaje(usuarioId, transaction) {
    const personaje = await Personaje.findOne({
        where: { usuarioId }, transaction, ...(transaction ? { lock: transaction.LOCK.UPDATE } : {})
    })
    if (!personaje) throw new ErrorAplicacion('NO_ENCONTRADO', 'Aún no has creado tu Custodio')
    return personaje
}

// Todas las escrituras del jugador bloquean primero esta misma fila.
// Esto ordena compras, viajes, capturas y turnos simultáneos del mismo dueño.
export function conPersonaje(usuarioId, operacion) {
    return sequelize.transaction(async (transaction) => operacion(await obtenerPersonaje(usuarioId, transaction), transaction))
}

export async function sinEncuentro(personaje, transaction) {
    const activo = await Encuentro.findOne({ where: { personajeId: personaje.id, estado: 'ACTIVO' }, transaction })
    if (activo) throw new ErrorAplicacion('CONFLICTO', 'Tienes un encuentro activo')
}

export function obtenerEquipo(personaje, transaction) {
    return Criatura.findAll({
        where: { personajeId: personaje.id, ubicacion: 'EQUIPO' },
        include: [{ model: Especie, as: 'especie' }], order: [['posicion', 'ASC']], transaction
    })
}

export async function puedeExplorar(personaje, transaction) {
    if (personaje.vitalidad <= 0) return false
    const disponible = await Criatura.findOne({
        attributes: ['id'], where: { personajeId: personaje.id, hpActual: { [Op.gt]: 0 } }, transaction
    })
    return Boolean(disponible)
}

export async function agregarObjeto(personaje, objetoId, cantidad, transaction) {
    const [registro] = await Inventario.findOrCreate({
        where: { personajeId: personaje.id, objetoId }, defaults: { cantidad: 0 }, transaction
    })
    registro.cantidad += cantidad
    await registro.save({ transaction })
    return registro
}

export async function consumirObjeto(personaje, codigo, tipo, transaction) {
    const objeto = await Objeto.findOne({ where: { codigo }, transaction })
    if (!objeto || objeto.tipo !== tipo) throw new ErrorAplicacion('REGLA', `Necesitas un objeto de tipo ${tipo}`)
    const registro = await Inventario.findOne({ where: { personajeId: personaje.id, objetoId: objeto.id }, transaction })
    if (!registro || registro.cantidad <= 0) throw new ErrorAplicacion('REGLA', 'No tienes ese objeto en el inventario')
    registro.cantidad -= 1
    await registro.save({ transaction })
    return objeto
}
