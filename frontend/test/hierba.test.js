import test from 'node:test'
import assert from 'node:assert/strict'
import { inclinacionHierba, roceDeBestia } from '../src/juego/hierba.js'

test('el roce aparece por un instante y solo agita las matas cercanas', () => {
  const foco = { x: 0, y: 0 }
  assert.equal(roceDeBestia(foco, foco, -1), 0)
  assert.ok(roceDeBestia(foco, foco, 160) > 0)
  assert.equal(roceDeBestia({ x: 100, y: 0 }, foco, 160), 0)
  assert.equal(roceDeBestia(foco, foco, 700), 0)
})

test('la hierba se aparta al pasar y vuelve sin oscilar al detenerse', () => {
  const origen = { x: 0, y: 0 }
  const personaje = { x: 20, y: 5 }
  const golpe = inclinacionHierba(0, origen, personaje, 2, 16, false)
  assert.ok(golpe < 0)
  let angulo = golpe
  for (let i = 0; i < 60; i++) {
    const siguiente = inclinacionHierba(angulo, origen, personaje, 0, 16, false)
    assert.ok(siguiente <= 0 && siguiente > angulo)
    angulo = siguiente
  }
  assert.ok(Math.abs(angulo) < 0.01)
  assert.equal(inclinacionHierba(0, origen, { x: 100, y: 100 }, 5, 16, true), 0)
})
