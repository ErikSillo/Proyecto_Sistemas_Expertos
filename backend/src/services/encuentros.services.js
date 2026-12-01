import { Encuentro, Especie, Criatura, LegendarioResuelto } from '../models/index.js'
import { obtenerPersonaje, conPersonaje, obtenerEquipo, consumirObjeto } from './contexto.services.js'
import { bloquearEncuentro, contextoEncuentro } from './encuentrosContexto.services.js'
import { aleatorio } from './reglas/aleatorio.js'
import {
    calcularDaño, calcularVinculo, criaturaActiva, estaDerrotado, PROBABILIDAD_HUIDA,
    PROBABILIDAD_HUIDA_LEGENDARIA, VITALIDAD_REAPARICION, EXPERIENCIA_CRIATURA_POR_ENEMIGO,
    EXPERIENCIA_CUSTODIO_POR_ENEMIGO, ESQUIRLAS_POR_ENEMIGO, MAXIMO_EQUIPO
} from './reglas/combate.reglas.js'
import { resolverCaptura } from './reglas/captura.reglas.js'
import { otorgarExperiencia, evaluarFragmentos } from './progreso.services.js'
import { registrar } from './historial.services.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'
import { logger } from '../utils/logger.js'

export async function obtenerActivo(usuarioId) {
    const personaje = await obtenerPersonaje(usuarioId)
    const encuentro = await Encuentro.findOne({ where: { personajeId: personaje.id, estado: 'ACTIVO' } })
    if (!encuentro) throw new ErrorAplicacion('NO_ENCONTRADO', 'No tienes un encuentro activo')
    return contextoEncuentro(personaje, encuentro)
}

function mensajeDaño(nombre, golpe) {
    const eficacia = golpe.efectividad === 'MUY_EFICAZ' ? ' ¡Es muy eficaz!' : golpe.efectividad === 'POCO_EFICAZ' ? ' Es poco eficaz.' : ''
    logger.debug('Daño calculado', { daño: golpe.daño, multiplicador: golpe.multiplicador })
    return `${nombre} ataca: ${golpe.daño} de daño.${eficacia}`
}

