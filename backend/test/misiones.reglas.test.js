import test from 'node:test'
import assert from 'node:assert/strict'
import { buscarMision, CATALOGO_MISIONES, evaluarMisiones } from '../src/services/reglas/misiones.reglas.js'

test('evaluarMisiones muestra todas las misiones disponibles inicialmente', () => {
    const lista = evaluarMisiones()
    assert.equal(lista.length, CATALOGO_MISIONES.length)
    for (const mision of lista) {
        assert.equal(mision.estado, 'DISPONIBLE')
        assert.equal(mision.progreso, 0)
        assert.equal(mision.aceptable, true)
        assert.equal(mision.completable, false)
    }
})

test('evaluarMisiones calcula progreso desde el conteo inicial tras aceptar y marca LISTA/COMPLETADA', () => {
    const lista = evaluarMisiones({
        conteosPorTipo: { EXPLORACION: 5, VICTORIA: 4, CAPTURA: 1 },
        aceptadas: { PATRULLA_SENDERO: 4, CAZA_ELEMENTAL: 2 },
        completadas: ['VINCULO_DEL_GREMIO'],
    })

    const patrulla = lista.find((m) => m.codigo === 'PATRULLA_SENDERO')
    assert.equal(patrulla.estado, 'EN_CURSO')
    assert.equal(patrulla.progreso, 1)
    assert.equal(patrulla.aceptable, false)
    assert.equal(patrulla.completable, false)

    const caza = lista.find((m) => m.codigo === 'CAZA_ELEMENTAL')
    assert.equal(caza.estado, 'LISTA')
    assert.equal(caza.progreso, 2)
    assert.equal(caza.aceptable, false)
    assert.equal(caza.completable, true)

    const vinculo = lista.find((m) => m.codigo === 'VINCULO_DEL_GREMIO')
    assert.equal(vinculo.estado, 'COMPLETADA')
    assert.equal(vinculo.progreso, 1)
    assert.equal(vinculo.aceptable, false)
    assert.equal(vinculo.completable, false)
})

test('buscarMision devuelve la misión o null si no existe', () => {
    assert.equal(buscarMision('PATRULLA_SENDERO')?.recompensaExpCustodio, 30)
    assert.equal(buscarMision('MISION_INEXISTENTE'), null)
})
