export const zonaResumen = (zona) => ({ codigo: zona.codigo, nombre: zona.nombre, tipo: zona.tipo })
export const zonasVista = ({ filas, caminos }) => ({
    zonas: filas.map(({ zona, cumple }) => ({ ...zonaResumen(zona), desbloqueada: cumple })),
    caminos
})

export const ubicacionVista = ({ zona, destinos, acciones, encuentroActivoId }) => ({
    zona: {
        ...zonaResumen(zona), descripcion: zona.descripcion, explorable: zona.explorable,
        tieneCuracion: zona.tieneCuracion, tieneTienda: zona.tieneTienda, esSantuario: zona.esSantuario
    },
    destinos: destinos.map(({ zona: destino, cumple, motivo }) => ({ ...zonaResumen(destino), desbloqueada: cumple, motivo })),
    acciones, encuentroActivoId
})
