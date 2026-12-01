import { Aparicion, ZonaObjeto, Especie, Objeto, Zona, Encuentro, LegendarioResuelto, Inventario } from '../models/index.js'
import { conPersonaje, sinEncuentro, obtenerEquipo, agregarObjeto } from './contexto.services.js'
import { criaturaActiva } from './reglas/combate.reglas.js'
import { elegirEvento, modificarPesosPorClima } from './reglas/exploracion.reglas.js'
import { aleatorio, elegirPonderado } from './reglas/aleatorio.js'
import { calcularEstadisticas } from './reglas/estadisticas.reglas.js'
import { obtenerClima } from './clima.services.js'
import { contextoEncuentro } from './encuentrosContexto.services.js'
import { registrar } from './historial.services.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'
import { logger } from '../utils/logger.js'

export async function explorar(usuarioId, rng = aleatorio) {
    // La espera de red ocurre antes de bloquear al personaje.
    const clima = await obtenerClima()
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        await sinEncuentro(personaje, transaction)
        const zona = await Zona.findByPk(personaje.zonaActualId, { transaction })
        if (!zona.explorable) throw new ErrorAplicacion('REGLA', 'No puedes explorar en esta zona')
        if (personaje.vitalidad <= 0 || !criaturaActiva(await obtenerEquipo(personaje, transaction))) {
            throw new ErrorAplicacion('REGLA', 'Necesitas vitalidad y una criatura del equipo con HP para explorar')
        }
        const tipo = elegirEvento(zona, rng)
        let resultado = { resultado: 'NADA', eventos: ['El sendero está en calma. No encuentras nada.'] }
        if (tipo === 'CRIATURA') {
            const resueltos = await LegendarioResuelto.findAll({ where: { personajeId: personaje.id }, transaction })
            const filas = await Aparicion.findAll({ where: { zonaId: zona.id }, include: [{ model: Especie, as: 'especie' }], order: [['especieId', 'ASC']], transaction })
            const disponibles = filas.filter((fila) => !resueltos.some((r) => r.especieId === fila.especieId))
            const aparicion = elegirPonderado(modificarPesosPorClima(disponibles.map((fila) => ({
                valor: fila, peso: fila.peso, elemento: fila.especie.elemento
            })), clima), rng)
            if (aparicion) {
                const especie = aparicion.especie
                const estadisticas = calcularEstadisticas(especie, especie.nivelBase)
                const encuentro = await Encuentro.create({
                    personajeId: personaje.id, zonaId: zona.id, especieId: especie.id,
                    nivel: especie.nivelBase, ...estadisticas, hpActual: estadisticas.hpMax
                }, { transaction })
                resultado = {
                    resultado: 'CRIATURA', encuentro: await contextoEncuentro(personaje, encuentro, transaction),
                    eventos: ['Algo se mueve entre la hierba…', `¡Un ${especie.nombre} salvaje (nivel ${especie.nivelBase}) aparece!`]
                }
                await registrar(personaje, 'ENCUENTRO', `Encuentras a ${especie.nombre}`, transaction, { encuentroId: encuentro.id })
                logger.info('Encuentro iniciado', { id: encuentro.id })
            }
        } else if (tipo === 'OBJETO') {
            const filas = await ZonaObjeto.findAll({ where: { zonaId: zona.id }, include: [{ model: Objeto, as: 'objeto' }], order: [['objetoId', 'ASC']], transaction })
            const inventario = await Inventario.findAll({ where: { personajeId: personaje.id }, transaction })
            const disponibles = filas.filter((fila) => fila.objeto.tipo !== 'CLAVE' || !inventario.some((i) => i.objetoId === fila.objetoId && i.cantidad > 0))
            const hallazgo = elegirPonderado(disponibles.map((fila) => ({ valor: fila, peso: fila.peso })), rng)
            if (hallazgo) {
                await agregarObjeto(personaje, hallazgo.objetoId, 1, transaction)
                resultado = { resultado: 'OBJETO', objeto: hallazgo.objeto, eventos: [`Encuentras ${hallazgo.objeto.nombre}.`] }
                await registrar(personaje, 'OBJETO_ENCONTRADO', resultado.eventos[0], transaction, { codigo: hallazgo.objeto.codigo })
            }
        }
        await registrar(personaje, 'EXPLORACION', `Exploras ${zona.nombre}: ${resultado.resultado}`, transaction)
        return resultado
    })
}
