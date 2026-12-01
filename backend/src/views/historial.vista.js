export const historialVista = ({ registros, pagina, limite, total }) => ({
    pagina, limite, total,
    registros: registros.map(({ id, tipo, descripcion, creadoEn }) => ({ id, tipo, descripcion, creadoEn }))
})
