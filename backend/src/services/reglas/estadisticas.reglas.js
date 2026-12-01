export const CRECIMIENTO_POR_NIVEL = 0.08

export function escalarEstadistica(base, nivel, nivelBase) {
    return Math.max(1, Math.round(base * (1 + CRECIMIENTO_POR_NIVEL * (nivel - nivelBase))))
}

export function calcularEstadisticas(especie, nivel) {
    return {
        hpMax: escalarEstadistica(especie.hpBase, nivel, especie.nivelBase),
        ataque: escalarEstadistica(especie.ataqueBase, nivel, especie.nivelBase),
        defensa: escalarEstadistica(especie.defensaBase, nivel, especie.nivelBase)
    }
}
