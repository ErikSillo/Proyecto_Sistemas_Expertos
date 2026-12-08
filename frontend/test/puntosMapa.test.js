import test from 'node:test'
import assert from 'node:assert/strict'
import { buscarPunto, MAPAS_GRAFICOS, puntoDeEntrada, SALIDAS_SENDERO } from '../src/juego/puntosMapa.js'

test('cada salida del sendero corresponde a un único destino', () => {
  const destinos = SALIDAS_SENDERO.map(salida => salida.destino)
  assert.deepEqual(new Set(destinos), new Set(['ALDEA_LUMYR', 'PRADERA_ASCUAS', 'RIO_MIRLYN', 'ESPESURA_ARCANA']))
  assert.equal(destinos.length, 4)
  for (const salida of SALIDAS_SENDERO) {
    assert.equal(buscarPunto(salida, SALIDAS_SENDERO, []).destino, salida.destino)
  }
})

test('la salida tiene prioridad sobre la hierba y explorar requiere cercanía', () => {
  const salida = SALIDAS_SENDERO[0]
  const hierba = [salida, { x: 480, y: 320 }]
  assert.equal(buscarPunto(salida, SALIDAS_SENDERO, hierba).destino, salida.destino)
  assert.equal(buscarPunto(hierba[1], SALIDAS_SENDERO, hierba).id, 'explorar')
  assert.equal(buscarPunto({ x: 300, y: 200 }, SALIDAS_SENDERO, hierba), null)
})

test('explorar identifica la mata más cercana aunque sus áreas se solapen', () => {
  const matas = [{ id: 0, x: 260, y: 320 }, { id: 1, x: 300, y: 320 }]
  assert.equal(buscarPunto({ x: 295, y: 320 }, [], matas).mata, 1)
  assert.equal(buscarPunto({ x: 267, y: 320 }, [], matas).mata, 0)
})

test('puntoDeEntrada ubica al Custodio junto al camino de origen al viajar', () => {
  const aldea = MAPAS_GRAFICOS.ALDEA_LUMYR
  assert.deepEqual(puntoDeEntrada(aldea, null), aldea.inicio ?? [420, 360])

  for (const [codigo, mapa] of Object.entries(MAPAS_GRAFICOS)) {
    for (const punto of mapa.puntos) {
      if (!punto.destino) continue
      const [x, y] = puntoDeEntrada(mapa, punto.destino)
      const dist = Math.hypot(x - punto.x, y - punto.y)
      assert.ok(dist < 115, `${codigo} desde ${punto.destino} demasiado lejos (${dist})`)
    }
  }
})
