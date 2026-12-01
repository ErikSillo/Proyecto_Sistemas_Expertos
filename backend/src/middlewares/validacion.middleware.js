import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

export function validar({ body, params, query } = {}) {
    const esquemas = { body, params, query }

    return (req, res, next) => {
        const datos = {}
        const detalles = []
        for (const [origen, esquema] of Object.entries(esquemas)) {
            if (!esquema) continue
            const resultado = esquema.safeParse(req[origen])
            if (resultado.success) {
                datos[origen] = resultado.data
            } else {
                for (const error of resultado.error.issues) {
                    const campos = error.code === 'unrecognized_keys'
                        ? error.keys.map((clave) => [...error.path, clave].join('.'))
                        : [error.path.join('.') || origen]
                    for (const campo of campos) detalles.push({ campo, mensaje: error.message })
                }
            }
        }
        if (detalles.length) {
            throw new ErrorAplicacion('VALIDACION', 'Datos inválidos', detalles)
        }

        if (body) req.body = datos.body
        if (params) req.params = datos.params
        // Express 5 expone req.query mediante un getter sin setter.
        if (query) req.consulta = datos.query
        next()
    }
}
