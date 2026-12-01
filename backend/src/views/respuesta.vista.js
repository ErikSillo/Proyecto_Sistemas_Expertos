export function respuestaExitosa(datos) {
    return { ok: true, datos }
}

export function respuestaError(mensaje, codigo, detalles) {
    const respuesta = { ok: false, mensaje, codigo }
    if (detalles !== undefined) respuesta.detalles = detalles
    return respuesta
}
