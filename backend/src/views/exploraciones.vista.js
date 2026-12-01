import { encuentroVista } from './encuentros.vista.js'

export const exploracionVista = (resultado) => ({
    resultado: resultado.resultado, eventos: resultado.eventos,
    ...(resultado.encuentro ? { encuentro: encuentroVista(resultado.encuentro) } : {}),
    ...(resultado.objeto ? { objeto: { codigo: resultado.objeto.codigo, nombre: resultado.objeto.nombre, cantidad: 1 } } : {})
})
