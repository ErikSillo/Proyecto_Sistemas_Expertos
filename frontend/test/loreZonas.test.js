import test from 'node:test'
import assert from 'node:assert/strict'
import { MAPAS_GRAFICOS } from '../src/juego/puntosMapa.js'
import { LORE_ZONAS, obtenerLoreZona, obtenerTarjetasLoreZona } from '../src/juego/loreZonas.js'

test('LORE_ZONAS cubre todas las zonas de MAPAS_GRAFICOS', () => {
  for (const codigo of Object.keys(MAPAS_GRAFICOS)) {
    assert.ok(LORE_ZONAS[codigo], `Falta lore para la zona ${codigo}`)
    const info = obtenerLoreZona(codigo)
    assert.ok(info.nombre.length > 0)
    assert.ok(info.subtitulo.length > 0)
    assert.ok(info.texto.length > 0)
  }
})

test('obtenerTarjetasLoreZona devuelve 3 tarjetas completas por cada zona del mapa', () => {
  for (const codigo of Object.keys(MAPAS_GRAFICOS)) {
    const info = obtenerTarjetasLoreZona(codigo)
    assert.equal(info.tarjetas.length, 3)
    for (const tarjeta of info.tarjetas) {
      assert.ok(tarjeta.etiqueta.length > 0)
      assert.ok(tarjeta.titulo.length > 0)
      assert.ok(tarjeta.texto.length > 0)
    }
  }
})

test('obtenerLoreZona devuelve un respaldo válido para códigos desconocidos', () => {
  const info = obtenerLoreZona('ZONA_DESCONOCIDA', 'Valle Oculto')
  assert.equal(info.nombre, 'Valle Oculto')
  assert.ok(info.subtitulo.length > 0)
  assert.ok(info.texto.includes('Valle Oculto'))
})
