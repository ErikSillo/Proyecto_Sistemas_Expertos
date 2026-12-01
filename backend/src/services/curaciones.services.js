import { Zona, Criatura, Especie } from '../models/index.js'
import { conPersonaje, sinEncuentro } from './contexto.services.js'
import { obtener } from './personajes.services.js'
import { registrar } from './historial.services.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

export function curar(usuarioId) {
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        await sinEncuentro(personaje, transaction)
        const zona = await Zona.findByPk(personaje.zonaActualId, { transaction })
        if (!zona.tieneCuracion) throw new ErrorAplicacion('REGLA', 'Esta zona no tiene curación')
        const criaturas = await Criatura.findAll({ where: { personajeId: personaje.id }, include: [{ model: Especie, as: 'especie' }], transaction })
        for (const criatura of criaturas) {
            criatura.hpActual = criatura.hpMax
            await criatura.save({ transaction })
        }
        personaje.vitalidad = personaje.vitalidadMax
        await personaje.save({ transaction })
        await registrar(personaje, 'CURACION', `Restauras tu equipo y vitalidad en ${zona.nombre}`, transaction)
        return { personaje: await obtener(usuarioId, transaction), criaturas, eventos: ['Todas tus criaturas y tu vitalidad han sido restauradas.'] }
    })
}
