import assert from 'node:assert/strict'
import test from 'node:test'
import { encuadreMinimapa } from '../src/juego/minimapa.js'

test('el encuadre sigue al Custodio y se detiene en los bordes del escenario', () => {
  assert.deepEqual(encuadreMinimapa(480, 320), { x: 240, y: 160 })
  assert.deepEqual(encuadreMinimapa(30, 50), { x: 0, y: 0 })
  assert.deepEqual(encuadreMinimapa(940, 620), { x: 480, y: 320 })
})
