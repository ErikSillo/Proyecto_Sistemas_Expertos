// Vista de referencia: Zona actual del Custodio.
// Patrón a seguir en las demás páginas:
//   1. La página solo maneja estado visual y eventos.
//   2. Los datos llegan por servicios (services/zona.services.js), nunca con fetch directo.
//   3. Las reglas (qué se puede explorar, a dónde se puede viajar) las decide el backend;
//      la página solo muestra lo que la API indica en `acciones` y `destinos`.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MAPAS_GRAFICOS } from '../juego/puntosMapa.js';
import { reproducirSonido } from '../juego/sonido.js';
import { api } from '../services/juego.services.js';
import BarraProgreso from '../components/BarraProgreso.jsx';
import EstadisticasCriatura from '../components/EstadisticasCriatura.jsx';
import Minimapa from '../components/Minimapa.jsx';
import PantallaCargaZona from '../components/PantallaCargaZona.jsx';
const AldeaGrafica = lazy(() => import('../components/AldeaGrafica.jsx'));
import {
  curarEnSantuario,
  explorarZona,
  fijarPuntoReaparicion,
  obtenerCronica,
  obtenerPersonaje,
  obtenerUbicacion,
  viajarA,
} from '../services/zona.services.js';
import './Zona.css';

const NOMBRE_ELEMENTO = {
  ASCUA: 'Ascua',
  RAIZ: 'Raíz',
  CORRIENTE: 'Corriente',
  VENDAVAL: 'Vendaval',
  VELO: 'Velo',
};

const NOMBRE_RAREZA = {
  COMUN: 'Común',
  POCO_COMUN: 'Poco común',
  RARO: 'Raro',
  MUY_RARO: 'Muy raro',
  LEGENDARIO: 'Legendario',
};

const cargarVista = () => Promise.all([obtenerPersonaje(), obtenerUbicacion(), obtenerCronica()]);

