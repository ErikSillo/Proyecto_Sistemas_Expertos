import test from 'node:test'
import assert from 'node:assert/strict'
import { MAPAS_GRAFICOS } from '../src/juego/puntosMapa.js'
import { CONEXIONES_MUNDO, DIMENSIONES_MUNDO, limitarZoom, NODOS_MUNDO } from '../src/juego/mapaMundo.js'

test('NODOS_MUNDO cubre todas las zonas de MAPAS_GRAFICOS dentro de los límites', () => {
  for (const codigo of Object.keys(MAPAS_GRAFICOS)) {
    const nodo = NODOS_MUNDO[codigo]
    assert.ok(nodo, `Falta nodo mundial para ${codigo}`)
    assert.ok(nodo.x > 0 && nodo.x < DIMENSIONES_MUNDO.ancho)
    assert.ok(nodo.y > 0 && nodo.y < DIMENSIONES_MUNDO.alto)
  }
})

test('CONEXIONES_MUNDO referencia solo nodos existentes', () => {
  assert.equal(CONEXIONES_MUNDO.length, 9)
  for (const [origen, destino] of CONEXIONES_MUNDO) {
    assert.ok(NODOS_MUNDO[origen], `Origen inválido: ${origen}`)
    assert.ok(NODOS_MUNDO[destino], `Destino inválido: ${destino}`)
  }
})

test('limitarZoom acota valores entre 0.6 y 2.5', () => {
  assert.equal(limitarZoom(0.2), 0.6)
  assert.equal(limitarZoom(3.8), 2.5)
  assert.equal(limitarZoom(1.356), 1.36)
})

test('NODOS_MUNDO respeta las direcciones cardinales reales de los mapas', () => {
  assert.ok(NODOS_MUNDO.SENDERO_SUSURROS.y < NODOS_MUNDO.ALDEA_LUMYR.y)
  assert.ok(NODOS_MUNDO.PRADERA_ASCUAS.x < NODOS_MUNDO.SENDERO_SUSURROS.x)
  assert.ok(NODOS_MUNDO.RIO_MIRLYN.x > NODOS_MUNDO.SENDERO_SUSURROS.x)
  assert.ok(NODOS_MUNDO.RIO_MIRLYN_PROFUNDO.y > NODOS_MUNDO.RIO_MIRLYN.y)
  assert.ok(NODOS_MUNDO.ESPESURA_ARCANA.y < NODOS_MUNDO.SENDERO_SUSURROS.y)
  assert.ok(NODOS_MUNDO.FORJALLAMA.x > NODOS_MUNDO.ESPESURA_ARCANA.x)
  assert.ok(NODOS_MUNDO.CIELOS_FORJALLAMA.y < NODOS_MUNDO.FORJALLAMA.y)
  assert.ok(NODOS_MUNDO.GRUTA_ECO_ETERNO.x < NODOS_MUNDO.ESPESURA_ARCANA.x)
  assert.ok(NODOS_MUNDO.CORAZON_VELO.x < NODOS_MUNDO.GRUTA_ECO_ETERNO.x)
})
