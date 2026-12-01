import { fragmentos } from '../datosSemilla.js'

export async function up({ qi, transaction }) {
    await qi.bulkInsert('fragmentos_lore', fragmentos, { transaction })
}
