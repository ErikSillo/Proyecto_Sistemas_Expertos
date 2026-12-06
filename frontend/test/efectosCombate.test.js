import test from 'node:test'
import assert from 'node:assert/strict'
import { extraerFeedbackCombate } from '../src/juego/efectosCombate.js'

test('extrae daño normal y contraataque salvaje en ataques', () => {
  const feedback = extraerFeedbackCombate({
    accion: 'ataques',
    encuentroAnterior: {
      salvaje: { hpActual: 40 },
      criaturaActiva: { id: 1, hpActual: 35 },
    },
    respuesta: {
      acciones: { ataqueSalvaje: true },
      eventos: [
        'Ascualar ataca: 14 de daño.',
        'Terroz ataca: 7 de daño.',
        'Tu Custodio pierde 2 de vitalidad por el vínculo.',
      ],
      encuentro: {
        salvaje: { hpActual: 26 },
        criaturaActiva: { id: 1, hpActual: 28 },
      },
    },
  })

  assert.deepEqual(feedback.rival, {
    texto: '-14',
    variante: 'danio',
    eficacia: null,
    retraso: false,
  })
  assert.deepEqual(feedback.propio, {
    texto: '-7',
    variante: 'danio',
    eficacia: null,
    retraso: true,
  })
})

test('detecta ataque muy eficaz sin contraataque', () => {
  const feedback = extraerFeedbackCombate({
    accion: 'ataques',
    encuentroAnterior: {
      salvaje: { hpActual: 20 },
      criaturaActiva: { id: 1, hpActual: 35 },
    },
    respuesta: {
      acciones: { ataqueSalvaje: false },
      eventos: ['Marejil ataca: 22 de daño. ¡Es muy eficaz!', '¡Victoria! Obtienes 30 esquirlas.'],
      encuentro: {
        salvaje: { hpActual: 0 },
        criaturaActiva: { id: 1, hpActual: 35 },
      },
    },
  })

  assert.deepEqual(feedback.rival, {
    texto: '-22',
    variante: 'danio',
    eficacia: 'muy-eficaz',
    retraso: false,
  })
  assert.equal(feedback.propio, null)
})

test('detecta ataque poco eficaz y contraataque muy eficaz', () => {
  const feedback = extraerFeedbackCombate({
    accion: 'ataques',
    encuentroAnterior: {
      salvaje: { hpActual: 50 },
      criaturaActiva: { id: 1, hpActual: 40 },
    },
    respuesta: {
      acciones: { ataqueSalvaje: true },
      eventos: [
        'Ascualar ataca: 5 de daño. Es poco eficaz.',
        'Marejil ataca: 16 de daño. ¡Es muy eficaz!',
      ],
      encuentro: {
        salvaje: { hpActual: 45 },
        criaturaActiva: { id: 1, hpActual: 24 },
      },
    },
  })

  assert.equal(feedback.rival.eficacia, 'poco-eficaz')
  assert.equal(feedback.rival.texto, '-5')
  assert.equal(feedback.propio.eficacia, 'muy-eficaz')
  assert.equal(feedback.propio.texto, '-16')
})

test('extrae curación sobre la criatura activa', () => {
  const feedback = extraerFeedbackCombate({
    accion: 'curaciones',
    encuentroAnterior: {
      salvaje: { hpActual: 30 },
      criaturaActiva: { id: 1, hpActual: 12 },
    },
    respuesta: {
      acciones: { ataqueSalvaje: false },
      eventos: ['Usas Esencia de Sanación sobre Ascualar.'],
      encuentro: {
        salvaje: { hpActual: 30 },
        criaturaActiva: { id: 1, hpActual: 32 },
      },
    },
  })

  assert.deepEqual(feedback.propio, {
    texto: '+20',
    variante: 'curacion',
    eficacia: null,
    retraso: false,
  })
  assert.equal(feedback.rival, null)
})

test('devuelve feedback nulo en defensa sin ataque salvaje', () => {
  const feedback = extraerFeedbackCombate({
    accion: 'defensas',
    encuentroAnterior: {
      salvaje: { hpActual: 30 },
      criaturaActiva: { id: 1, hpActual: 30 },
    },
    respuesta: {
      acciones: { ataqueSalvaje: false },
      eventos: ['Ascualar se defiende.'],
      encuentro: {
        salvaje: { hpActual: 30 },
        criaturaActiva: { id: 1, hpActual: 30 },
      },
    },
  })

  assert.deepEqual(feedback, { propio: null, rival: null })
})

test('extrae daño de técnica elemental especial con eficacia y contraataque', () => {
  const feedback = extraerFeedbackCombate({
    accion: 'especiales',
    encuentroAnterior: {
      salvaje: { hpActual: 45 },
      criaturaActiva: { id: 1, hpActual: 35 },
    },
    respuesta: {
      acciones: { ataqueSalvaje: true },
      eventos: [
        'Ascualar desata Llamarada Solar: 24 de daño. ¡Es muy eficaz!',
        'Terroz ataca: 6 de daño.',
      ],
      encuentro: {
        salvaje: { hpActual: 21 },
        criaturaActiva: { id: 1, hpActual: 29 },
      },
    },
  })

  assert.deepEqual(feedback.rival, {
    texto: '-24',
    variante: 'danio',
    eficacia: 'muy-eficaz',
    retraso: false,
  })
  assert.deepEqual(feedback.propio, {
    texto: '-6',
    variante: 'danio',
    eficacia: null,
    retraso: true,
  })
})
