import { elegirPonderado, aleatorio } from './aleatorio.js'

export function elegirEvento(zona, rng = aleatorio) {
    return elegirPonderado([
        { valor: 'NADA', peso: zona.probNada },
        { valor: 'CRIATURA', peso: zona.probCriatura },
        { valor: 'OBJETO', peso: zona.probObjeto }
    ], rng)
}

export function elementosFavorecidos(clima) {
    const elementos = []
    if (clima.precipitacion > 0) elementos.push('CORRIENTE')
    if (clima.temperatura >= 30) elementos.push('ASCUA')
    if (clima.viento >= 25) elementos.push('VENDAVAL')
    return elementos.length ? elementos : ['RAIZ']
}

export function modificarPesosPorClima(apariciones, clima) {
    const elementos = elementosFavorecidos(clima)
    return apariciones.map((aparicion) => ({
        ...aparicion,
        peso: aparicion.peso * (elementos.includes(aparicion.elemento) ? (aparicion.elemento === 'RAIZ' ? 1.2 : 1.5) : 1)
    }))
}
