// Cliente HTTP común del frontend.
// Responsabilidad única: hablar con la API REST y traducir su respuesta unificada
//   éxito → { ok: true, datos }      error → { ok: false, mensaje, codigo }
// Las páginas nunca llaman a fetch directamente: usan los servicios de cada vista.

const URL_BASE = '/api/v1';
const CLAVE_TOKEN = 'vaelthyra.token';

export class ErrorApi extends Error {
  constructor(mensaje, codigo, estado, detalles) {
    super(mensaje);
    this.codigo = codigo;
    this.estado = estado;
    this.detalles = detalles;
  }
}

export const obtenerToken = () => localStorage.getItem(CLAVE_TOKEN);
export const guardarToken = (token) => localStorage.setItem(CLAVE_TOKEN, token);
export const borrarToken = () => localStorage.removeItem(CLAVE_TOKEN);

export async function solicitar(ruta, { metodo = 'GET', cuerpo } = {}) {
  const cabeceras = { Accept: 'application/json' };
  const token = obtenerToken();
  if (token) cabeceras.Authorization = `Bearer ${token}`;
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';

  let respuesta;
  try {
    respuesta = await fetch(`${URL_BASE}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorApi('No hay conexión con el servidor.', 'SIN_CONEXION', 0);
  }

  let json = null;
  try {
    json = await respuesta.json();
  } catch {
    // La respuesta no trae JSON (por ejemplo, un proxy caído). Se trata abajo como error.
  }

  // Una petición antigua no debe borrar un token renovado por otro inicio de sesión.
  if (respuesta.status === 401 && token && obtenerToken() === token) {
    borrarToken();
    window.dispatchEvent(new Event('vaelthyra:sesion-expirada'));
  }

  const esExitosa = respuesta.ok && json?.ok === true;
  if (!esExitosa) {
    throw new ErrorApi(
      json?.mensaje ?? 'Ocurrió un error inesperado. Intenta de nuevo.',
      json?.codigo ?? 'DESCONOCIDO',
      respuesta.status,
      json?.detalles,
    );
  }
  return json.datos;
}
