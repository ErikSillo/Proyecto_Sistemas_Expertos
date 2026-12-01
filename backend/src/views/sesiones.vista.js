import { usuarioVista } from './usuarios.vista.js'

export const sesionVista = ({ token, usuario, tienePersonaje }) => ({ token, usuario: usuarioVista(usuario), tienePersonaje })
