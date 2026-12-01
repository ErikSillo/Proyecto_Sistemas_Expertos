export const compraVista = ({ esquirlas, objeto, cantidad, eventos }) => ({
    esquirlas, objeto: { codigo: objeto.codigo, cantidad }, eventos
})
