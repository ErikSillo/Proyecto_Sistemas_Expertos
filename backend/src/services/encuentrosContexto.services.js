import { Criatura, Encuentro, Especie } from '../models/index.js'
import { obtenerEquipo } from './contexto.services.js'
import { criaturaActiva } from './reglas/combate.reglas.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

export async function contextoEncuentro(personaje, encuentro, transaction) {
    return {
        encuentro, personaje,
        especie: await Especie.findByPk(encuentro.especieId, { transaction }),
        activa: await obtenerActiva(personaje, encuentro, transaction)
    }
}

export const necesitaElegir = encuentro =>
    encuentro.estado === 'ACTIVO' && encuentro.hpActual > 0 && encuentro.turno === 1 && !encuentro.criaturaElegidaId

export async function obtenerActiva(personaje, encuentro, transaction) {
    if (necesitaElegir(encuentro)) return null
    if (encuentro.criaturaElegidaId) {
        const elegida = await Criatura.findOne({
            where: { id: encuentro.criaturaElegidaId, personajeId: personaje.id },
            include: { model: Especie, as: 'especie' }, transaction
        })
        if (elegida?.hpActual > 0) return elegida
    }
    return criaturaActiva(await obtenerEquipo(personaje, transaction))
}

export async function bloquearEncuentro(personaje, id, turno, transaction) {
    const encuentro = await Encuentro.findOne({
        where: { id, personajeId: personaje.id }, transaction, lock: transaction.LOCK.UPDATE
    })
    if (!encuentro) throw new ErrorAplicacion('NO_ENCONTRADO', 'Encuentro no encontrado')
    if (encuentro.estado !== 'ACTIVO') throw new ErrorAplicacion('CONFLICTO', 'El encuentro ya terminó')
    if (encuentro.turno !== turno) throw new ErrorAplicacion('CONFLICTO', 'El turno enviado está desfasado')
    return encuentro
}
