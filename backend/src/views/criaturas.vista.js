export const criaturaVista = (c) => ({
    id: c.id, nombre: c.apodo ?? c.especie.nombre, apodo: c.apodo,
    especie: { codigo: c.especie.codigo, nombre: c.especie.nombre, elemento: c.especie.elemento, rareza: c.especie.rareza },
    elemento: c.especie.elemento, nivel: c.nivel, experiencia: c.experiencia,
    hpActual: c.hpActual, hpMax: c.hpMax, ataque: c.ataque, defensa: c.defensa,
    ubicacion: c.ubicacion, posicion: c.posicion, capturadaEn: c.capturadaEn
})
