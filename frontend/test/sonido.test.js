import test from 'node:test'
import assert from 'node:assert/strict'
import { detenerCancionHierba, iniciarCancionHierba, MELODIA_HIERBA, RUTA_CANCION_HIERBA } from '../src/juego/sonido.js'

test('RUTA_CANCION_HIERBA apunta a /audio/hierba-se-movia.mp3', () => {
  assert.equal(RUTA_CANCION_HIERBA, '/audio/hierba-se-movia.mp3')
})

test('MELODIA_HIERBA contiene la secuencia de notas de la canción', () => {
  assert.ok(Array.isArray(MELODIA_HIERBA))
  assert.ok(MELODIA_HIERBA.length >= 20)
  for (const nota of MELODIA_HIERBA) {
    assert.equal(typeof nota.inicio, 'number')
    assert.equal(typeof nota.duracion, 'number')
    assert.equal(typeof nota.freqInicio, 'number')
    assert.ok(nota.duracion > 0)
    assert.ok(nota.freqInicio > 0)
  }
})

test('iniciarCancionHierba y detenerCancionHierba son seguros sin AudioContext', () => {
  assert.equal(iniciarCancionHierba(), false)
  assert.doesNotThrow(() => detenerCancionHierba())
})
