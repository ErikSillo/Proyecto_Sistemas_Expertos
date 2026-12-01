import { objetos } from '../datosSemilla.js'

export async function up({ qi, transaction }) {
    await qi.bulkInsert('objetos', objetos, { transaction })
}
