import { criaturaVista } from './criaturas.vista.js'
import { personajeVista } from './personajes.vista.js'

export const curacionVista = ({ personaje, criaturas, eventos }) => ({
    personaje: personajeVista(personaje), criaturas: criaturas.map(criaturaVista), eventos
})
