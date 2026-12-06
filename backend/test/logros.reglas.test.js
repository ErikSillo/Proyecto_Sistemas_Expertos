import test from 'node:test'
import assert from 'node:assert/strict'
import { buscarLogro, CATALOGO_LOGROS, evaluarLogros } from '../src/services/reglas/logros.reglas.js'

test('evaluarLogros inicia en cero sin logros completados ni reclamables', () => {
    const lista = evaluarLogros()
    assert.equal(lista.length, CATALOGO_LOGROS.length)
    for (const logro of lista) {
        assert.equal(logro.progreso, 0)
        assert.equal(logro.completado, false)
        assert.equal(logro.reclamado, false)
        assert.equal(logro.reclamable, false)
    }
})

test('evaluarLogros refleja progreso parcial, tope en meta, completado y reclamado', () => {
    const lista = evaluarLogros(
        { exploraciones: 8, victorias: 2, capturas: 1, especiesCapturadas: 3 },
        ['PRIMER_EXPLORADOR', 'PRIMER_VINCULO']
    )

    const primero = lista.find((l) => l.codigo === 'PRIMER_EXPLORADOR')
    assert.equal(primero.progreso, 1)
    assert.equal(primero.completado, true)
    assert.equal(primero.reclamado, true)
    assert.equal(primero.reclamable, false)

    const incansable = lista.find((l) => l.codigo === 'EXPLORADOR_INCANSABLE')
    assert.equal(incansable.progreso, 5)
    assert.equal(incansable.completado, true)
    assert.equal(incansable.reclamado, false)
    assert.equal(incansable.reclamable, true)

    const cazador = lista.find((l) => l.codigo === 'CAZADOR_VETERANO')
    assert.equal(cazador.progreso, 2)
    assert.equal(cazador.meta, 5)
    assert.equal(cazador.completado, false)
    assert.equal(cazador.reclamable, false)
})

test('buscarLogro devuelve el logro correspondiente o null si no existe', () => {
    assert.equal(buscarLogro('PRIMER_VINCULO')?.recompensaEsquirlas, 100)
    assert.equal(buscarLogro('INEXISTENTE'), null)
})
