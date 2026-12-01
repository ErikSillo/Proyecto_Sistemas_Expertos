import { Criatura, Especie, Zona } from '../models/index.js'
import { obtenerPersonaje, conPersonaje, sinEncuentro, obtenerEquipo, consumirObjeto } from './contexto.services.js'
import { registrar } from './historial.services.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'
import { MAXIMO_EQUIPO } from './reglas/combate.reglas.js'

async function buscarPropia(personaje, id, transaction) {
    const criatura = await Criatura.findOne({ where: { id, personajeId: personaje.id }, include: [{ model: Especie, as: 'especie' }], transaction })
    if (!criatura) throw new ErrorAplicacion('NO_ENCONTRADO', 'Criatura no encontrada')
    return criatura
}

export async function listar(usuarioId, { ubicacion }) {
    const personaje = await obtenerPersonaje(usuarioId)
    return Criatura.findAll({
        where: { personajeId: personaje.id, ...(ubicacion ? { ubicacion } : {}) },
        include: [{ model: Especie, as: 'especie' }], order: [['posicion', 'ASC NULLS LAST'], ['capturadaEn', 'ASC'], ['id', 'ASC']]
    })
}

export async function obtener(usuarioId, id) {
    return buscarPropia(await obtenerPersonaje(usuarioId), id)
}

export function actualizar(usuarioId, id, datos) {
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        await sinEncuentro(personaje, transaction)
        const criatura = await buscarPropia(personaje, id, transaction)
        if (datos.ubicacion !== undefined || datos.posicion !== undefined) {
            const zona = await Zona.findByPk(personaje.zonaActualId, { transaction })
            if (!zona.tieneCuracion) throw new ErrorAplicacion('REGLA', 'Solo puedes reorganizar el equipo en una zona con curación')
            const equipo = await obtenerEquipo(personaje, transaction)
            const destino = datos.ubicacion ?? criatura.ubicacion
            if (destino === 'DEPOSITO') {
                if (datos.posicion !== undefined) throw new ErrorAplicacion('REGLA', 'Las criaturas del depósito no tienen posición')
                if (criatura.ubicacion === 'EQUIPO' && equipo.length <= 1) throw new ErrorAplicacion('REGLA', 'Debes conservar al menos una criatura en el equipo')
                criatura.ubicacion = 'DEPOSITO'
                criatura.posicion = null
            } else {
                const posicion = datos.posicion ?? criatura.posicion ?? Array.from({ length: MAXIMO_EQUIPO }, (_, i) => i + 1)
                    .find((i) => !equipo.some((c) => c.posicion === i))
                if (!posicion) throw new ErrorAplicacion('REGLA', 'El equipo está lleno')
                const ocupante = equipo.find((c) => c.posicion === posicion && c.id !== criatura.id)
                if (ocupante) {
                    // La unicidad es diferible: el intercambio se comprueba al confirmar.
                    ocupante.ubicacion = criatura.ubicacion
                    ocupante.posicion = criatura.posicion
                    await ocupante.save({ transaction })
                }
                criatura.ubicacion = 'EQUIPO'
                criatura.posicion = posicion
            }
        }
        if (datos.apodo !== undefined) criatura.apodo = datos.apodo
        await criatura.save({ transaction })
        return criatura
    })
}

export function liberar(usuarioId, id) {
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        await sinEncuentro(personaje, transaction)
        const criatura = await buscarPropia(personaje, id, transaction)
        if (criatura.ubicacion === 'EQUIPO' && (await obtenerEquipo(personaje, transaction)).length <= 1) {
            throw new ErrorAplicacion('REGLA', 'No puedes liberar la última criatura del equipo')
        }
        await criatura.destroy({ transaction })
        await registrar(personaje, 'LIBERACION', `Liberas a ${criatura.especie.nombre}`, transaction)
        return { eventos: [`Liberas a ${criatura.especie.nombre}.`] }
    })
}

export function curar(usuarioId, id, codigo) {
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        await sinEncuentro(personaje, transaction)
        const criatura = await buscarPropia(personaje, id, transaction)
        if (criatura.hpActual <= 0) throw new ErrorAplicacion('REGLA', 'Una criatura caída necesita curación en un santuario')
        if (criatura.hpActual >= criatura.hpMax) throw new ErrorAplicacion('REGLA', 'La criatura ya tiene todos sus HP')
        const objeto = await consumirObjeto(personaje, codigo, 'CURACION', transaction)
        criatura.hpActual = Math.min(criatura.hpMax, criatura.hpActual + objeto.valor)
        await criatura.save({ transaction })
        await registrar(personaje, 'CURACION', `Curas a ${criatura.especie.nombre} con ${objeto.nombre}`, transaction)
        return { criatura, eventos: [`Usas ${objeto.nombre}.`] }
    })
}
