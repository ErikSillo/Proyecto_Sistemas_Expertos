export const CATALOGO_MISIONES = [
    {
        codigo: 'PATRULLA_SENDERO',
        titulo: 'Patrulla del Sendero',
        descripcion: 'Explora zonas salvajes 2 veces para vigilar el entorno.',
        tipoEvento: 'EXPLORACION',
        meta: 2,
        recompensaEsquirlas: 60,
        recompensaExpCustodio: 30,
        recompensaExpCriatura: 25,
    },
    {
        codigo: 'CAZA_ELEMENTAL',
        titulo: 'Caza elemental',
        descripcion: 'Consigue 2 victorias en combate contra criaturas salvajes.',
        tipoEvento: 'VICTORIA',
        meta: 2,
        recompensaEsquirlas: 90,
        recompensaExpCustodio: 45,
        recompensaExpCriatura: 40,
    },
    {
        codigo: 'VINCULO_DEL_GREMIO',
        titulo: 'Vínculo de la Orden',
        descripcion: 'Captura 1 criatura salvaje para fortalecer tu equipo.',
        tipoEvento: 'CAPTURA',
        meta: 1,
        recompensaEsquirlas: 110,
        recompensaExpCustodio: 50,
        recompensaExpCriatura: 45,
    },
    {
        codigo: 'RECOLECCION_RUNICA',
        titulo: 'Suministros rúnicos',
        descripcion: 'Encuentra 1 objeto durante tus exploraciones.',
        tipoEvento: 'OBJETO_ENCONTRADO',
        meta: 1,
        recompensaEsquirlas: 70,
        recompensaExpCustodio: 35,
        recompensaExpCriatura: 30,
    },
    {
        codigo: 'EXPEDICION_PROFUNDA',
        titulo: 'Expedición de campo',
        descripcion: 'Realiza 4 exploraciones en cualquier zona de Vaelthyra.',
        tipoEvento: 'EXPLORACION',
        meta: 4,
        recompensaEsquirlas: 130,
        recompensaExpCustodio: 65,
        recompensaExpCriatura: 55,
    },
    {
        codigo: 'PRUEBA_DEL_GUARDIAN',
        titulo: 'Prueba del Guardián',
        descripcion: 'Gana 4 combates para demostrar la fuerza de tu vínculo.',
        tipoEvento: 'VICTORIA',
        meta: 4,
        recompensaEsquirlas: 160,
        recompensaExpCustodio: 80,
        recompensaExpCriatura: 70,
    },
]

export function buscarMision(codigo) {
    return CATALOGO_MISIONES.find((mision) => mision.codigo === codigo) ?? null
}

export function evaluarMisiones({ conteosPorTipo = {}, aceptadas = {}, completadas = [] } = {}) {
    const conjuntoCompletadas = new Set(completadas)
    return CATALOGO_MISIONES.map(({
        codigo, titulo, descripcion, tipoEvento, meta,
        recompensaEsquirlas, recompensaExpCustodio, recompensaExpCriatura,
    }) => {
        const base = {
            codigo,
            titulo,
            descripcion,
            tipoEvento,
            meta,
            recompensaEsquirlas,
            recompensaExpCustodio,
            recompensaExpCriatura,
        }
        if (conjuntoCompletadas.has(codigo)) {
            return { ...base, estado: 'COMPLETADA', progreso: meta, aceptable: false, completable: false }
        }
        if (Object.hasOwn(aceptadas, codigo)) {
            const inicial = Number(aceptadas[codigo] ?? 0)
            const actual = Number(conteosPorTipo[tipoEvento] ?? 0)
            const progreso = Math.min(meta, Math.max(0, actual - inicial))
            const lista = progreso >= meta
            return {
                ...base,
                estado: lista ? 'LISTA' : 'EN_CURSO',
                progreso,
                aceptable: false,
                completable: lista,
            }
        }
        return { ...base, estado: 'DISPONIBLE', progreso: 0, aceptable: true, completable: false }
    })
}
