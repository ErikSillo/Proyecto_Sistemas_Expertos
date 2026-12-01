export function encuentroVista({ encuentro: e, personaje, especie, activa }) {
    return {
        id: e.id, estado: e.estado, turno: e.turno,
        salvaje: {
            especie: { codigo: especie.codigo, nombre: especie.nombre, elemento: especie.elemento, rareza: especie.rareza },
            nivel: e.nivel, hpActual: e.hpActual, hpMax: e.hpMax
        },
        criaturaActiva: activa ? {
            id: activa.id, nombre: activa.apodo ?? activa.especie.nombre, elemento: activa.especie.elemento,
            nivel: activa.nivel, hpActual: activa.hpActual, hpMax: activa.hpMax
        } : null,
        custodio: { vitalidad: personaje.vitalidad, vitalidadMax: personaje.vitalidadMax }
    }
}

export function resultadoTurnoVista(resultado) {
    return {
        resultado: resultado.resultado, encuentro: encuentroVista(resultado.encuentro), eventos: resultado.eventos,
        ...(resultado.recompensas ? { recompensas: resultado.recompensas } : {}),
        ...(resultado.probabilidad === undefined ? {} : { probabilidad: Number(resultado.probabilidad.toFixed(2)) })
    }
}
