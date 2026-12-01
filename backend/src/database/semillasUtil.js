export async function idsPorCodigo(qi, tabla, transaction) {
    const filas = await qi.select(null, tabla, { attributes: ['id', 'codigo'], transaction })
    return Object.fromEntries(filas.map((fila) => [fila.codigo, fila.id]))
}
