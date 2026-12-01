import { rangoPorNivel } from '../services/reglas/progreso.reglas.js'

export const personajeVista = (p) => ({
    id: p.id, nombre: p.nombre, nivel: p.nivel, experiencia: p.experiencia,
    experienciaSiguienteNivel: p.nivel * 50, rango: rangoPorNivel(p.nivel),
    esquirlas: p.esquirlas, vitalidad: p.vitalidad, vitalidadMax: p.vitalidadMax,
    zonaActual: { codigo: p.zonaActual.codigo, nombre: p.zonaActual.nombre },
    puntoReaparicion: { codigo: p.puntoReaparicion.codigo, nombre: p.puntoReaparicion.nombre }
})

export const inventarioVista = (filas) => ({ objetos: filas.map(({ objeto, cantidad }) => ({
    codigo: objeto.codigo, nombre: objeto.nombre, tipo: objeto.tipo, cantidad, descripcion: objeto.descripcion
})) })

export const fragmentosVista = ({ fragmentos, total }) => ({ total, fragmentos: fragmentos.map(({ fragmento, desbloqueadoEn }) => ({
    codigo: fragmento.codigo, orden: fragmento.orden, titulo: fragmento.titulo, texto: fragmento.texto, desbloqueadoEn
})) })
