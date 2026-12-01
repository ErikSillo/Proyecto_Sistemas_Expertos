import { apariciones } from '../datosSemilla.js'
import { idsPorCodigo } from '../semillasUtil.js'

export async function up({ qi, transaction }) {
    const zonas = await idsPorCodigo(qi, 'zonas', transaction)
    const especies = await idsPorCodigo(qi, 'especies', transaction)
    await qi.bulkInsert('apariciones', apariciones.map((fila) => ({
        zona_id: zonas[fila.zona], especie_id: especies[fila.codigo], peso: fila.peso
    })), { transaction })
}
