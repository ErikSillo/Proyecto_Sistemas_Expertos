import { zonas } from '../datosSemilla.js'
import { idsPorCodigo } from '../semillasUtil.js'

export async function up({ qi, transaction }) {
    const objetos = await idsPorCodigo(qi, 'objetos', transaction)
    const filas = zonas.map(({ requisito_objeto_codigo, ...zona }) => ({
        ...zona, requisito_objeto_id: requisito_objeto_codigo ? objetos[requisito_objeto_codigo] : null
    }))
    await qi.bulkInsert('zonas', filas, { transaction })
}
