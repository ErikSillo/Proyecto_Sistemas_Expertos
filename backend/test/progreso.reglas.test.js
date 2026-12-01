import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rangoPorNivel, progresarCriatura, progresarCustodio, cumpleRequisito } from '../src/services/reglas/progreso.reglas.js'

test('los rangos cambian en los niveles establecidos y conservan experiencia sobrante', () => {
    assert.deepEqual([1, 2, 3, 4, 5, 7, 8].map(rangoPorNivel), [
        'Aspirante Azul', 'Aspirante Azul', 'Custodio del Velo', 'Custodio del Velo', 'Ala Azul', 'Ala Azul', 'Ángel Azul'
    ])
    const especie = { nivelBase: 2, hpBase: 28, ataqueBase: 7, defensaBase: 6 }
    const progreso = progresarCriatura({ nivel: 5, experiencia: 90, hpActual: 20, hpMax: 35 }, especie, 150)
    assert.equal(progreso.nivel, 7)
    assert.equal(progreso.experiencia, 20)
    assert.equal(progreso.hpActual - 20, progreso.hpMax - 35)
    assert.deepEqual(progresarCustodio({ experiencia: 49 }, 52), { experiencia: 101, nivel: 3 })
})

test('los cinco requisitos deciden acceso y explican los bloqueos', () => {
    const estado = { nivel: 2, especiesCapturadas: 1, legendarios: 1, objetos: [] }
    assert.deepEqual(cumpleRequisito({ requisitoTipo: 'NINGUNO' }, estado), { cumple: true, motivo: null })
    for (const tipo of ['NIVEL', 'ESPECIES_CAPTURADAS', 'OBJETO', 'LEGENDARIOS']) {
        const zona = { requisitoTipo: tipo, requisitoValor: 3, requisitoObjetoId: 1, requisitoObjeto: { nombre: 'Amuleto de Corriente' } }
        const bloqueado = cumpleRequisito(zona, estado)
        assert.equal(bloqueado.cumple, false)
        assert.equal(typeof bloqueado.motivo, 'string')
        const accesible = cumpleRequisito(zona, { ...estado, nivel: 4, especiesCapturadas: 3, legendarios: 3, objetos: [{ objetoId: 1, cantidad: 1 }] })
        assert.deepEqual(accesible, { cumple: true, motivo: null })
    }
})
