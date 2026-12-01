import { test } from 'node:test'
import assert from 'node:assert/strict'
import { multiplicadorElemental } from '../src/services/reglas/elementos.reglas.js'

test('el ciclo tiene cuatro ventajas, cuatro desventajas y neutralidad de VELO', () => {
    for (const [fuerte, debil] of [['ASCUA', 'RAIZ'], ['RAIZ', 'VENDAVAL'], ['VENDAVAL', 'CORRIENTE'], ['CORRIENTE', 'ASCUA']]) {
        assert.equal(multiplicadorElemental(fuerte, debil), 1.5)
        assert.equal(multiplicadorElemental(debil, fuerte), 0.75)
    }
    for (const elemento of ['ASCUA', 'RAIZ', 'VENDAVAL', 'CORRIENTE', 'VELO']) {
        assert.equal(multiplicadorElemental(elemento, elemento), 1)
        assert.equal(multiplicadorElemental(elemento, 'VELO'), 1)
        assert.equal(multiplicadorElemental('VELO', elemento), 1)
    }
    assert.equal(multiplicadorElemental('ASCUA', 'VENDAVAL'), 1)
})
