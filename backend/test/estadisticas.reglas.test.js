import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calcularEstadisticas, escalarEstadistica } from '../src/services/reglas/estadisticas.reglas.js'

test('Ascualar al nivel 5 tiene HP 35, ataque 9 y defensa 7', () => {
    assert.deepEqual(calcularEstadisticas({ nivelBase: 2, hpBase: 28, ataqueBase: 7, defensaBase: 6 }, 5), { hpMax: 35, ataque: 9, defensa: 7 })
    assert.equal(escalarEstadistica(1, 1, 100), 1)
})
