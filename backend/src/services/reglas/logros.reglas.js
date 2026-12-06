export const CATALOGO_LOGROS = [
    {
        codigo: 'PRIMER_EXPLORADOR',
        titulo: 'Primeros pasos',
        descripcion: 'Explora una zona por primera vez.',
        metrica: 'exploraciones',
        meta: 1,
        recompensaEsquirlas: 50,
    },
    {
        codigo: 'EXPLORADOR_INCANSABLE',
        titulo: 'Explorador incansable',
        descripcion: 'Realiza 5 exploraciones en las tierras de Vaelthyra.',
        metrica: 'exploraciones',
        meta: 5,
        recompensaEsquirlas: 100,
    },
    {
        codigo: 'PRIMERA_VICTORIA',
        titulo: 'Bautismo de combate',
        descripcion: 'Gana tu primer combate contra una criatura salvaje.',
        metrica: 'victorias',
        meta: 1,
        recompensaEsquirlas: 75,
    },
    {
        codigo: 'CAZADOR_VETERANO',
        titulo: 'Guardián en batalla',
        descripcion: 'Consigue 5 victorias en combate.',
        metrica: 'victorias',
        meta: 5,
        recompensaEsquirlas: 150,
    },
    {
        codigo: 'PRIMER_VINCULO',
        titulo: 'Primer vínculo',
        descripcion: 'Captura tu primera criatura salvaje.',
        metrica: 'capturas',
        meta: 1,
        recompensaEsquirlas: 100,
    },
    {
        codigo: 'COLECCIONISTA',
        titulo: 'Coleccionista elemental',
        descripcion: 'Captura 3 especies distintas de criaturas.',
        metrica: 'especiesCapturadas',
        meta: 3,
        recompensaEsquirlas: 200,
    },
    {
        codigo: 'VIAJERO_VAELTHYRA',
        titulo: 'Viajero de Vaelthyra',
        descripcion: 'Desbloquea 3 zonas del mapa.',
        metrica: 'zonasDesbloqueadas',
        meta: 3,
        recompensaEsquirlas: 120,
    },
    {
        codigo: 'ERUDITO_LUMYR',
        titulo: 'Erudito de Lumyr',
        descripcion: 'Recupera 3 fragmentos de lore.',
        metrica: 'fragmentos',
        meta: 3,
        recompensaEsquirlas: 150,
    },
]

export function buscarLogro(codigo) {
    return CATALOGO_LOGROS.find((logro) => logro.codigo === codigo) ?? null
}

export function evaluarLogros(metricas = {}, reclamados = []) {
    const conjuntoReclamados = new Set(reclamados)
    return CATALOGO_LOGROS.map(({ codigo, titulo, descripcion, metrica, meta, recompensaEsquirlas }) => {
        const progreso = Math.min(meta, Math.max(0, Number(metricas[metrica] ?? 0)))
        const completado = progreso >= meta
        const reclamado = conjuntoReclamados.has(codigo)
        return {
            codigo,
            titulo,
            descripcion,
            recompensaEsquirlas,
            progreso,
            meta,
            completado,
            reclamado,
            reclamable: completado && !reclamado,
        }
    })
}
