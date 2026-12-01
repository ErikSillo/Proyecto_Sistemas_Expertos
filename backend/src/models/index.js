import { sequelize } from '../config/db.js'
import { Usuario } from './usuarios.models.js'
import { Objeto } from './objetos.models.js'
import { Especie } from './especies.models.js'
import { Zona } from './zonas.models.js'
import { ConexionZona } from './conexionesZonas.models.js'
import { Aparicion } from './apariciones.models.js'
import { ZonaObjeto } from './zonaObjetos.models.js'
import { Personaje } from './personajes.models.js'
import { Criatura } from './criaturas.models.js'
import { Inventario } from './inventario.models.js'
import { ZonaDesbloqueada } from './zonasDesbloqueadas.models.js'
import { Encuentro } from './encuentros.models.js'
import { LegendarioResuelto } from './legendariosResueltos.models.js'
import { FragmentoLore } from './fragmentosLore.models.js'
import { FragmentoDesbloqueado } from './fragmentosDesbloqueados.models.js'
import { Historial } from './historial.models.js'

Usuario.hasOne(Personaje, { foreignKey: 'usuarioId', as: 'personaje' })
Personaje.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' })
Personaje.belongsTo(Zona, { foreignKey: 'zonaActualId', as: 'zonaActual' })
Personaje.belongsTo(Zona, { foreignKey: 'puntoReaparicionId', as: 'puntoReaparicion' })

for (const [modelo, as] of [
    [Criatura, 'criaturas'], [Encuentro, 'encuentros'], [Historial, 'historial'],
    [Inventario, 'existencias'], [ZonaDesbloqueada, 'zonasDesbloqueadas'],
    [LegendarioResuelto, 'legendariosResueltos'], [FragmentoDesbloqueado, 'fragmentosDesbloqueados']
]) {
    Personaje.hasMany(modelo, { foreignKey: 'personajeId', as })
    modelo.belongsTo(Personaje, { foreignKey: 'personajeId', as: 'personaje' })
}
for (const modelo of [Criatura, Encuentro]) {
    modelo.belongsTo(Especie, { foreignKey: 'especieId', as: 'especie' })
}
Especie.hasMany(Criatura, { foreignKey: 'especieId', as: 'criaturas' })
Especie.hasMany(Encuentro, { foreignKey: 'especieId', as: 'encuentros' })
Inventario.belongsTo(Objeto, { foreignKey: 'objetoId', as: 'objeto' })
FragmentoDesbloqueado.belongsTo(FragmentoLore, { foreignKey: 'fragmentoId', as: 'fragmento' })
Zona.belongsTo(Objeto, { foreignKey: 'requisitoObjetoId', as: 'requisitoObjeto' })
Zona.hasMany(Aparicion, { foreignKey: 'zonaId', as: 'pesosApariciones' })
Aparicion.belongsTo(Especie, { foreignKey: 'especieId', as: 'especie' })
ZonaObjeto.belongsTo(Objeto, { foreignKey: 'objetoId', as: 'objeto' })

Zona.belongsToMany(Zona, { as: 'destinos', through: ConexionZona, foreignKey: 'origenId', otherKey: 'destinoId' })
Zona.belongsToMany(Especie, { as: 'especies', through: Aparicion, foreignKey: 'zonaId', otherKey: 'especieId' })
Zona.belongsToMany(Objeto, { as: 'objetos', through: ZonaObjeto, foreignKey: 'zonaId', otherKey: 'objetoId' })
Personaje.belongsToMany(Objeto, { as: 'objetos', through: Inventario, foreignKey: 'personajeId', otherKey: 'objetoId' })

export {
    sequelize, Usuario, Objeto, Especie, Zona, ConexionZona, Aparicion, ZonaObjeto,
    Personaje, Criatura, Inventario, ZonaDesbloqueada, Encuentro, LegendarioResuelto,
    FragmentoLore, FragmentoDesbloqueado, Historial
}
