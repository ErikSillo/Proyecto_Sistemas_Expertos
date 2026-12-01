import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calcularDaño, calcularVinculo, criaturaActiva, estaDerrotado } from '../src/services/reglas/combate.reglas.js'

test('el daño tiene mínimo 1 y aumenta con la ventaja elemental', () => {
    const atacante = { ataque: 10, elemento: 'ASCUA' }
    const normal = calcularDaño({ atacante, defensor: { defensa: 5, elemento: 'ASCUA' }, rng: () => 0 })
    const ventaja = calcularDaño({ atacante, defensor: { defensa: 5, elemento: 'RAIZ' }, rng: () => 0 })
    assert.ok(ventaja.daño > normal.daño)
    assert.equal(ventaja.efectividad, 'MUY_EFICAZ')
    assert.equal(calcularDaño({ atacante, defensor: { defensa: 999, elemento: 'RAIZ' }, rng: () => 0 }).daño, 1)
    assert.equal(calcularVinculo(1), 1)
    assert.equal(calcularVinculo(10), 2)
})

test('la criatura activa ignora el depósito y las caídas; la derrota tiene dos causas', () => {
    const criaturas = [
        { id: 1, posicion: 1, ubicacion: 'EQUIPO', hpActual: 0 },
        { id: 2, posicion: 3, ubicacion: 'EQUIPO', hpActual: 5 },
        { id: 3, posicion: 2, ubicacion: 'EQUIPO', hpActual: 4 },
        { id: 4, posicion: null, ubicacion: 'DEPOSITO', hpActual: 100 }
    ]
    assert.equal(criaturaActiva(criaturas).id, 3)
    assert.equal(criaturas[0].id, 1)
    assert.equal(estaDerrotado({ vitalidad: 0 }, criaturas), true)
    assert.equal(estaDerrotado({ vitalidad: 100 }, []), true)
    assert.equal(estaDerrotado({ vitalidad: 100 }, criaturas), false)
})
