import { z } from 'zod'
import { elemento, rareza, tipoObjeto, booleanoConsulta } from './comunes.validation.js'

export const filtroEspecies = z.object({ elemento: elemento.optional(), rareza: rareza.optional(), inicial: booleanoConsulta.optional() }).strict()
export const filtroObjetos = z.object({ tipo: tipoObjeto.optional(), enVenta: booleanoConsulta.optional() }).strict()
