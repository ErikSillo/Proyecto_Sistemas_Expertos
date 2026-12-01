import { test } from 'node:test'
import assert from 'node:assert/strict'
import { probabilidadCaptura, resolverCaptura } from '../src/services/reglas/captura.reglas.js'

const criatura = { nivel: 2, hpActual: 20, hpMax: 30, elemento: 'RAIZ', rareza: 'COMUN' }
const sello = { valor: 100, elemento: null }

test('menos HP y un sello superior aumentan la captura; rareza y afinidad opuesta la reducen', () => {
    const normal = probabilidadCaptura({ criatura, sello })
    assert.ok(probabilidadCaptura({ criatura: { ...criatura, hpActual: 1 }, sello }) > normal)
    assert.ok(probabilidadCaptura({ criatura, sello: { ...sello, valor: 150 } }) > normal)
    assert.ok(probabilidadCaptura({ criatura, sello: { ...sello, elemento: 'VENDAVAL' } }) < normal)
    assert.ok(probabilidadCaptura({ criatura, sello: { ...sello, elemento: 'ASCUA' } }) > normal)
    assert.ok(probabilidadCaptura({ criatura: { ...criatura, rareza: 'LEGENDARIO' }, sello }) < normal)
    assert.equal(resolverCaptura({ criatura, sello, rng: () => 0 }).capturada, true)
    assert.equal(resolverCaptura({ criatura, sello, rng: () => 0.99 }).capturada, false)
})

test('la probabilidad respeta los límites 0.05 y 0.95', () => {
    assert.equal(probabilidadCaptura({ criatura: { ...criatura, nivel: 100 }, sello }), 0.05)
    assert.equal(probabilidadCaptura({ criatura: { ...criatura, hpActual: 1 }, sello: { valor: 10000 } }), 0.95)
})