export default function Zona({ pausado = false, revision = '' }) {
  const navegar = useNavigate();

  const [estado, setEstado] = useState('cargando'); // 'cargando' | 'listo' | 'error'
  const [errorCarga, setErrorCarga] = useState(null);
  const [intentos, setIntentos] = useState(0);

  const [personaje, setPersonaje] = useState(null);
  const [ubicacion, setUbicacion] = useState(null);
  const [cronica, setCronica] = useState([]);

  const [accionEnCurso, setAccionEnCurso] = useState(null);
  const [avisoAccion, setAvisoAccion] = useState(null);
  const [ultimoResultado, setUltimoResultado] = useState(null);
  const [clima, setClima] = useState(null);
  const [cargaZona, setCargaZona] = useState({ codigo: null, nombre: 'Vaelthyra' });
  const [zonaOrigen, setZonaOrigen] = useState(null);
  const [transicionCombate, setTransicionCombate] = useState(null);
  const cargaInicioRef = useRef(0);
  const timerCargaRef = useRef(null);
  const zonaMontadaRef = useRef(null);

  const finalizarCargaZona = useCallback((codigo) => {
    if (codigo) zonaMontadaRef.current = codigo;
    const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const transcurrido = Date.now() - cargaInicioRef.current;
    const restante = reducido ? 0 : Math.max(0, 850 - transcurrido);
    if (timerCargaRef.current) clearTimeout(timerCargaRef.current);
    timerCargaRef.current = setTimeout(() => {
      setCargaZona(null);
      timerCargaRef.current = null;
    }, restante);
  }, []);

  useEffect(() => {
    if (!cargaZona) return;
    const rescate = setTimeout(() => setCargaZona(null), 2800);
    return () => clearTimeout(rescate);
  }, [cargaZona]);

  useEffect(() => () => {
    if (timerCargaRef.current) clearTimeout(timerCargaRef.current);
  }, []);

  const aplicarDatos = ([datosPersonaje, datosUbicacion, datosCronica]) => {
    setPersonaje(datosPersonaje);
    setUbicacion(datosUbicacion);
    setCronica(datosCronica.registros);
  };

  useEffect(() => {
    let vigente = true;
    if (!cargaInicioRef.current) cargaInicioRef.current = Date.now();
    cargarVista()
      .then((datos) => {
        if (!vigente) return;
        aplicarDatos(datos);
        const zonaCargada = datos[1].zona;
        if (MAPAS_GRAFICOS[zonaCargada.codigo] && zonaMontadaRef.current !== zonaCargada.codigo) {
          setCargaZona({ codigo: zonaCargada.codigo, nombre: zonaCargada.nombre });
        } else {
          setCargaZona(null);
        }
        setEstado('listo');
      })
      .catch((error) => {
        if (!vigente) return;
        setCargaZona(null);
        setErrorCarga(error);
        setEstado('error');
      });
    return () => {
      vigente = false;
    };
  }, [intentos, revision]);

  useEffect(() => {
    let vigente = true;
    api.clima().then((datos) => { if (vigente) setClima(datos); }).catch(() => {});
    return () => { vigente = false; };
  }, []);

  const reintentarCarga = () => {
    setEstado('cargando');
    setErrorCarga(null);
    setIntentos((n) => n + 1);
  };

  // Ejecuta una acción del juego, muestra sus eventos y refresca la vista con los datos del servidor.
  const ejecutarAccion = async (nombreAccion, operacion, alConfirmar) => {
    setAccionEnCurso(nombreAccion);
    setAvisoAccion(null);
    try {
      const datos = await operacion();
      if (nombreAccion === 'explorar' && datos?.resultado === 'CRIATURA') {
        reproducirSonido('especial');
        alConfirmar?.();
        const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reducido) {
          navegar('/encuentro');
          return;
        }
        setTransicionCombate({ nombreSalvaje: datos?.encuentro?.salvaje?.especie?.nombre || 'Criatura salvaje' });
        await new Promise((resolve) => setTimeout(resolve, 750));
        navegar('/encuentro');
        return;
      }
      reproducirSonido(nombreAccion === 'curar' ? 'curacion' : nombreAccion === 'viajar' ? 'viaje' : 'clic');
      alConfirmar?.();
      const vistaActualizada = await cargarVista();
      // Ambos cambios se aplican juntos para que el resultado y la zona nunca se vean desfasados.
      setUltimoResultado({ accion: nombreAccion, ...datos });
      aplicarDatos(vistaActualizada);
    } catch (error) {
      if (nombreAccion === 'viajar') setCargaZona(null);
      if (error.estado === 401) {
        setErrorCarga(error);
        setEstado('error');
        return;
      }
      setAvisoAccion(error.message);
    } finally {
      setAccionEnCurso(null);
    }
  };

  if (estado === 'cargando') {
    return (
      <PantallaCargaZona
        codigoZona={cargaZona?.codigo}
        nombreZona={cargaZona?.nombre}
        visible
      />
    );
  }

  if (estado === 'error') {
    return <PantallaError error={errorCarga} onReintentar={reintentarCarga} />;
  }

  const { zona, acciones, destinos, encuentroActivoId } = ubicacion;
  const hayAccionEnCurso = accionEnCurso !== null;
  const esPuntoReaparicion = personaje.puntoReaparicion.codigo === zona.codigo;
  const equipoDebilitado = zona.explorable && !acciones.explorar && !encuentroActivoId;
  const mostrarAvisoEncuentro = encuentroActivoId && ultimoResultado?.resultado !== 'CRIATURA';

  const mapa = MAPAS_GRAFICOS[zona.codigo];
  if (mapa) {
    return <>
      <PantallaCargaZona
        codigoZona={cargaZona?.codigo ?? zona.codigo}
        nombreZona={cargaZona?.nombre ?? zona.nombre}
        visible={Boolean(cargaZona)}
      />
      {transicionCombate && (
        <div className="transicion-combate" role="status" aria-live="assertive">
          <div className="transicion-combate__banda transicion-combate__banda--sup" />
          <div className="transicion-combate__cartel">
            <span>¡ENCUENTRO SALVAJE!</span>
            <strong>{transicionCombate.nombreSalvaje}</strong>
          </div>
          <div className="transicion-combate__banda transicion-combate__banda--inf" />
        </div>
      )}
      <Suspense fallback={null}>
      <AldeaGrafica
        key={`${personaje.id}:${zona.codigo}`}
        mapa={mapa}
        personaje={personaje}
        pausado={pausado || Boolean(cargaZona) || Boolean(transicionCombate)}
        zona={zona}
        zonaOrigen={zonaOrigen}
        destinos={destinos}
        acciones={{ ...acciones, guardar: acciones.guardar && !esPuntoReaparicion }}
        encuentroActivo={Boolean(encuentroActivoId)}
        ocupado={hayAccionEnCurso}
        aviso={avisoAccion}
        eventos={ultimoResultado?.eventos}
        clima={clima}
        alCurar={() => ejecutarAccion('curar', curarEnSantuario)}
        alGuardar={() => ejecutarAccion('guardar', fijarPuntoReaparicion)}
        alSantuario={() => navegar('/santuario')}
        alGremio={() => navegar('/gremio')}
        alMercado={() => navegar('/tienda')}
        alViajar={(codigo) => {
          const destino = destinos.find((d) => d.codigo === codigo);
          cargaInicioRef.current = Date.now();
          setZonaOrigen(zona.codigo);
          setCargaZona({ codigo, nombre: destino?.nombre || codigo });
          ejecutarAccion('viajar', () => viajarA(codigo));
        }}
        alListo={() => finalizarCargaZona(zona.codigo)}
        alExplorar={(alConfirmar) => ejecutarAccion('explorar', explorarZona, alConfirmar)}
      />
      </Suspense>
    </>;
  }

  return (
    <div className="zona">
      <Minimapa key={zona.codigo} zona={zona} destinos={destinos} />
      <header className="custodio">
        <div className="custodio__identidad">
          <span className="custodio__runa" aria-hidden="true">●</span>
          <div>
            <p className="custodio__nombre">{personaje.nombre}</p>
            <p className="custodio__rango">
              {personaje.rango} · Nivel {personaje.nivel}
            </p>
          </div>
        </div>
        <div className="custodio__barras">
          <BarraProgreso etiqueta="Vitalidad" valor={personaje.vitalidad} maximo={personaje.vitalidadMax} />
          <BarraProgreso
            etiqueta="Experiencia"
            variante="experiencia"
            valor={personaje.experiencia}
            maximo={personaje.experienciaSiguienteNivel}
          />
        </div>
        <p className="custodio__esquirlas">
          <span aria-hidden="true">◆</span> {personaje.esquirlas}
          <span className="sr-only"> Esquirlas Arcanas</span>
        </p>
      </header>

      <main className="zona__principal">
        <section className="tarjeta lugar" aria-labelledby="titulo-zona">
          <p className="lugar__tipo">{zona.tipo === 'PUEBLO' ? 'Pueblo' : 'Zona salvaje'}</p>
          <h1 id="titulo-zona" className="lugar__nombre">{zona.nombre}</h1>
          <p className="lugar__descripcion">{zona.descripcion}</p>
          <ul className="lugar__servicios" aria-label="Servicios de la zona">
            {zona.esSantuario && <li className="etiqueta etiqueta--azul">Santuario Rúnico</li>}
            {zona.tieneCuracion && <li className="etiqueta">Sanación</li>}
            {zona.tieneTienda && <li className="etiqueta">Mercado de Runas</li>}
            {zona.explorable && <li className="etiqueta">Explorable</li>}
            {esPuntoReaparicion && <li className="etiqueta etiqueta--azul">Tu punto de reaparición</li>}
          </ul>
        </section>

        {mostrarAvisoEncuentro && (
          <section className="tarjeta aviso-encuentro" role="status">
            <p>Una criatura salvaje te espera. No puedes explorar ni viajar hasta resolver el encuentro.</p>
            <button type="button" className="boton boton--primario" onClick={() => navegar('/encuentro')}>
              Volver al encuentro
            </button>
          </section>
        )}

        <section className="tarjeta" aria-labelledby="titulo-acciones">
          <h2 id="titulo-acciones" className="tarjeta__titulo">¿Qué harás, Custodio?</h2>
          <div className="acciones">
            {zona.explorable && (
              <button
                type="button"
                className="boton boton--primario"
                disabled={!acciones.explorar || hayAccionEnCurso}
                onClick={() => ejecutarAccion('explorar', explorarZona)}
              >
                {accionEnCurso === 'explorar' ? 'Explorando…' : 'Explorar'}
              </button>
            )}
            {acciones.curar && (
              <button
                type="button"
                className="boton"
                disabled={hayAccionEnCurso}
                onClick={() => ejecutarAccion('curar', curarEnSantuario)}
              >
                {accionEnCurso === 'curar' ? 'Sanando…' : 'Sanar equipo'}
              </button>
            )}
            {acciones.guardar && (
              <button
                type="button"
                className="boton"
                disabled={esPuntoReaparicion || hayAccionEnCurso}
                onClick={() => ejecutarAccion('guardar', fijarPuntoReaparicion)}
              >
                {esPuntoReaparicion ? 'Reaparición fijada aquí' : 'Fijar reaparición'}
              </button>
            )}
            {acciones.comprar && (
              <Link className="boton" to="/tienda">Mercado de Runas</Link>
            )}
            <Link className="boton boton--sutil" to="/equipo">Ver equipo</Link>
          </div>
          {equipoDebilitado && (
            <p className="acciones__nota">
              Tu equipo no puede pelear. Regresa a un santuario para sanarlo antes de explorar.
            </p>
          )}
          {avisoAccion && <p className="aviso" role="alert">{avisoAccion}</p>}
        </section>

        <section className="tarjeta resultado" aria-labelledby="titulo-resultado" aria-live="polite">
          <h2 id="titulo-resultado" className="tarjeta__titulo">Lo que sucede</h2>
          {ultimoResultado ? (
            <ResultadoAccion resultado={ultimoResultado} onIrAlEncuentro={() => navegar('/encuentro')} />
          ) : (
            <p className="resultado__vacio">{textoSinResultado(zona, encuentroActivoId)}</p>
          )}
        </section>
      </main>

      <aside className="zona__lateral">
        <nav className="tarjeta" aria-labelledby="titulo-caminos">
          <h2 id="titulo-caminos" className="tarjeta__titulo">Caminos</h2>
          <ul className="caminos">
            {destinos.map((destino) => (
              <li
                key={destino.codigo}
                className={`camino ${destino.accesible ? '' : 'camino--bloqueado'}`}
              >
                <div className="camino__info">
                  <span className="camino__nombre">{destino.nombre}</span>
                  <span className="camino__tipo">{destino.tipo === 'PUEBLO' ? 'Pueblo' : 'Zona'}</span>
                  {!destino.accesible && <span className="camino__motivo">{destino.motivo}</span>}
                </div>
                {destino.accesible ? (
                  <button
                    type="button"
                    className="boton boton--pequeno"
                    disabled={hayAccionEnCurso || Boolean(encuentroActivoId)}
                    onClick={() => ejecutarAccion('viajar', () => viajarA(destino.codigo))}
                  >
                    Viajar
                  </button>
                ) : (
                  <span className="camino__candado" aria-label="Bloqueado">⊘</span>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <section className="tarjeta" aria-labelledby="titulo-cronica">
          <h2 id="titulo-cronica" className="tarjeta__titulo">Crónica reciente</h2>
          {cronica.length === 0 ? (
            <p className="resultado__vacio">Aún no hay hechos registrados.</p>
          ) : (
            <ol className="cronica">
              {cronica.map((registro) => (
                <li key={registro.id} className="cronica__registro">
                  <span>{registro.descripcion}</span>
                  <time dateTime={registro.creadoEn}>{formatearHora(registro.creadoEn)}</time>
                </li>
              ))}
            </ol>
          )}
          <Link className="enlace" to="/historial">Ver historial completo</Link>
        </section>
      </aside>
    </div>
  );
}

function ResultadoAccion({ resultado, onIrAlEncuentro }) {
  const { eventos = [], encuentro, objeto } = resultado;
  return (
    <div className="resultado__contenido">
      <ul className="eventos">
        {eventos.map((texto, indice) => (
          <li key={indice}>{texto}</li>
        ))}
      </ul>

      {resultado.resultado === 'CRIATURA' && encuentro && (
        <article className={`criatura criatura--${encuentro.salvaje.especie.elemento.toLowerCase()}`}>
          <header className="criatura__cabecera">
            <h3 className="criatura__nombre">{encuentro.salvaje.especie.nombre}</h3>
            <span className="criatura__nivel">Nv. {encuentro.salvaje.nivel}</span>
          </header>
          <div className="criatura__etiquetas">
            <span className="etiqueta etiqueta--elemento">
              {NOMBRE_ELEMENTO[encuentro.salvaje.especie.elemento]}
            </span>
            <span className="etiqueta">{NOMBRE_RAREZA[encuentro.salvaje.especie.rareza]}</span>
          </div>
          <BarraProgreso
            etiqueta="HP"
            valor={encuentro.salvaje.hpActual}
            maximo={encuentro.salvaje.hpMax}
            compacta
          />
          <EstadisticasCriatura ataque={encuentro.salvaje.ataque} defensa={encuentro.salvaje.defensa} />
          <button type="button" className="boton boton--primario" onClick={onIrAlEncuentro}>
            Ir al encuentro
          </button>
        </article>
      )}

      {resultado.resultado === 'OBJETO' && objeto && (
        <p className="hallazgo">
          +{objeto.cantidad} {objeto.nombre}
        </p>
      )}
    </div>
  );
}

function PantallaError({ error, onReintentar }) {
  const sinSesion = error?.estado === 401;
  const sinPersonaje = error?.codigo === 'NO_ENCONTRADO';

  return (
    <div className="zona zona--centrada">
      <section className="tarjeta pantalla-error" role="alert">
        {sinSesion && (
          <>
            <h1 className="tarjeta__titulo">Tu sesión terminó</h1>
            <p>Inicia sesión de nuevo para continuar tu aventura.</p>
            <Link className="boton boton--primario" to="/login">Iniciar sesión</Link>
          </>
        )}
        {sinPersonaje && (
          <>
            <h1 className="tarjeta__titulo">Aún no eres Custodio</h1>
            <p>El Archivo de Lumyr te espera para registrar tu runa y entregarte tu primera criatura.</p>
            <Link className="boton boton--primario" to="/personaje/nuevo">Crear Custodio</Link>
          </>
        )}
        {!sinSesion && !sinPersonaje && (
          <>
            <h1 className="tarjeta__titulo">No pudimos cargar la zona</h1>
            <p>{error?.message ?? 'Ocurrió un error inesperado.'}</p>
            <button type="button" className="boton boton--primario" onClick={onReintentar}>
              Reintentar
            </button>
          </>
        )}
      </section>
    </div>
  );
}

function textoSinResultado(zona, encuentroActivoId) {
  if (encuentroActivoId) return 'Hay un encuentro sin resolver en esta zona.';
  if (zona.explorable) return 'El lugar guarda silencio. Explora para descubrir qué se oculta aquí.';
  return 'Estás a salvo dentro del pueblo. Elige un camino para salir a explorar.';
}

function formatearHora(fechaIso) {
  return new Date(fechaIso).toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' });
}

