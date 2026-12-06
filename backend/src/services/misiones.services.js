import { Historial } from '../models/index.js'
import { obtenerPersonaje, conPersonaje, obtenerEquipo } from './contexto.services.js'
import { otorgarExperiencia } from './progreso.services.js'
import { registrar } from './historial.services.js'
import { criaturaActiva } from './reglas/combate.reglas.js'
import { buscarMision, evaluarMisiones } from './reglas/misiones.reglas.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

async function calcularEstadoMisiones(personaje, transaction) {
    const [exploraciones, victorias, capturas, objetos, registrosAceptadas, registrosCompletadas] = await Promise.all([
        Historial.count({ where: { personajeId: personaje.id, tipo: 'EXPLORACION' }, transaction }),
        Historial.count({ where: { personajeId: personaje.id, tipo: 'VICTORIA' }, transaction }),
        Historial.count({ where: { personajeId: personaje.id, tipo: 'CAPTURA' }, transaction }),
        Historial.count({ where: { personajeId: personaje.id, tipo: 'OBJETO_ENCONTRADO' }, transaction }),
        Historial.findAll({
            where: { personajeId: personaje.id, tipo: 'MISION_ACEPTADA' },
            attributes: ['datos'],
            transaction,
        }),
        Historial.findAll({
            where: { personajeId: personaje.id, tipo: 'MISION_COMPLETADA' },
            attributes: ['datos'],
            transaction,
        }),
    ])

    const conteosPorTipo = {
        EXPLORACION: exploraciones,
        VICTORIA: victorias,
        CAPTURA: capturas,
        OBJETO_ENCONTRADO: objetos,
    }
    const aceptadas = {}
    for (const reg of registrosAceptadas) {
        if (reg.datos?.codigo) {
            aceptadas[reg.datos.codigo] = Number(reg.datos.conteoInicial ?? 0)
        }
    }
    const completadas = registrosCompletadas.map((reg) => reg.datos?.codigo).filter(Boolean)

    return {
        conteosPorTipo,
        misiones: evaluarMisiones({ conteosPorTipo, aceptadas, completadas }),
    }
}

export async function listar(usuarioId) {
    const personaje = await obtenerPersonaje(usuarioId)
    const { misiones } = await calcularEstadoMisiones(personaje)
    return {
        misiones,
        resumen: {
            total: misiones.length,
            activas: misiones.filter((m) => m.estado === 'EN_CURSO' || m.estado === 'LISTA').length,
            listas: misiones.filter((m) => m.completable).length,
            completadas: misiones.filter((m) => m.estado === 'COMPLETADA').length,
        },
    }
}

export function aceptar(usuarioId, codigo) {
    if (!buscarMision(codigo)) {
        throw new ErrorAplicacion('NO_ENCONTRADO', 'Misión no encontrada')
    }
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        const { conteosPorTipo, misiones } = await calcularEstadoMisiones(personaje, transaction)
        const mision = misiones.find((m) => m.codigo === codigo)
        if (mision.estado !== 'DISPONIBLE') {
            throw new ErrorAplicacion('CONFLICTO', 'Esta misión ya fue aceptada o completada')
        }
        await registrar(
            personaje,
            'MISION_ACEPTADA',
            `Aceptas el encargo del Gremio: ${mision.titulo}`,
            transaction,
            { codigo: mision.codigo, conteoInicial: conteosPorTipo[mision.tipoEvento] ?? 0 }
        )
        return {
            mision: { ...mision, estado: 'EN_CURSO', progreso: 0, aceptable: false, completable: false },
            eventos: [`Encargo aceptado: ${mision.titulo}.`],
        }
    })
}

export function completar(usuarioId, codigo) {
    if (!buscarMision(codigo)) {
        throw new ErrorAplicacion('NO_ENCONTRADO', 'Misión no encontrada')
    }
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        const { misiones } = await calcularEstadoMisiones(personaje, transaction)
        const mision = misiones.find((m) => m.codigo === codigo)
        if (mision.estado === 'COMPLETADA') {
            throw new ErrorAplicacion('CONFLICTO', 'Ya cobraste esta misión')
        }
        if (mision.estado === 'DISPONIBLE') {
            throw new ErrorAplicacion('REGLA', 'Primero debes aceptar esta misión en el Gremio')
        }
        if (!mision.completable) {
            throw new ErrorAplicacion('REGLA', 'Todavía no completas el objetivo de esta misión')
        }
        personaje.esquirlas += mision.recompensaEsquirlas
        const equipo = await obtenerEquipo(personaje, transaction)
        const activa = criaturaActiva(equipo)
        const expCriatura = activa ? mision.recompensaExpCriatura : 0
        await otorgarExperiencia(personaje, mision.recompensaExpCustodio, transaction, activa, expCriatura)
        await registrar(
            personaje,
            'MISION_COMPLETADA',
            `Completas el encargo: ${mision.titulo} (+${mision.recompensaEsquirlas} esquirlas, +${mision.recompensaExpCustodio} XP)`,
            transaction,
            {
                codigo: mision.codigo,
                esquirlas: mision.recompensaEsquirlas,
                expCustodio: mision.recompensaExpCustodio,
                expCriatura,
            }
        )
        return {
            mision: { ...mision, estado: 'COMPLETADA', progreso: mision.meta, aceptable: false, completable: false },
            esquirlas: personaje.esquirlas,
            nivel: personaje.nivel,
            eventos: [`Misión completada: ${mision.titulo}. Obtienes ${mision.recompensaEsquirlas} esquirlas y ${mision.recompensaExpCustodio} XP.`],
        }
    })
}
