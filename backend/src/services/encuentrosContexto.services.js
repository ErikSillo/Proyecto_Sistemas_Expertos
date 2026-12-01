import { Encuentro, Especie } from '../models/index.js'
import { obtenerEquipo } from './contexto.services.js'
import { criaturaActiva } from './reglas/combate.reglas.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

export async function contextoEncuentro(personaje, encuentro, transaction) {
    return {
        encuentro, personaje,
        especie: await Especie.findByPk(encuentro.especieId, { transaction }),
        activa: criaturaActiva(await obtenerEquipo(personaje, transaction))
    }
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
