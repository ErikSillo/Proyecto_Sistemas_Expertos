import { multiplicadorElemental } from './elementos.reglas.js'
import { aleatorio } from './aleatorio.js'

const modificadorRareza = Object.freeze({ COMUN: 1, POCO_COMUN: 0.9, RARO: 0.75, MUY_RARO: 0.6, LEGENDARIO: 0.35 })
export const PROBABILIDAD_MINIMA = 0.05
export const PROBABILIDAD_MAXIMA = 0.95

export function probabilidadCaptura({ criatura, sello }) {
    const base = 0.3 + 0.5 * (1 - criatura.hpActual / criatura.hpMax)
    const afinidad = sello.elemento ? multiplicadorElemental(sello.elemento, criatura.elemento) : 1
    const modElemental = afinidad > 1 ? 1.3 : afinidad < 1 ? 0.7 : 1
    const probabilidad = base * (sello.valor / 100) * modElemental * modificadorRareza[criatura.rareza] - 0.01 * criatura.nivel
    return Math.max(PROBABILIDAD_MINIMA, Math.min(PROBABILIDAD_MAXIMA, probabilidad))
}

export function resolverCaptura({ criatura, sello, rng = aleatorio }) {
    const probabilidad = probabilidadCaptura({ criatura, sello })
    return { probabilidad, capturada: rng() < probabilidad }
}
