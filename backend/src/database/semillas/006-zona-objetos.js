import { zonaObjetos } from '../datosSemilla.js'
import { idsPorCodigo } from '../semillasUtil.js'

export async function up({ qi, transaction }) {
    const zonas = await idsPorCodigo(qi, 'zonas', transaction)
    const objetos = await idsPorCodigo(qi, 'objetos', transaction)
    await qi.bulkInsert('zona_objetos', zonaObjetos.map((fila) => ({
        zona_id: zonas[fila.zona], objeto_id: objetos[fila.codigo], peso: fila.peso
    })), { transaction })
}
