import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { MAPAS_GRAFICOS } from '../src/juego/puntosMapa.js'
import { avanzarRuta, buscarCamino } from '../src/juego/movimiento.js'

const catalogo = new URL('../../backend/src/database/datosSemilla.js', import.meta.url)

test('los mapas cubren todas las zonas, conexiones y servicios del backend', { skip: !existsSync(catalogo) }, async () => {
  const { conexiones, zonas } = await import(catalogo)
  assert.deepEqual(Object.keys(MAPAS_GRAFICOS).sort(), zonas.map(zona => zona.codigo).sort())
  for (const zona of zonas) {
    const mapa = MAPAS_GRAFICOS[zona.codigo]
    const destinos = conexiones.filter(conexion => conexion.includes(zona.codigo))
      .map(conexion => conexion.find(codigo => codigo !== zona.codigo)).sort()
    assert.deepEqual(mapa.puntos.flatMap(punto => punto.destino ? [punto.destino] : []).sort(), destinos, zona.codigo)
    assert.equal(mapa.puntos.some(punto => punto.id === 'santuario'), zona.es_santuario, zona.codigo)
    assert.equal(mapa.puntos.some(punto => punto.id === 'mercado'), zona.tiene_tienda, zona.codigo)
    assert.equal(Boolean(mapa.matas?.length), zona.explorable, zona.codigo)
  }
})

test('cada mapa tiene su imagen y permite llegar a sus servicios y sitios de exploración', () => {
  for (const [codigo, mapa] of Object.entries(MAPAS_GRAFICOS)) {
    assert.ok(existsSync(new URL(`../public/imagenes/escenarios/${mapa.imagen}`, import.meta.url)), mapa.imagen)
    const [x, y] = mapa.inicio ?? [420, 360]
    const inicio = { x, y }
    const sitios = [
      ...mapa.puntos.filter(punto => !punto.destino),
      ...(mapa.matas ?? []).map(([x, y]) => ({ x, y, radio: 46 })),
    ]
    for (const sitio of sitios) {
      const ruta = buscarCamino(inicio, sitio, mapa.obstaculos)
      const final = avanzarRuta(inicio, ruta, 4000, mapa.obstaculos)
      assert.ok(Math.hypot(final.x - sitio.x, final.y - sitio.y) < sitio.radio, `${codigo} ${sitio.x},${sitio.y}`)
    }
  }
})
