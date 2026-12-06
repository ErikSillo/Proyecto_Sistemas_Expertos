import { test } from 'node:test'
import assert from 'node:assert/strict'
import { elegirAccionSalvaje, aplicarGuardia } from '../src/services/reglas/turno.reglas.js'

test('la criatura salvaje elige una acción y la guardia reduce el daño', () => {
    assert.equal(elegirAccionSalvaje(() => 0), 'ATAQUE')
    assert.equal(elegirAccionSalvaje(() => 0.99), 'DEFENSA')
    assert.equal(aplicarGuardia({ daño: 9 }, 'DEFENSA').daño, 5)
    assert.equal(aplicarGuardia({ daño: 9 }, 'ATAQUE').daño, 9)
})
