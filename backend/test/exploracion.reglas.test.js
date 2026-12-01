import { test } from 'node:test'
import assert from 'node:assert/strict'
import { elegirPonderado, enteroEntre } from '../src/services/reglas/aleatorio.js'
import { modificarPesosPorClima } from '../src/services/reglas/exploracion.reglas.js'

test('la selección ponderada respeta los límites y admite listas vacías', () => {
    const opciones = [{ valor: 'A', peso: 40 }, { valor: 'B', peso: 60 }]
    for (const rng of [0, 0.39]) assert.equal(elegirPonderado(opciones, () => rng), 'A')
    for (const rng of [0.4, 0.99]) assert.equal(elegirPonderado(opciones, () => rng), 'B')
    assert.equal(elegirPonderado([], () => 0), null)
    assert.equal(enteroEntre(1, 6, () => 0), 1)
    assert.equal(enteroEntre(1, 6, () => 0.99), 6)
})

test('el clima cambia los pesos sin modificar el catálogo original y admite efectos simultáneos', () => {
    const pesos = ['ASCUA', 'RAIZ', 'CORRIENTE', 'VENDAVAL'].map((elemento) => ({ elemento, peso: 10 }))
    assert.deepEqual(modificarPesosPorClima(pesos, { temperatura: 30, precipitacion: 1, viento: 25 }).map((p) => p.peso), [15, 10, 15, 15])
    assert.deepEqual(modificarPesosPorClima(pesos, { temperatura: 20, precipitacion: 0, viento: 0 }).map((p) => p.peso), [10, 12, 10, 10])
    assert.deepEqual(pesos.map((p) => p.peso), [10, 10, 10, 10])
})
