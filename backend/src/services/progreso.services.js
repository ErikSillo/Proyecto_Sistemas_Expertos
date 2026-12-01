import {
    Criatura, Especie, Inventario, LegendarioResuelto, FragmentoLore,
    FragmentoDesbloqueado, Historial, Zona
} from '../models/index.js'
import { rangoPorNivel, progresarCriatura, progresarCustodio } from './reglas/progreso.reglas.js'
import { registrar } from './historial.services.js'

export async function estadoProgreso(personaje, transaction) {
    // El historial conserva las especies capturadas aunque luego sean liberadas.
    const criaturas = await Criatura.findAll({ where: { personajeId: personaje.id }, attributes: ['especieId'], transaction })
    const capturas = await Historial.findAll({ where: { personajeId: personaje.id, tipo: 'CAPTURA' }, attributes: ['datos'], transaction })
    const especies = new Set([...criaturas.map((c) => c.especieId), ...capturas.map((c) => c.datos.especieId)])
    especies.delete(undefined)
    return {
        nivel: personaje.nivel, especiesCapturadas: especies.size,
        objetos: await Inventario.findAll({ where: { personajeId: personaje.id }, transaction }),
        legendarios: await LegendarioResuelto.count({ where: { personajeId: personaje.id }, transaction })
    }
}

export async function evaluarFragmentos(personaje, evento, transaction) {
    const fragmentos = await FragmentoLore.findAll({ order: [['orden', 'ASC']], transaction })
    const zona = await Zona.findByPk(personaje.zonaActualId, { transaction })
    const estado = await estadoProgreso(personaje, transaction)
    const capturas = await Historial.count({ where: { personajeId: personaje.id, tipo: 'CAPTURA' }, transaction })
    const resueltos = await LegendarioResuelto.findAll({ where: { personajeId: personaje.id }, transaction })
    for (const fragmento of fragmentos) {
        let cumple = false
        switch (fragmento.condicionTipo) {
            case 'INICIO': cumple = true; break
            case 'PRIMERA_CAPTURA': cumple = capturas > 0; break
            case 'ZONA': cumple = zona.codigo === fragmento.condicionValor; break
            case 'RANGO': cumple = rangoPorNivel(personaje.nivel) === fragmento.condicionValor; break
            case 'LEGENDARIOS': cumple = estado.legendarios >= Number(fragmento.condicionValor); break
            case 'ESPECIE': {
                const especie = await Especie.findOne({ where: { codigo: fragmento.condicionValor }, transaction })
                cumple = Boolean(especie && (
                    await Criatura.count({ where: { personajeId: personaje.id, especieId: especie.id }, transaction }) ||
                    resueltos.some((resuelto) => resuelto.especieId === especie.id)
                ))
                break
            }
        }
        if (!cumple) continue
        const [, creado] = await FragmentoDesbloqueado.findOrCreate({
            where: { personajeId: personaje.id, fragmentoId: fragmento.id }, transaction
        })
        if (creado) await registrar(personaje, 'LORE', `Descubres: ${fragmento.titulo}`, transaction, { codigo: fragmento.codigo, evento })
    }
}

export async function otorgarExperiencia(personaje, ganada, transaction, criatura, ganadaCriatura = 0) {
    const nivelAnterior = personaje.nivel
    Object.assign(personaje, progresarCustodio(personaje, ganada))
    await personaje.save({ transaction })
    if (personaje.nivel > nivelAnterior) {
        await registrar(personaje, 'NIVEL_CUSTODIO', `Tu Custodio alcanza el nivel ${personaje.nivel}`, transaction)
    }
    if (rangoPorNivel(personaje.nivel) !== rangoPorNivel(nivelAnterior)) {
        await registrar(personaje, 'RANGO', `Asciendes a ${rangoPorNivel(personaje.nivel)}`, transaction)
    }
    if (criatura && ganadaCriatura) {
        const anterior = criatura.nivel
        Object.assign(criatura, progresarCriatura(criatura, criatura.especie, ganadaCriatura))
        await criatura.save({ transaction })
        if (criatura.nivel > anterior) {
            await registrar(personaje, 'NIVEL_CRIATURA', `${criatura.especie.nombre} alcanza el nivel ${criatura.nivel}`, transaction)
        }
    }
    await evaluarFragmentos(personaje, 'PROGRESO', transaction)
}
