import { aplicarGuardia, elegirAccionSalvaje } from './reglas/turno.reglas.js'
import { Encuentro, Especie, Criatura, LegendarioResuelto } from '../models/index.js'
import { obtenerPersonaje, conPersonaje, obtenerEquipo, consumirObjeto } from './contexto.services.js'
import { bloquearEncuentro, contextoEncuentro, necesitaElegir, obtenerActiva } from './encuentrosContexto.services.js'
import { aleatorio } from './reglas/aleatorio.js'
import {
    calcularDaño, calcularEspecial, calcularVinculo, criaturaActiva, especialDisponible,
    VITALIDAD_REAPARICION, EXPERIENCIA_CRIATURA_POR_ENEMIGO,
    EXPERIENCIA_CUSTODIO_POR_ENEMIGO, ESQUIRLAS_POR_ENEMIGO, MAXIMO_EQUIPO
} from './reglas/combate.reglas.js'
import { resolverCaptura } from './reglas/captura.reglas.js'
import { estadisticasAlNivel } from './reglas/progreso.reglas.js'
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
        if (accion === 'ELECCION') {
            if (!necesitaElegir(encuentro)) throw new ErrorAplicacion('CONFLICTO', 'Ya elegiste tu criatura')
            const elegida = await Criatura.findOne({
                where: { id: datos.criaturaId, personajeId: personaje.id }, transaction
            })
            if (!elegida) throw new ErrorAplicacion('NO_ENCONTRADO', 'Criatura no encontrada')
            if (elegida.hpActual <= 0) throw new ErrorAplicacion('REGLA', 'Esa criatura necesita curación')
            await encuentro.update({ criaturaElegidaId: elegida.id }, { transaction })
            return { resultado: 'CONTINUA', encuentro: await contextoEncuentro(personaje, encuentro, transaction), eventos: [] }
        }

        const trasVictoria = encuentro.hpActual === 0
        if (trasVictoria !== ['CAPTURA', 'CIERRE'].includes(accion)) {
            throw new ErrorAplicacion('CONFLICTO', trasVictoria ? 'Decide si quieres capturar a la criatura vencida' : 'La captura solo está disponible después de ganar')
        }
        if (accion === 'HUIDA') {
            await encuentro.update({ estado: 'HUIDA', turno: encuentro.turno + 1, finalizadoEn: new Date() }, { transaction })
            const contexto = await contextoEncuentro(personaje, encuentro, transaction)
            await registrar(personaje, 'HUIDA', `Escapas de ${contexto.especie.nombre}`, transaction)
            return {
                resultado: 'HUIDA', encuentro: contexto, eventos: ['Escapas del encuentro.'],
                acciones: { propia: accion, salvaje: null, ataqueSalvaje: false }
            }
        }
        if (necesitaElegir(encuentro)) throw new ErrorAplicacion('CONFLICTO', 'Elige una criatura antes de combatir')
        let activa = await obtenerActiva(personaje, encuentro, transaction)
        if (!trasVictoria && (!activa || personaje.vitalidad <= 0)) {
            throw new ErrorAplicacion('REGLA', 'No puedes actuar sin vitalidad y una criatura disponible')
        }
        const accionSalvaje = trasVictoria ? null : elegirAccionSalvaje(rng)
        const acciones = { propia: accion, salvaje: accionSalvaje, ataqueSalvaje: false }
        const especie = await Especie.findByPk(encuentro.especieId, { transaction })
        const salvaje = { ...encuentro.get({ plain: true }), elemento: especie.elemento, rareza: especie.rareza }
        const eventos = []
        let recompensas
        let probabilidad

        const resolverLegendario = async (resultado) => {
            if (especie.rareza === 'LEGENDARIO') {
                const [registro, creado] = await LegendarioResuelto.findOrCreate({
                    where: { personajeId: personaje.id, especieId: especie.id }, defaults: { resultado }, transaction
                })
                if (!creado && resultado === 'CAPTURADO') await registro.update({ resultado }, { transaction })
            }
        }

        const registrarVictoria = async () => {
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

        if (accionSalvaje === 'DEFENSA') eventos.push(`${especie.nombre} se defiende.`)
        if (accion === 'ATAQUE') {
            const golpe = aplicarGuardia(calcularDaño({ atacante: { ataque: activa.ataque, elemento: activa.especie.elemento }, defensor: salvaje, rng }), accionSalvaje)
            encuentro.hpActual = Math.max(0, encuentro.hpActual - golpe.daño)
            eventos.push(mensajeDaño(activa.apodo ?? activa.especie.nombre, golpe))
            if (!encuentro.hpActual) await registrarVictoria()
        } else if (accion === 'ESPECIAL') {
            if (!especialDisponible(encuentro.turno)) {
                throw new ErrorAplicacion('REGLA', 'La técnica elemental aún se está recargando')
            }
            const base = calcularEspecial({ atacante: { ataque: activa.ataque, elemento: activa.especie.elemento }, defensor: salvaje, rng })
            const golpe = base.habilidad.ignoraGuardia ? base : aplicarGuardia(base, accionSalvaje)
            encuentro.hpActual = Math.max(0, encuentro.hpActual - golpe.daño)
            const eficacia = golpe.efectividad === 'MUY_EFICAZ' ? ' ¡Es muy eficaz!' : golpe.efectividad === 'POCO_EFICAZ' ? ' Es poco eficaz.' : ''
            const nombrePropio = activa.apodo ?? activa.especie.nombre
            eventos.push(`${nombrePropio} desata ${base.habilidad.nombre}: ${golpe.daño} de daño.${eficacia}`)
            if (base.habilidad.curaPropioPorcentaje && activa.hpActual < activa.hpMax) {
                const cura = Math.max(2, Math.round(activa.hpMax * base.habilidad.curaPropioPorcentaje))
                activa.hpActual = Math.min(activa.hpMax, activa.hpActual + cura)
                await activa.save({ transaction })
                eventos.push(`${nombrePropio} recupera ${cura} HP.`)
            }
            if (base.habilidad.curaVitalidad && personaje.vitalidad < personaje.vitalidadMax) {
                const curaVit = Math.min(base.habilidad.curaVitalidad, personaje.vitalidadMax - personaje.vitalidad)
                personaje.vitalidad += curaVit
                eventos.push(`Tu Custodio recupera ${curaVit} de vitalidad.`)
            }
            if (!encuentro.hpActual) await registrarVictoria()
        } else if (accion === 'DEFENSA') {
            eventos.push(`${activa.apodo ?? activa.especie.nombre} se defiende.`)
        } else if (accion === 'CIERRE') {
            encuentro.estado = 'VICTORIA'
        } else if (accion === 'CAPTURA') {
            const sello = await consumirObjeto(personaje, datos.objeto, 'SELLO', transaction)
            const captura = resolverCaptura({ criatura: salvaje, sello, rng })
            probabilidad = captura.probabilidad
            if (captura.capturada) {
                const propia = await Criatura.findOne({
                    where: { personajeId: personaje.id, especieId: especie.id },
                    order: [['nivel', 'DESC'], ['id', 'ASC']], transaction
                })
                if (propia) {
                    await propia.update(estadisticasAlNivel(propia, especie, propia.nivel + 1), { transaction })
                    const mejora = `${propia.apodo ?? especie.nombre} sube al nivel ${propia.nivel}`
                    await registrar(personaje, 'NIVEL_CRIATURA', mejora, transaction, { criaturaId: propia.id })
                    eventos.push(`¡${mejora} gracias a la captura!`)
                } else {
                    const posicion = Array.from({ length: MAXIMO_EQUIPO }, (_, i) => i + 1)
                        .find((i) => !equipo.some((criatura) => criatura.posicion === i))
                    await Criatura.create({
                        personajeId: personaje.id, especieId: especie.id, nivel: encuentro.nivel,
                        hpMax: encuentro.hpMax, hpActual: 1, ataque: encuentro.ataque, defensa: encuentro.defensa,
                        ubicacion: posicion ? 'EQUIPO' : 'DEPOSITO', posicion: posicion ?? null
                    }, { transaction })
                    eventos.push(`¡Has capturado a ${especie.nombre}!${posicion ? '' : ' Va al depósito porque el equipo está lleno.'}`)
                }
                encuentro.estado = 'CAPTURADA'
                await resolverLegendario('CAPTURADO')
                await registrar(personaje, 'CAPTURA', `Te vinculas con ${especie.nombre}`, transaction, { especieId: especie.id, encuentroId: encuentro.id })
                logger.info('Captura realizada', { encuentroId: encuentro.id })
            } else {
                encuentro.estado = 'VICTORIA'
                eventos.push(`El sello no logra vincular a ${especie.nombre}.`)
            }
        } else if (accion === 'RELEVO') {
            const elegida = await Criatura.findOne({
                where: { id: datos.criaturaId, personajeId: personaje.id },
                include: [{ model: Especie, as: 'especie' }],
                transaction
            })
            if (!elegida) throw new ErrorAplicacion('NO_ENCONTRADO', 'Criatura no encontrada')
            if (elegida.hpActual <= 0) throw new ErrorAplicacion('REGLA', 'Esa criatura necesita curación')
            if (activa && elegida.id === activa.id) throw new ErrorAplicacion('REGLA', 'Esa criatura ya está combatiendo')
            encuentro.criaturaElegidaId = elegida.id
            activa = elegida
            eventos.push(`Relevas a ${activa.apodo ?? activa.especie.nombre} al frente del combate.`)
        } else if (accion === 'CURACION') {
            if (activa.hpActual >= activa.hpMax) throw new ErrorAplicacion('REGLA', 'La criatura activa ya tiene todos sus HP')
            const objeto = await consumirObjeto(personaje, datos.objeto, 'CURACION', transaction)
            activa.hpActual = Math.min(activa.hpMax, activa.hpActual + objeto.valor)
            await activa.save({ transaction })
            eventos.push(`Usas ${objeto.nombre} sobre ${activa.apodo ?? activa.especie.nombre}.`)
        } else throw new Error('Acción de encuentro desconocida')

        if (encuentro.estado === 'ACTIVO' && encuentro.hpActual > 0 && accionSalvaje === 'ATAQUE') {
            acciones.ataqueSalvaje = true
            const golpe = aplicarGuardia(calcularDaño({ atacante: salvaje, defensor: { defensa: activa.defensa, elemento: activa.especie.elemento }, rng }), accion)
            activa.hpActual = Math.max(0, activa.hpActual - golpe.daño)
            const vinculo = calcularVinculo(golpe.daño)
            personaje.vitalidad = Math.max(0, personaje.vitalidad - vinculo)
            await activa.save({ transaction })
            eventos.push(mensajeDaño(especie.nombre, golpe), `Tu Custodio pierde ${vinculo} de vitalidad por el vínculo.`)
            const siguiente = criaturaActiva(equipo.filter(criatura => criatura.id !== activa.id))
            if (personaje.vitalidad <= 0 || (!activa.hpActual && !siguiente)) {
                encuentro.estado = 'DERROTA'
                personaje.zonaActualId = personaje.puntoReaparicionId
                personaje.vitalidad = Math.max(personaje.vitalidad, VITALIDAD_REAPARICION)
                eventos.push('Has caído. Regresas a tu punto de reaparición conservando tus criaturas.')
                await registrar(personaje, 'DERROTA', `Caes ante ${especie.nombre}`, transaction)
                logger.info('Derrota y reaparición', { personajeId: personaje.id })
            } else if (!activa.hpActual) {
                eventos.push(`Entra ${siguiente.especie.nombre} para continuar el combate.`)
            }
        }
        encuentro.turno += 1
        if (encuentro.estado !== 'ACTIVO') encuentro.finalizadoEn = new Date()
        await encuentro.save({ transaction })
        await personaje.save({ transaction })
        await evaluarFragmentos(personaje, encuentro.estado, transaction)
        return {
            resultado: encuentro.estado === 'ACTIVO' ? encuentro.hpActual === 0 ? 'VICTORIA' : 'CONTINUA' : encuentro.estado,
            encuentro: await contextoEncuentro(personaje, encuentro, transaction), eventos, recompensas, probabilidad, acciones
        }
    })
}
