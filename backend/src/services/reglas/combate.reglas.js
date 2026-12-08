import { multiplicadorElemental } from './elementos.reglas.js'
import { aleatorio } from './aleatorio.js'

export const FACTOR_ATAQUE = 1.5
export const FACTOR_DEFENSA = 0.75
export const VARIACION_MINIMA = 0.85
export const FACTOR_VINCULO = 0.15
export const VITALIDAD_REAPARICION = 25
export const EXPERIENCIA_CRIATURA_POR_ENEMIGO = 8
export const EXPERIENCIA_CUSTODIO_POR_ENEMIGO = 5
export const ESQUIRLAS_POR_ENEMIGO = 10
export const MAXIMO_EQUIPO = 6

export const HABILIDADES_ELEMENTALES = {
    ASCUA: { nombre: 'Llamarada Solar', multiplicador: 1.5, descripcion: 'Descarga ígnea de alto impacto.' },
    RAIZ: { nombre: 'Brote Vital', multiplicador: 1.3, curaPropioPorcentaje: 0.15, descripcion: 'Ataca y regenera 15% de HP.' },
    CORRIENTE: { nombre: 'Marea Serena', multiplicador: 1.35, curaVitalidad: 4, descripcion: 'Ataca y restaura 4 de vitalidad.' },
    VENDAVAL: { nombre: 'Ráfaga Cortante', multiplicador: 1.4, ignoraGuardia: true, descripcion: 'Atraviesa la guardia del rival.' },
    VELO: { nombre: 'Pulso Umbral', multiplicador: 1.45, curaVitalidad: 2, descripcion: 'Energía del Velo que fortalece el vínculo.' },
}

export const habilidadPorElemento = (elemento) => HABILIDADES_ELEMENTALES[elemento] ?? HABILIDADES_ELEMENTALES.VELO

export const especialDisponible = (turno) => turno >= 2 && turno % 2 === 0

export function calcularEspecial({ atacante, defensor, rng = aleatorio }) {
    const base = calcularDaño({ atacante, defensor, rng })
    const habilidad = habilidadPorElemento(atacante.elemento)
    return {
        ...base,
        daño: Math.max(1, Math.round(base.daño * habilidad.multiplicador)),
        habilidad,
    }
}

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
