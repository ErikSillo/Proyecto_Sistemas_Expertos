import { conexiones } from '../datosSemilla.js'
import { idsPorCodigo } from '../semillasUtil.js'

export async function up({ qi, transaction }) {
    const zonas = await idsPorCodigo(qi, 'zonas', transaction)
    const filas = conexiones.flatMap(([origen, destino]) => [
        { origen_id: zonas[origen], destino_id: zonas[destino] },
        { origen_id: zonas[destino], destino_id: zonas[origen] }
    ])
    await qi.bulkInsert('conexiones_zonas', filas, { transaction })
}
