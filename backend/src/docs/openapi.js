const ruta = (summary, tags, opts = {}) => ({
    summary,
    tags,
    ...(opts.publico ? {} : { security: [{ bearerAuth: [] }] }),
    ...(opts.params ? { parameters: opts.params } : {}),
    ...(opts.body ? {
        requestBody: {
            required: true,
            content: { 'application/json': { schema: opts.body } }
        }
    } : {}),
    responses: {
        200: { description: 'Operación exitosa ({ ok: true, datos })' },
        400: { description: 'Solicitud inválida' },
        401: { description: 'No autenticado' },
    }
})

export const especificacionOpenApi = {
    openapi: '3.0.3',
    info: {
        title: 'Vaelthyra: Guardianes Elementales API',
        version: '1.1.0',
        description: 'API REST del juego RPG Vaelthyra (Sistemas Expertos / Programación Web).',
    },
    servers: [{ url: '/api/v1', description: 'API v1' }],
    components: {
        securitySchemes: {
            bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
    },
    paths: {
        '/usuarios': { post: ruta('Registrar usuario', ['Autenticación'], { publico: true }) },
        '/sesiones': { post: ruta('Iniciar sesión y obtener JWT', ['Autenticación'], { publico: true }) },
        '/especies': { get: ruta('Listar especies del bestiario', ['Catálogo'], { publico: true }) },
        '/especies/{codigo}': { get: ruta('Detalle de una especie', ['Catálogo'], { publico: true }) },
        '/objetos': { get: ruta('Listar objetos del mercado', ['Catálogo'], { publico: true }) },
        '/personajes': { post: ruta('Crear Custodio e inicial', ['Personaje']) },
        '/personajes/actual': { get: ruta('Obtener estado del Custodio', ['Personaje']) },
        '/personajes/actual/ubicacion': {
            get: ruta('Consultar ubicación, acciones y destinos', ['Mundo']),
            put: ruta('Viajar a una zona conectada', ['Mundo']),
        },
        '/personajes/actual/punto-reaparicion': { put: ruta('Fijar punto de reaparición', ['Mundo']) },
        '/personajes/actual/inventario': { get: ruta('Consultar inventario del Custodio', ['Personaje']) },
        '/personajes/actual/historial': { get: ruta('Consultar crónica / historial paginado', ['Progreso']) },
        '/personajes/actual/fragmentos': { get: ruta('Consultar fragmentos de lore desbloqueados', ['Progreso']) },
        '/personajes/actual/logros': { get: ruta('Listar logros y progreso', ['Progreso']) },
        '/personajes/actual/logros/{codigo}/reclamar': { post: ruta('Reclamar recompensa de logro', ['Progreso']) },
        '/personajes/actual/misiones': { get: ruta('Listar misiones del Gremio', ['Gremio']) },
        '/personajes/actual/misiones/{codigo}/aceptar': { post: ruta('Aceptar misión del Gremio', ['Gremio']) },
        '/personajes/actual/misiones/{codigo}/completar': { post: ruta('Cobrar recompensa de misión', ['Gremio']) },
        '/zonas': { get: ruta('Listar zonas y desbloqueos', ['Mundo']) },
        '/clima': { get: ruta('Consultar clima real y elementos favorecidos', ['Mundo']) },
        '/exploraciones': { post: ruta('Explorar la zona actual', ['Exploración']) },
        '/encuentros/activo': { get: ruta('Consultar encuentro activo', ['Combate']) },
        '/encuentros/{id}/elecciones': { post: ruta('Elegir criatura inicial del combate', ['Combate']) },
        '/encuentros/{id}/relevos': { post: ruta('Relevar criatura activa durante el combate', ['Combate']) },
        '/encuentros/{id}/ataques': { post: ruta('Ejecutar ataque básico', ['Combate']) },
        '/encuentros/{id}/especiales': { post: ruta('Ejecutar técnica elemental especial (turnos pares)', ['Combate']) },
        '/encuentros/{id}/defensas': { post: ruta('Defender en el turno actual', ['Combate']) },
        '/encuentros/{id}/curaciones': { post: ruta('Usar objeto de curación en combate', ['Combate']) },
        '/encuentros/{id}/capturas': { post: ruta('Intentar capturar criatura salvaje vencida', ['Combate']) },
        '/encuentros/{id}/cierres': { post: ruta('Cerrar encuentro tras victoria', ['Combate']) },
        '/encuentros/{id}/huidas': { post: ruta('Huir del encuentro activo', ['Combate']) },
        '/criaturas': { get: ruta('Listar criaturas del Custodio', ['Criaturas']) },
        '/criaturas/{id}': {
            get: ruta('Detalle de criatura', ['Criaturas']),
            put: ruta('Actualizar apodo, posición o ubicación', ['Criaturas']),
            delete: ruta('Liberar criatura', ['Criaturas']),
        },
        '/criaturas/{id}/curaciones': { post: ruta('Curar criatura fuera de combate', ['Criaturas']) },
        '/curaciones': { post: ruta('Curar equipo completo en Santuario', ['Servicios']) },
        '/compras': { post: ruta('Comprar objetos en el Mercado de Runas', ['Servicios']) },
    },
}
