// Servicios de la vista Zona. Cada función corresponde a un endpoint de PLAN_BACKEND.md (sección 10).
import { solicitar } from './api.services.js';

// La API actual envuelve al Custodio en datos.personaje.
export const obtenerPersonaje = async () => {
  const datos = await solicitar('/personajes/actual');
  return datos.personaje;
};

export const obtenerUbicacion = async () => {
  const datos = await solicitar('/personajes/actual/ubicacion');
  // La vista llama accesible al indicador desbloqueada calculado por el backend.
  return {
    ...datos,
    destinos: datos.destinos.map((destino) => ({ ...destino, accesible: destino.desbloqueada })),
  };
};

export const viajarA = (codigoZona) =>
  solicitar('/personajes/actual/ubicacion', { metodo: 'PUT', cuerpo: { zona: codigoZona } });

export const explorarZona = () => solicitar('/exploraciones', { metodo: 'POST' });

export const curarEnSantuario = () => solicitar('/curaciones', { metodo: 'POST' });

export const fijarPuntoReaparicion = () =>
  solicitar('/personajes/actual/punto-reaparicion', { metodo: 'PUT' });

export const obtenerCronica = (limite = 5) =>
  solicitar(`/personajes/actual/historial?limite=${limite}`);
