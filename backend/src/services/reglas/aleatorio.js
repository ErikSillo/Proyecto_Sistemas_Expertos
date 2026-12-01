export const aleatorio = () => Math.random()

export function elegirPonderado(opciones, rng = aleatorio) {
    const validas = opciones.filter((opcion) => opcion.peso > 0)
    const total = validas.reduce((suma, opcion) => suma + opcion.peso, 0)
    if (!total) return null
    const posicion = rng() * total
    let acumulado = 0
    for (const opcion of validas) {
        acumulado += opcion.peso
        if (posicion < acumulado) return opcion.valor
    }
    return validas.at(-1).valor
}

export function enteroEntre(min, max, rng = aleatorio) {
    return Math.min(max, min + Math.floor(rng() * (max - min + 1)))
}
