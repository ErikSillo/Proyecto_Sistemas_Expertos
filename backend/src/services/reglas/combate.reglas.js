import { multiplicadorElemental } from './elementos.reglas.js'
import { aleatorio } from './aleatorio.js'

export const FACTOR_ATAQUE = 1.5
export const FACTOR_DEFENSA = 0.75
export const VARIACION_MINIMA = 0.85
export const FACTOR_VINCULO = 0.15
export const PROBABILIDAD_HUIDA = 0.8
export const PROBABILIDAD_HUIDA_LEGENDARIA = 0.5
export const VITALIDAD_REAPARICION = 25
export const EXPERIENCIA_CRIATURA_POR_ENEMIGO = 8
export const EXPERIENCIA_CUSTODIO_POR_ENEMIGO = 5
export const ESQUIRLAS_POR_ENEMIGO = 10
export const MAXIMO_EQUIPO = 6

export function calcularDaño({ atacante, defensor, rng = aleatorio }) {
    const multiplicador = multiplicadorElemental(atacante.elemento, defensor.elemento)
    const variacion = VARIACION_MINIMA + rng() * (1 - VARIACION_MINIMA)
    const daño = Math.max(1, Math.round(
        (atacante.ataque * FACTOR_ATAQUE - defensor.defensa * FACTOR_DEFENSA) * multiplicador * variacion
    ))
    const efectividad = multiplicador > 1 ? 'MUY_EFICAZ' : multiplicador < 1 ? 'POCO_EFICAZ' : 'NORMAL'
    return { daño, multiplicador, efectividad }
}

export const calcularVinculo = (daño) => Math.ceil(daño * FACTOR_VINCULO)

export function criaturaActiva(criaturas) {
    return criaturas.filter((criatura) => criatura.ubicacion === 'EQUIPO' && criatura.hpActual > 0)
        .sort((a, b) => a.posicion - b.posicion)[0] ?? null
}

export function estaDerrotado(personaje, criaturas) {
    return personaje.vitalidad <= 0 || criaturaActiva(criaturas) === null
}