export function actuar(usuarioId, id, datos, accion, rng = aleatorio) {
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        const encuentro = await bloquearEncuentro(personaje, id, datos.turno, transaction)
        const equipo = await obtenerEquipo(personaje, transaction)
        const activa = criaturaActiva(equipo)
        if (estaDerrotado(personaje, equipo)) throw new ErrorAplicacion('REGLA', 'No puedes actuar sin vitalidad y una criatura disponible')
        const especie = await Especie.findByPk(encuentro.especieId, { transaction })
        const salvaje = { ...encuentro.get({ plain: true }), elemento: especie.elemento, rareza: especie.rareza }
        const eventos = []
        let recompensas
        let probabilidad

        const resolverLegendario = async (resultado) => {
            if (especie.rareza === 'LEGENDARIO') {
                await LegendarioResuelto.findOrCreate({
                    where: { personajeId: personaje.id, especieId: especie.id }, defaults: { resultado }, transaction
                })
            }
        }

        if (accion === 'ATAQUE') {
            const golpe = calcularDaño({ atacante: { ataque: activa.ataque, elemento: activa.especie.elemento }, defensor: salvaje, rng })
            encuentro.hpActual = Math.max(0, encuentro.hpActual - golpe.daño)
            eventos.push(mensajeDaño(activa.apodo ?? activa.especie.nombre, golpe))
            if (!encuentro.hpActual) {
                encuentro.estado = 'VICTORIA'
                recompensas = {
                    experiencia: encuentro.nivel * EXPERIENCIA_CRIATURA_POR_ENEMIGO,
                    esquirlas: encuentro.nivel * ESQUIRLAS_POR_ENEMIGO
                }
                personaje.esquirlas += recompensas.esquirlas
                await resolverLegendario('DERROTADO')
                await otorgarExperiencia(personaje, encuentro.nivel * EXPERIENCIA_CUSTODIO_POR_ENEMIGO,
                    transaction, activa, recompensas.experiencia)
                eventos.push(`¡Victoria! Obtienes ${recompensas.esquirlas} esquirlas.`)
                await registrar(personaje, 'VICTORIA', `Vences a ${especie.nombre}`, transaction, { encuentroId: encuentro.id })
            }
        } else if (accion === 'CAPTURA') {
            const sello = await consumirObjeto(personaje, datos.objeto, 'SELLO', transaction)
            const captura = resolverCaptura({ criatura: salvaje, sello, rng })
            probabilidad = captura.probabilidad
            if (captura.capturada) {
                const posicion = Array.from({ length: MAXIMO_EQUIPO }, (_, i) => i + 1)
                    .find((i) => !equipo.some((criatura) => criatura.posicion === i))
                await Criatura.create({
                    personajeId: personaje.id, especieId: especie.id, nivel: encuentro.nivel,
                    hpMax: encuentro.hpMax, hpActual: encuentro.hpActual, ataque: encuentro.ataque, defensa: encuentro.defensa,
                    ubicacion: posicion ? 'EQUIPO' : 'DEPOSITO', posicion: posicion ?? null
                }, { transaction })
                encuentro.estado = 'CAPTURADA'
                await resolverLegendario('CAPTURADO')
                await registrar(personaje, 'CAPTURA', `Te vinculas con ${especie.nombre}`, transaction, { especieId: especie.id, encuentroId: encuentro.id })
                await otorgarExperiencia(personaje, encuentro.nivel * EXPERIENCIA_CUSTODIO_POR_ENEMIGO, transaction)
                eventos.push(`¡Has capturado a ${especie.nombre}!${posicion ? '' : ' Va al depósito porque el equipo está lleno.'}`)
                logger.info('Captura realizada', { encuentroId: encuentro.id })
            } else eventos.push(`El sello no logra vincular a ${especie.nombre}.`)
        } else if (accion === 'CURACION') {
            if (activa.hpActual >= activa.hpMax) throw new ErrorAplicacion('REGLA', 'La criatura activa ya tiene todos sus HP')
            const objeto = await consumirObjeto(personaje, datos.objeto, 'CURACION', transaction)
            activa.hpActual = Math.min(activa.hpMax, activa.hpActual + objeto.valor)
            await activa.save({ transaction })
            eventos.push(`Usas ${objeto.nombre} sobre ${activa.apodo ?? activa.especie.nombre}.`)
        } else if (accion === 'HUIDA') {
            const probabilidadHuida = especie.rareza === 'LEGENDARIO' ? PROBABILIDAD_HUIDA_LEGENDARIA : PROBABILIDAD_HUIDA
            if (rng() < probabilidadHuida) {
                encuentro.estado = 'HUIDA'
                eventos.push('Escapas del encuentro.')
                await registrar(personaje, 'HUIDA', `Escapas de ${especie.nombre}`, transaction)
            } else eventos.push('No consigues escapar.')
        } else throw new Error('Acción de encuentro desconocida')

        if (encuentro.estado === 'ACTIVO') {
            const golpe = calcularDaño({ atacante: salvaje, defensor: { defensa: activa.defensa, elemento: activa.especie.elemento }, rng })
            activa.hpActual = Math.max(0, activa.hpActual - golpe.daño)
            const vinculo = calcularVinculo(golpe.daño)
            personaje.vitalidad = Math.max(0, personaje.vitalidad - vinculo)
            await activa.save({ transaction })
            eventos.push(mensajeDaño(especie.nombre, golpe), `Tu Custodio pierde ${vinculo} de vitalidad por el vínculo.`)
            if (estaDerrotado(personaje, equipo)) {
                encuentro.estado = 'DERROTA'
                personaje.zonaActualId = personaje.puntoReaparicionId
                personaje.vitalidad = Math.max(personaje.vitalidad, VITALIDAD_REAPARICION)
                eventos.push('Has caído. Regresas a tu punto de reaparición conservando tus criaturas.')
                await registrar(personaje, 'DERROTA', `Caes ante ${especie.nombre}`, transaction)
                logger.info('Derrota y reaparición', { personajeId: personaje.id })
            } else if (!activa.hpActual) {
                eventos.push(`Entra ${criaturaActiva(equipo).especie.nombre} para continuar el combate.`)
            }
        }
        encuentro.turno += 1
        if (encuentro.estado !== 'ACTIVO') encuentro.finalizadoEn = new Date()
        await encuentro.save({ transaction })
        await personaje.save({ transaction })
        await evaluarFragmentos(personaje, encuentro.estado, transaction)
        return {
            resultado: encuentro.estado === 'ACTIVO' ? 'CONTINUA' : encuentro.estado,
            encuentro: await contextoEncuentro(personaje, encuentro, transaction), eventos, recompensas, probabilidad
        }
    })
}
