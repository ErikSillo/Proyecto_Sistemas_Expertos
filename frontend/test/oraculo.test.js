import test from 'node:test'
import assert from 'node:assert/strict'
import { recomendarAccionCombate } from '../src/juego/oraculo.js'

test('R1: recomienda capturar cuando el salvaje tiene 0 HP y hay sellos', () => {
  const rec = recomendarAccionCombate({
    encuentro: { puedeCapturar: true, salvaje: { especie: { nombre: 'Terroz', elemento: 'RAIZ' } } },
    objetos: [{ codigo: 'SELLO_RUNICO', nombre: 'Sello Rúnico', tipo: 'SELLO', cantidad: 3, valor: 1 }],
  })
  assert.equal(rec.accion, 'CAPTURAR')
  assert.ok(rec.reglas.some((r) => r.startsWith('R1')))
})

test('R2: recomienda curar cuando HP activo <= 30% y hay esencia', () => {
  const rec = recomendarAccionCombate({
    encuentro: {
      puedeCapturar: false,
      especialDisponible: true,
      salvaje: { especie: { nombre: 'Terroz', elemento: 'RAIZ' } },
      criaturaActiva: { id: 1, nombre: 'Ascualar', elemento: 'ASCUA', hpActual: 8, hpMax: 40 },
      custodio: { vitalidad: 80, vitalidadMax: 100 },
    },
    objetos: [{ codigo: 'ESENCIA', nombre: 'Esencia de Sanación', tipo: 'CURACION', cantidad: 2, valor: 20 }],
  })
  assert.equal(rec.accion, 'CURAR')
})

test('R3: recomienda relevar si hay desventaja elemental y mejor opción viva', () => {
  const rec = recomendarAccionCombate({
    encuentro: {
      puedeCapturar: false,
      especialDisponible: false,
      salvaje: { especie: { nombre: 'Marejil', elemento: 'CORRIENTE' } },
      criaturaActiva: { id: 1, nombre: 'Ascualar', elemento: 'ASCUA', hpActual: 30, hpMax: 35 },
      custodio: { vitalidad: 90, vitalidadMax: 100 },
    },
    criaturas: [
      { id: 1, nombre: 'Ascualar', hpActual: 30, especie: { elemento: 'ASCUA' } },
      { id: 2, nombre: 'Brisalin', hpActual: 32, especie: { elemento: 'VENDAVAL' } },
    ],
  })
  assert.equal(rec.accion, 'RELEVAR')
  assert.equal(rec.criaturaSugerida.id, 2)
})

test('R4: recomienda técnica especial en turno par cuando está cargada', () => {
  const rec = recomendarAccionCombate({
    encuentro: {
      puedeCapturar: false,
      especialDisponible: true,
      habilidadEspecial: { nombre: 'Llamarada Solar' },
      salvaje: { especie: { nombre: 'Terroz', elemento: 'RAIZ' } },
      criaturaActiva: { id: 1, nombre: 'Ascualar', elemento: 'ASCUA', hpActual: 35, hpMax: 35 },
      custodio: { vitalidad: 90, vitalidadMax: 100 },
    },
  })
  assert.equal(rec.accion, 'ESPECIAL')
})

test('R5 y R6: recomienda defender con vitalidad crítica o atacar en combate normal', () => {
  const def = recomendarAccionCombate({
    encuentro: {
      puedeCapturar: false,
      especialDisponible: false,
      salvaje: { especie: { nombre: 'Terroz', elemento: 'RAIZ' } },
      criaturaActiva: { id: 1, nombre: 'Ascualar', elemento: 'ASCUA', hpActual: 30, hpMax: 35 },
      custodio: { vitalidad: 20, vitalidadMax: 100 },
    },
  })
  assert.equal(def.accion, 'DEFENDER')

  const atk = recomendarAccionCombate({
    encuentro: {
      puedeCapturar: false,
      especialDisponible: false,
      salvaje: { especie: { nombre: 'Terroz', elemento: 'RAIZ' } },
      criaturaActiva: { id: 1, nombre: 'Ascualar', elemento: 'ASCUA', hpActual: 35, hpMax: 35 },
      custodio: { vitalidad: 100, vitalidadMax: 100 },
    },
  })
  assert.equal(atk.accion, 'ATACAR')
})
