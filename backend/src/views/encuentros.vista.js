import { necesitaElegir } from '../services/encuentrosContexto.services.js'
import { especialDisponible, habilidadPorElemento } from '../services/reglas/combate.reglas.js'

export function encuentroVista({ encuentro: e, personaje, especie, activa }) {
    const hab = activa ? habilidadPorElemento(activa.especie.elemento) : null
    return {
        id: e.id, estado: e.estado, turno: e.turno,
        necesitaElegir: necesitaElegir(e),
        puedeCapturar: e.estado === 'ACTIVO' && e.hpActual === 0,
        especialDisponible: e.estado === 'ACTIVO' && e.hpActual > 0 && especialDisponible(e.turno),
        habilidadEspecial: hab ? { nombre: hab.nombre, descripcion: hab.descripcion } : null,
        salvaje: {
            especie: { codigo: especie.codigo, nombre: especie.nombre, elemento: especie.elemento, rareza: especie.rareza },
            nivel: e.nivel, hpActual: e.hpActual, hpMax: e.hpMax, ataque: e.ataque, defensa: e.defensa
        },
        criaturaActiva: activa ? {
            id: activa.id, nombre: activa.apodo ?? activa.especie.nombre, elemento: activa.especie.elemento,
            nivel: activa.nivel, hpActual: activa.hpActual, hpMax: activa.hpMax, ataque: activa.ataque, defensa: activa.defensa
        } : null,
        custodio: { vitalidad: personaje.vitalidad, vitalidadMax: personaje.vitalidadMax }
    }
}

export function resultadoTurnoVista(resultado) {
    return {
        resultado: resultado.resultado, encuentro: encuentroVista(resultado.encuentro), eventos: resultado.eventos,
        ...(resultado.acciones ? { acciones: resultado.acciones } : {}),
        ...(resultado.recompensas ? { recompensas: resultado.recompensas } : {}),
        ...(resultado.probabilidad === undefined ? {} : { probabilidad: Number(resultado.probabilidad.toFixed(2)) })
    }
}
