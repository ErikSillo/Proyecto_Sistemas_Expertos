import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calcularDaño, calcularEspecial, calcularVinculo, criaturaActiva, especialDisponible, estaDerrotado } from '../src/services/reglas/combate.reglas.js'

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

test('especialDisponible habilita la técnica elemental en turnos pares', () => {
    assert.equal(especialDisponible(1), false)
    assert.equal(especialDisponible(2), true)
    assert.equal(especialDisponible(3), false)
    assert.equal(especialDisponible(4), true)
})

test('calcularEspecial supera el daño normal y devuelve el nombre según elemento', () => {
    const defensor = { defensa: 5, elemento: 'RAIZ' }
    const normal = calcularDaño({ atacante: { ataque: 10, elemento: 'ASCUA' }, defensor, rng: () => 0.5 })
    const espAscua = calcularEspecial({ atacante: { ataque: 10, elemento: 'ASCUA' }, defensor, rng: () => 0.5 })
    assert.ok(espAscua.daño > normal.daño)
    assert.equal(espAscua.habilidad.nombre, 'Llamarada Solar')

    const espVendaval = calcularEspecial({ atacante: { ataque: 10, elemento: 'VENDAVAL' }, defensor, rng: () => 0.5 })
    assert.equal(espVendaval.habilidad.nombre, 'Ráfaga Cortante')
    assert.equal(espVendaval.habilidad.ignoraGuardia, true)

    const espRaiz = calcularEspecial({ atacante: { ataque: 10, elemento: 'RAIZ' }, defensor, rng: () => 0.5 })
    assert.equal(espRaiz.habilidad.nombre, 'Brote Vital')
    assert.equal(espRaiz.habilidad.curaPropioPorcentaje, 0.15)
})
