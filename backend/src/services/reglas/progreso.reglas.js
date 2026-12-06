import { calcularEstadisticas } from './estadisticas.reglas.js'

export const EXPERIENCIA_POR_NIVEL_CRIATURA = 20
export const EXPERIENCIA_POR_NIVEL_CUSTODIO = 50

export function rangoPorNivel(nivel) {
    return nivel >= 8 ? 'Ángel Azul' : nivel >= 5 ? 'Ala Azul' : nivel >= 3 ? 'Custodio del Velo' : 'Aspirante Azul'
}

export function progresarCriatura(criatura, especie, ganada) {
    let nivel = criatura.nivel
    let experiencia = criatura.experiencia + ganada
    while (experiencia >= nivel * EXPERIENCIA_POR_NIVEL_CRIATURA) {
        experiencia -= nivel * EXPERIENCIA_POR_NIVEL_CRIATURA
        nivel += 1
    }
    return { ...estadisticasAlNivel(criatura, especie, nivel), experiencia }
}

export function estadisticasAlNivel(criatura, especie, nivel) {
    const estadisticas = calcularEstadisticas(especie, nivel)
    return {
        nivel, ...estadisticas,
        hpActual: Math.min(estadisticas.hpMax, criatura.hpActual + estadisticas.hpMax - criatura.hpMax)
    }
}

export function progresarCustodio(personaje, ganada) {
    const experiencia = personaje.experiencia + ganada
    return { experiencia, nivel: 1 + Math.floor(experiencia / EXPERIENCIA_POR_NIVEL_CUSTODIO) }
}

export function cumpleRequisito(zona, estado) {
    const valor = zona.requisitoValor
    let cumple = false
    let motivo = 'Requisito de zona desconocido.'
    switch (zona.requisitoTipo) {
        case 'NINGUNO': cumple = true; break
        case 'NIVEL':
            cumple = estado.nivel >= valor
            motivo = `Requiere nivel ${valor} de Custodio (tienes ${estado.nivel}).`
            break
        case 'ESPECIES_CAPTURADAS':
            cumple = estado.especiesCapturadas >= valor
            motivo = `Necesitas capturar ${valor} especies distintas (tienes ${estado.especiesCapturadas}).`
            break
        case 'OBJETO':
            cumple = estado.objetos.some((objeto) => objeto.objetoId === zona.requisitoObjetoId && objeto.cantidad > 0)
            motivo = `Necesitas ${zona.requisitoObjeto?.nombre ?? 'el objeto requerido'}.`
            break
        case 'LEGENDARIOS':
            cumple = estado.legendarios >= valor
            motivo = `Debes enfrentar a los tres Guardianes (llevas ${estado.legendarios}).`
            break
    }
    return { cumple, motivo: cumple ? null : motivo }
}
