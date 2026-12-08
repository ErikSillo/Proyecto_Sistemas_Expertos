import { Historial, ZonaDesbloqueada, FragmentoDesbloqueado } from '../models/index.js'
import { obtenerPersonaje, conPersonaje } from './contexto.services.js'
import { estadoProgreso } from './progreso.services.js'
import { registrar } from './historial.services.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'
import { buscarLogro, evaluarLogros } from './reglas/logros.reglas.js'

async function calcularEstadoLogros(personaje, transaction) {
    const [exploraciones, victorias, capturas, progreso, zonasDesbloqueadas, fragmentos, registrosLogros] = await Promise.all([
        Historial.count({ where: { personajeId: personaje.id, tipo: 'EXPLORACION' }, transaction }),
        Historial.count({ where: { personajeId: personaje.id, tipo: 'VICTORIA' }, transaction }),
        Historial.count({ where: { personajeId: personaje.id, tipo: 'CAPTURA' }, transaction }),
        estadoProgreso(personaje, transaction),
        ZonaDesbloqueada.count({ where: { personajeId: personaje.id }, transaction }),
        FragmentoDesbloqueado.count({ where: { personajeId: personaje.id }, transaction }),
        Historial.findAll({
            where: { personajeId: personaje.id, tipo: 'LOGRO' },
            attributes: ['datos'],
            transaction,
        }),
    ])

    const reclamados = new Set(registrosLogros.map((r) => r.datos?.codigo).filter(Boolean))
    return evaluarLogros({
        exploraciones,
        victorias,
        capturas,
        especiesCapturadas: progreso.especiesCapturadas,
        zonasDesbloqueadas,
        fragmentos,
    }, reclamados)
}

export async function listar(usuarioId) {
    const personaje = await obtenerPersonaje(usuarioId)
    const logros = await calcularEstadoLogros(personaje)
    return {
        logros,
        resumen: {
            total: logros.length,
            completados: logros.filter((l) => l.completado).length,
            reclamados: logros.filter((l) => l.reclamado).length,
            reclamables: logros.filter((l) => l.reclamable).length,
        },
    }
}

export function reclamar(usuarioId, codigo) {
    if (!buscarLogro(codigo)) {
        throw new ErrorAplicacion('NO_ENCONTRADO', 'Logro no encontrado')
    }
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        const logros = await calcularEstadoLogros(personaje, transaction)
        const logro = logros.find((l) => l.codigo === codigo)
        if (logro.reclamado) {
            throw new ErrorAplicacion('CONFLICTO', 'Ya reclamaste este logro')
        }
        if (!logro.completado) {
            throw new ErrorAplicacion('REGLA', 'Todavía no cumples los requisitos de este logro')
        }
        personaje.esquirlas += logro.recompensaEsquirlas
        await personaje.save({ transaction })
        await registrar(
            personaje,
            'LOGRO',
            `Reclamas el logro: ${logro.titulo} (+${logro.recompensaEsquirlas} esquirlas)`,
            transaction,
            { codigo: logro.codigo, esquirlas: logro.recompensaEsquirlas }
        )
        return {
            logro: { ...logro, reclamado: true, reclamable: false },
            esquirlas: personaje.esquirlas,
            eventos: [`Logro reclamado: ${logro.titulo}. Obtienes ${logro.recompensaEsquirlas} esquirlas.`],
        }
    })
}
