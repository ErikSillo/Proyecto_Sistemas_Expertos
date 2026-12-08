import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../services/juego.services.js'
import { borrarToken, obtenerToken } from '../services/api.services.js'
import { iniciarSesion } from '../services/auth.services.js'
import BarraProgreso from '../components/BarraProgreso.jsx'
import EstadisticasCriatura from '../components/EstadisticasCriatura.jsx'
import GuiaInicio, { CLAVE_GUIA } from '../components/GuiaInicio.jsx'
import Zona from './Zona.jsx'
import Coliseo from '../components/Coliseo.jsx'
import ObjetosCombate from '../components/ObjetosCombate.jsx'
import { extraerFeedbackCombate } from '../juego/efectosCombate.js'
import { alternarOraculo, oraculoActivo, recomendarAccionCombate } from '../juego/oraculo.js'
import { alternarSonido, reproducirSonido, sonidoActivo } from '../juego/sonido.js'
import { curarEnSantuario, fijarPuntoReaparicion } from '../services/zona.services.js'

const nombreValido = (s) => s.trim().length >= 2 && s.trim().length <= 40 && /^[a-záéíóúüñ0-9 '-]+$/iu.test(s.trim())
const etiqueta = (s = '') => s.replaceAll('_', ' ').toLowerCase()
function useDatos(cargar, deps = []) {
  const [datos, setDatos] = useState(null), [error, setError] = useState(null), [version, setVersion] = useState(0)
  const navegar = useNavigate()
  useEffect(() => {
    let vigente = true
    cargar().then(d => { if (vigente) { setDatos(d); setError(null) } }).catch(e => {
      if (!vigente) return
      if (e.estado === 401 && !obtenerToken()) navegar('/login', { replace: true })
      else if (e.estado === 404 && e.codigo === 'NO_ENCONTRADO' && obtenerToken()) navegar('/personaje/nuevo', { replace: true })
      else setError(e)
    })
    return () => { vigente = false }
    // La lista de dependencias representa los parámetros de la consulta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version])
  return { datos, error, recargar: () => setVersion(v => v + 1) }
}
function Estado({ error, recargar }) { return <main className="juego"><section className="tarjeta"><p role={error ? 'alert' : 'status'}>{error?.message || 'Consultando el Archivo de Lumyr…'}</p>{error && <button className="boton" onClick={recargar}>Reintentar</button>}</section></main> }
function Eventos({ eventos = [] }) { return eventos.length > 0 && <ul className="eventos">{eventos.map((e, i) => <li key={i}>{e}</li>)}</ul> }
function Tarjeta({ criatura: c }) { const especie = c.especie || c; const elemento = especie.elemento || c.elemento || 'VELO'; const simbolos = { ASCUA: '●', RAIZ: '●', CORRIENTE: '≈', VENDAVAL: '○', VELO: '○' }; return <article className={`tarjeta ficha ficha--${elemento.toLowerCase()}${especie.rareza ? ` ficha--rareza-${especie.rareza.toLowerCase()}` : ""}`}><div className="ficha__emblema" aria-hidden="true"><span>{simbolos[elemento] || '○'}</span>{especie.codigo && <img className="ficha__imagen" src={`/imagenes/criaturas/${especie.codigo}.png`} alt="" loading="lazy" onError={e => { e.currentTarget.hidden = true }} />}</div><div className="ficha__contenido"><div className="ficha__categorias"><span className="ficha__tipo">{etiqueta(elemento)}</span>{especie.rareza && <span className={`ficha__rareza ficha__rareza--${especie.rareza.toLowerCase()}`}>{etiqueta(especie.rareza)}</span>}</div><h3>{c.nombre || especie.nombre} {c.nivel && <small>· Nivel {c.nivel}</small>}</h3>{c.hpMax != null && <BarraProgreso etiqueta="HP" valor={c.hpActual} maximo={c.hpMax} compacta />}{c.hpBase != null && <p className="ficha__estadisticas">HP {c.hpBase}</p>}<EstadisticasCriatura ataque={c.ataque ?? c.ataqueBase} defensa={c.defensa ?? c.defensaBase} />{c.experiencia != null && <p className="ficha__estadisticas">Experiencia {c.experiencia}</p>}</div></article> }
export function Protegida() { return obtenerToken() ? <Outlet /> : <Navigate to="/login" replace /> }
export function Marco() {
 const navegar = useNavigate(), ubicacion = useLocation(), [abierto, setAbierto] = useState(false)
 const [sonido, setSonido] = useState(() => sonidoActivo())
 const [pendientes, setPendientes] = useState({ gremio: 0, logros: 0 })
 const [revisionZona, setRevisionZona] = useState(0)
 const rutaAnterior = useRef(ubicacion.pathname)
 const [guiaAbierta, setGuiaAbierta] = useState(() => {
  try {
   return localStorage.getItem(CLAVE_GUIA) !== '1'
  } catch {
   return false
  }
 })
 useEffect(() => {
  const previa = rutaAnterior.current
  rutaAnterior.current = ubicacion.pathname
  if (previa !== '/zona' && ubicacion.pathname === '/zona') {
   Promise.resolve().then(() => setRevisionZona((v) => v + 1))
  }
 }, [ubicacion.pathname])
 useEffect(() => {
  let vigente = true
  Promise.all([api.misiones(), api.logros()])
   .then(([m, l]) => {
    if (!vigente) return
    setPendientes({ gremio: m?.resumen?.listas ?? 0, logros: l?.resumen?.reclamables ?? 0 })
   })
   .catch(() => {})
  return () => { vigente = false }
 }, [revisionZona])
 const cerrarGuia = () => {
  try {
   localStorage.setItem(CLAVE_GUIA, '1')
  } catch {
   // Ignorar errores de almacenamiento.
  }
  setGuiaAbierta(false)
 }
 const panel = ubicacion.pathname !== '/zona'
 const totalPendientes = pendientes.gremio + pendientes.logros
 return <><Zona pausado={panel || abierto || guiaAbierta} revision={revisionZona} /><div className="menu-juego"><button type="button" className="menu-juego__boton menu-juego__sonido" aria-label={sonido ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'} aria-pressed={sonido} onClick={() => setSonido(alternarSonido())}>{sonido ? '🔊' : '🔇'}</button><button type="button" className="menu-juego__boton" aria-expanded={abierto} aria-controls="menu-opciones" onClick={() => setAbierto(!abierto)}>{abierto ? '✕ Cerrar' : '☰ Menú'}{!abierto && totalPendientes > 0 && <span className="menu-juego__badge" aria-label={`${totalPendientes} recompensas listas`}>{totalPendientes}</span>}</button>{abierto && <div id="menu-opciones" className="menu-juego__opciones" aria-label="Opciones del juego">{[['/zona','Zona'],['/equipo','Equipo'],['/inventario','Inventario'],['/mapa','Mapa'],['/archivo','Archivo'],['/gremio','Gremio',pendientes.gremio],['/logros','Logros',pendientes.logros],['/historial','Historial'],['/ajustes','Ajustes']].map(([url,nombre,cuenta]) => <Link key={url} to={url} onClick={() => setAbierto(false)}><span>{nombre}</span>{cuenta > 0 && <span className="menu-juego__badge">{cuenta}</span>}</Link>)}<button type="button" onClick={() => { setAbierto(false); setGuiaAbierta(true) }}>Guía rápida</button><button onClick={() => { borrarToken(); navegar('/') }}>Cerrar sesión</button></div>}</div>{panel && <div className="panel-juego" role="dialog" aria-modal="true" aria-label="Panel del juego"><button className="panel-juego__cerrar" type="button" onClick={() => navegar('/zona')}>✕ Cerrar</button><Outlet /></div>}<GuiaInicio abierta={guiaAbierta} alCerrar={cerrarGuia} /></>
}
export function Registro() {
 const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [confirmar, setConfirmar] = useState(''), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false); const navegar = useNavigate()
 async function enviar(e) { e.preventDefault(); if (ocupado) return; if (password !== confirmar) return setError('Las contraseñas no coinciden.'); if (password.length < 8 || password.length > 72 || new TextEncoder().encode(password).length > 72) return setError('La contraseña debe tener entre 8 y 72 caracteres y no superar 72 bytes.'); setOcupado(true); setError(''); try { await api.registrar({ email: email.trim(), password }); await iniciarSesion({ email, password }); navegar('/personaje/nuevo', { replace: true }) } catch (err) { setError(err.message) } finally { setOcupado(false) } }
 return <main className="juego estrecho"><section className="tarjeta"><p className="eyebrow">LA ORDEN TE ESPERA</p><h1>Crear cuenta</h1><form className="formulario" onSubmit={enviar}><label>Correo<input type="email" required maxLength="120" value={email} onChange={e => setEmail(e.target.value)} /></label><label>Contraseña<input type="password" required autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} /></label><label>Confirmar contraseña<input type="password" required autoComplete="new-password" value={confirmar} onChange={e => setConfirmar(e.target.value)} /></label><button className="boton boton--primario" disabled={ocupado}>{ocupado ? 'Creando…' : 'Crear cuenta'}</button></form>{error && <p className="aviso" role="alert">{error}</p>}<p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p></section></main>
}
export function CrearCustodio() {
 const { datos, error, recargar } = useDatos(() => api.especies('?inicial=true')); const [nombre, setNombre] = useState(''), [especieInicial, setEspecie] = useState(''), [aviso, setAviso] = useState(''), [ocupado, setOcupado] = useState(false); const navegar = useNavigate()
 async function crear(e) { e.preventDefault(); setOcupado(true); try { await api.crearPersonaje({ nombre: nombre.trim(), especieInicial }); navegar('/zona', { replace: true }) } catch (err) { if (err.estado === 409) navegar('/zona', { replace: true }); else setAviso(err.message) } finally { setOcupado(false) } }
 if (!datos) return <Estado error={error} recargar={recargar} />
 return <main className="juego"><p className="eyebrow">TU AVENTURA COMIENZA</p><h1>Conviértete en Custodio</h1><p>La Orden de los Ángeles Azules te espera. Elige tu nombre y tu primera criatura.</p><form onSubmit={crear} className="formulario"><label>Nombre del Custodio<input value={nombre} maxLength="40" onChange={e => setNombre(e.target.value)} /></label><fieldset><legend>Elige una criatura inicial</legend><div className="cuadricula">{datos.especies.map(c => <label className="seleccion" key={c.codigo}><input type="radio" name="especie" value={c.codigo} checked={especieInicial === c.codigo} onChange={() => setEspecie(c.codigo)} /><Tarjeta criatura={c} /></label>)}</div></fieldset>{aviso && <p role="alert" className="aviso">{aviso}</p>}<button className="boton boton--primario" disabled={!nombreValido(nombre) || !especieInicial || ocupado}>Comenzar aventura</button></form></main>
}
export function Bestiario() {
 const [params, setParams] = useSearchParams(); const elemento = params.get('elemento') || '', rareza = params.get('rareza') || ''; const consulta = new URLSearchParams(); if (elemento) consulta.set('elemento', elemento); if (rareza) consulta.set('rareza', rareza)
 const { datos, error, recargar } = useDatos(() => api.especies(consulta.size ? `?${consulta}` : ''), [elemento, rareza]); function cambiar(k,v) { const p = new URLSearchParams(params); v ? p.set(k,v) : p.delete(k); setParams(p) }
 return <main className="juego"><Link to="/">← Inicio</Link><p className="eyebrow">ARCHIVO DE CRIATURAS</p><h1>Bestiario</h1><div className="filtros"><label>Elemento<select value={elemento} onChange={e => cambiar('elemento',e.target.value)}><option value="">Todos</option>{['ASCUA','RAIZ','CORRIENTE','VENDAVAL','VELO'].map(x => <option key={x}>{x}</option>)}</select></label><label>Rareza<select value={rareza} onChange={e => cambiar('rareza',e.target.value)}><option value="">Todas</option>{['COMUN','POCO_COMUN','RARO','MUY_RARO','LEGENDARIO'].map(x => <option key={x}>{x}</option>)}</select></label></div>{error ? <Estado error={error} recargar={recargar} /> : !datos ? <p>Cargando…</p> : <div className="cuadricula">{datos.especies.map(c => c.rareza === 'LEGENDARIO' ? <article className="tarjeta ficha sellada" key={c.codigo}><h3>Guardián desconocido</h3></article> : <Tarjeta key={c.codigo} criatura={c} />)}</div>}</main>
}
export function Encuentro() {
  const [version, setVersion] = useState(0)
  const [encuentro, setEncuentro] = useState(null)
  const [criaturas, setCriaturas] = useState([])
  const [objetos, setObjetos] = useState([])
  const [error, setError] = useState(null)
  const [eventos, setEventos] = useState([])
  const [resultado, setResultado] = useState(null)
  const [objeto, setObjeto] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [animacion, setAnimacion] = useState(null)
  const [sonido, setSonido] = useState(() => sonidoActivo())
  const [consejeroActivo, setConsejeroActivo] = useState(() => oraculoActivo())
  const [mostrarRelevo, setMostrarRelevo] = useState(false)
  const [verReglas, setVerReglas] = useState(false)
  const navegar = useNavigate()

  useEffect(() => {
    let vigente = true
    Promise.all([api.encuentro(), api.inventario(), api.criaturas()])
      .then(([e, inventario, equipo]) => {
        if (!vigente) return
        setEncuentro(e.encuentro)
        setObjetos(inventario.objetos)
        setCriaturas(equipo.criaturas)
        setError(null)
      })
      .catch(e => {
        if (!vigente) return
        if (e.estado === 401 && !obtenerToken()) navegar('/login', { replace: true })
        else {
          if (e.estado === 404) setEncuentro(null)
          setError(e)
        }
      })
    return () => { vigente = false }
  }, [version, navegar])

  async function actuar(accion, criaturaId) {
    if (ocupado) return
    setOcupado(true)
    setError(null)
    try {
      const cuerpo = { turno: encuentro.turno }
      if (accion === 'elecciones' || accion === 'relevos') cuerpo.criaturaId = criaturaId
      if (accion === 'capturas' || accion === 'curaciones') cuerpo.objeto = objeto
      const respuesta = await api.actuar(encuentro.id, accion, cuerpo)
      if (accion === 'elecciones') {
        reproducirSonido('clic')
        setEncuentro(respuesta.encuentro)
        return
      }
      if (accion === 'relevos') setMostrarRelevo(false)
      const ataque = accion === 'ataques' || accion === 'especiales'
      const esCaptura = accion === 'capturas'
      const capturaExito = respuesta.encuentro.estado === 'CAPTURADA'
      const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const contraataque = respuesta.acciones?.ataqueSalvaje
      const feedback = extraerFeedbackCombate({ encuentroAnterior: encuentro, respuesta, accion })
      const sonidoAccion = { ataques: 'ataque', especiales: 'especial', defensas: 'defensa', curaciones: 'curacion', capturas: 'captura', huidas: 'huida', relevos: 'viaje' }[accion]
      if (sonidoAccion) reproducirSonido(sonidoAccion)
      if (feedback.rival?.eficacia === 'muy-eficaz') {
        setTimeout(() => reproducirSonido('eficaz'), 260)
      }
      if (contraataque) {
        setTimeout(() => reproducirSonido('impacto'), 700)
      }
      if (esCaptura && !movimientoReducido) {
        setTimeout(() => reproducirSonido('clic'), 620)
        setTimeout(() => reproducirSonido('clic'), 980)
        setTimeout(() => reproducirSonido(capturaExito ? 'victoria' : 'huida'), 1300)
      }
      const efectoInicial = { ataques: 'ataque', especiales: 'ataque', curaciones: 'curacion', huidas: 'huida', defensas: 'guardia' }[accion]
      setAnimacion({
        turno: respuesta.encuentro.turno,
        ataque,
        respuesta: contraataque,
        captura: esCaptura ? { exito: capturaExito, elemento: encuentro.salvaje?.especie?.elemento } : null,
        feedback,
        propio: [efectoInicial, contraataque && 'contraimpacto'].filter(Boolean),
        rival: [
          ataque && 'impacto',
          respuesta.acciones?.salvaje === 'DEFENSA' && 'guardia',
          esCaptura && (capturaExito ? 'absorcion-exito' : 'absorcion-fallo'),
          contraataque && 'contraataque',
        ].filter(Boolean),
      })
      // Mantiene en escena a la criatura que participó hasta que termine la animación.
      if (accion !== 'cierres' && !movimientoReducido) {
        await new Promise(resolve => setTimeout(resolve, esCaptura ? 1750 : contraataque ? 1030 : 630))
      }
      if ((respuesta.encuentro.estado === 'CAPTURADA' || respuesta.encuentro.puedeCapturar) && !(esCaptura && !movimientoReducido)) {
        reproducirSonido('victoria')
      } else if (respuesta.encuentro.estado === 'DERROTA') {
        reproducirSonido('derrota')
      }
      setAnimacion(null)
      setEncuentro(respuesta.encuentro)
      setEventos(previos => [...previos, ...respuesta.eventos])
      setResultado(anterior => ({ recompensas: anterior?.recompensas, ...respuesta }))
      if (cuerpo.objeto) {
        setObjeto('')
        setObjetos(previos => previos.map(item => item.codigo === cuerpo.objeto
          ? { ...item, cantidad: item.cantidad - 1 } : item))
      }
    } catch (e) {
      setError(e)
      if (e.estado === 401 && !obtenerToken()) navegar('/login', { replace: true })
      if (e.estado === 409) setVersion(v => v + 1)
    } finally {
      setOcupado(false)
    }
  }

  if (!encuentro) return error?.estado === 404
    ? <main className="juego"><section className="tarjeta"><h1>No hay ningún encuentro activo</h1><Link to="/zona">Volver a la zona</Link></section></main>
    : <Estado error={error} recargar={() => setVersion(v => v + 1)} />

  const terminado = encuentro.estado !== 'ACTIVO'
  const puedeCapturar = encuentro.puedeCapturar
  const disponibles = objetos.filter(o => o.tipo === (puedeCapturar ? 'SELLO' : 'CURACION') && o.cantidad > 0)
  const elegido = disponibles.find(o => o.codigo === objeto)
  const activa = criaturas.find(c => c.id === encuentro.criaturaActiva?.id)
  const relevosDisponibles = criaturas.filter(c => c.hpActual > 0 && c.id !== encuentro.criaturaActiva?.id)
  const recomendacion = consejeroActivo && !terminado && !encuentro.necesitaElegir
    ? recomendarAccionCombate({ encuentro, criaturas, objetos })
    : null

  return <main className="combate combate--entrada">
    <header className="combate__cabecera">
      <div><span>ENCUENTRO SALVAJE</span><h1>{encuentro.necesitaElegir ? 'Elige tu criatura' : puedeCapturar ? 'Victoria' : terminado ? etiqueta(encuentro.estado) : `Turno ${encuentro.turno}`}</h1></div>
      <div className="combate__cabecera-acciones">
        <button type="button" className="boton combate__sonido" aria-label={sonido ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'} aria-pressed={sonido} onClick={() => setSonido(alternarSonido())}>{sonido ? '🔊' : '🔇'}</button>
        <div className="combate__vitalidad"><BarraProgreso etiqueta="Vitalidad del Custodio" valor={encuentro.custodio.vitalidad} maximo={encuentro.custodio.vitalidadMax} /></div>
      </div>
    </header>
    {recomendacion && <aside className="oraculo" aria-label="Consejero táctico">
      <div className="oraculo__cabecera">
        <strong>Oráculo: {recomendacion.titulo}</strong>
        <div className="oraculo__acciones">
          <button type="button" className="boton oraculo__btn" onClick={() => setVerReglas(v => !v)}>{verReglas ? 'Ocultar reglas' : 'Ver reglas'}</button>
          <button type="button" className="boton oraculo__btn" onClick={() => setConsejeroActivo(alternarOraculo())}>Desactivar</button>
        </div>
      </div>
      <p>{recomendacion.explicacion}</p>
      {verReglas && <ul className="oraculo__reglas">{recomendacion.reglas.map((r, i) => <li key={i}>{r}</li>)}</ul>}
    </aside>}
    <Coliseo encuentro={encuentro} especieActiva={activa?.especie} animacion={animacion} />
    <section className="combate__panel">
      <div className="combate__eventos" aria-live="polite">
        <Eventos eventos={eventos.slice(-4)} />
        {resultado?.probabilidad != null && <p>Probabilidad de vínculo: {Math.round(resultado.probabilidad * 100)} %</p>}
        {error && <p role="alert" className="aviso">{error.message}</p>}
      </div>
      {encuentro.necesitaElegir ? <div className="combate__controles" aria-busy={ocupado}>
        <div className="combate__seleccion" aria-label="Criaturas del inventario">
          {criaturas.map(c => <button key={c.id} className="boton combate__opcion" disabled={ocupado || c.hpActual <= 0} onClick={() => actuar('elecciones', c.id)}>
            {c.especie?.codigo && <img alt="" src={`/imagenes/criaturas/${c.especie.codigo}.png`} />}
            <span>
              <strong>{c.nombre}</strong>
              <small>Nivel {c.nivel} · {c.hpActual}/{c.hpMax} HP · {c.ubicacion === 'EQUIPO' ? 'Equipo' : 'Depósito'}</small>
              <EstadisticasCriatura ataque={c.ataque} defensa={c.defensa} />
            </span>
          </button>)}
        </div>
        <div className="combate__acciones">
          <button className="boton" disabled={ocupado} onClick={() => actuar('huidas')}>Huir</button>
        </div>
      </div> : terminado ? <div>
        {resultado?.recompensas && <p>Experiencia: {resultado.recompensas.experiencia} · Esquirlas: {resultado.recompensas.esquirlas}</p>}
        <Link className="boton boton--primario" to="/zona">Volver a la zona</Link>
      </div> : puedeCapturar ? <div className="combate__controles" aria-busy={ocupado}>
        <h2>¿Quieres capturar a {encuentro.salvaje.especie.nombre}?</h2>
        {disponibles.length > 0
          ? <ObjetosCombate objetos={disponibles} seleccionado={elegido?.codigo} alSeleccionar={setObjeto} ocupado={ocupado} />
          : <p>No tienes sellos de captura.</p>}
        <div className="combate__acciones">
          <button className="boton boton--primario" disabled={ocupado || !elegido} onClick={() => actuar('capturas')}>Capturar</button>
          <button className="boton" disabled={ocupado} onClick={() => actuar('cierres')}>Continuar</button>
        </div>
      </div> : <div className="combate__controles" aria-busy={ocupado}>
        <ObjetosCombate objetos={disponibles} seleccionado={elegido?.codigo} alSeleccionar={setObjeto} ocupado={ocupado} />
        <div className="combate__acciones">
          <button className="boton boton--primario" disabled={ocupado} onClick={() => actuar('ataques')}>Atacar</button>
          <button
            className="boton boton--especial"
            disabled={ocupado || !encuentro.especialDisponible}
            title={encuentro.especialDisponible ? encuentro.habilidadEspecial?.descripcion : 'Se recarga en el siguiente turno par'}
            onClick={() => actuar('especiales')}
          >
            ⚡ {encuentro.habilidadEspecial?.nombre ?? 'Especial'}
          </button>
          <button className="boton" disabled={ocupado} onClick={() => actuar('defensas')}>Defender</button>
          <button className="boton" disabled={ocupado || elegido?.tipo !== 'CURACION'} onClick={() => actuar('curaciones')}>Curar</button>
          {relevosDisponibles.length > 0 && <button className="boton" disabled={ocupado} onClick={() => setMostrarRelevo(v => !v)}>{mostrarRelevo ? 'Cancelar relevo' : 'Relevar'}</button>}
          <button className="boton" disabled={ocupado} onClick={() => actuar('huidas')}>Huir</button>
        </div>
        {mostrarRelevo && relevosDisponibles.length > 0 && <div className="combate__relevos" aria-label="Elegir criatura de relevo">
          {relevosDisponibles.map(c => <button key={c.id} className="boton" disabled={ocupado} onClick={() => actuar('relevos', c.id)}>
            {c.nombre} · Nv.{c.nivel} ({c.hpActual}/{c.hpMax} HP)
          </button>)}
        </div>}
      </div>}
    </section>
  </main>
}


export function Equipo() {
 const { datos, error, recargar } = useDatos(() => Promise.all([api.criaturas(), api.ubicacion(), api.inventario()])); const [aviso, setAviso] = useState(''), [ocupado, setOcupado] = useState(false), [confirmar, setConfirmar] = useState(null), [apodos, setApodos] = useState({}), [objetos, setObjetos] = useState({})
 async function ejecutar(fn) { if (ocupado) return; setOcupado(true); setAviso(''); try { const r = await fn(); setAviso(r.eventos?.join(' ') || 'Cambios guardados.'); setConfirmar(null); recargar() } catch(e) { setAviso(e.message) } finally { setOcupado(false) } }
 if (!datos) return <Estado error={error} recargar={recargar} />
 const [criaturas, ubicacion, inventario] = datos; const curas = inventario.objetos.filter(o => o.tipo === 'CURACION' && o.cantidad > 0)
 return <main className="juego"><p className="eyebrow">TUS COMPAÑEROS</p><h1>Equipo y depósito</h1>{aviso && <p role="status" className="aviso">{aviso}</p>}{error && <p role="alert">{error.message}</p>}{['EQUIPO','DEPOSITO'].map(grupo => <section key={grupo}><h2>{grupo === 'EQUIPO' ? 'Equipo activo' : 'Depósito del Santuario'}</h2>{!(ubicacion.zona.tieneCuracion && !ubicacion.encuentroActivoId) && grupo === 'DEPOSITO' && <p>Solo puedes mover criaturas en un Santuario de Sanación.</p>}<div className="cuadricula">{criaturas.criaturas.filter(c => c.ubicacion === grupo).sort((a,b) => a.posicion-b.posicion).map(c => <div key={c.id} className="tarjeta"><Tarjeta criatura={c} />{grupo === 'EQUIPO' && <p>Posición {c.posicion}</p>}<div className="acciones">{grupo === 'EQUIPO' && <><button className="boton" disabled={ocupado || c.posicion <= 1} onClick={() => ejecutar(() => api.actualizar(c.id,{ posicion:c.posicion-1 }))}>Subir</button><button className="boton" disabled={ocupado || c.posicion >= 6} onClick={() => ejecutar(() => api.actualizar(c.id,{ posicion:c.posicion+1 }))}>Bajar</button></>}<button className="boton" disabled={ocupado || !(ubicacion.zona.tieneCuracion && !ubicacion.encuentroActivoId)} onClick={() => ejecutar(() => api.actualizar(c.id,{ ubicacion: grupo === 'EQUIPO' ? 'DEPOSITO' : 'EQUIPO' }))}>{grupo === 'EQUIPO' ? 'Enviar al depósito' : 'Traer al equipo'}</button></div><label>Apodo<input value={apodos[c.id] ?? c.apodo ?? ''} maxLength="40" onChange={e => setApodos({...apodos,[c.id]:e.target.value})} /></label><button className="boton" disabled={ocupado || !nombreValido(apodos[c.id] || '')} onClick={() => ejecutar(() => api.actualizar(c.id,{ apodo:apodos[c.id].trim() }))}>Guardar apodo</button><label>Objeto de curación<select value={objetos[c.id] || ''} onChange={e => setObjetos({...objetos,[c.id]:e.target.value})}><option value="">Seleccionar</option>{curas.map(o => <option key={o.codigo} value={o.codigo}>{o.nombre} ({o.cantidad})</option>)}</select></label><button className="boton" disabled={ocupado || !objetos[c.id]} onClick={() => ejecutar(() => api.curar(c.id,objetos[c.id]))}>Curar</button>{confirmar === c.id ? <p>¿Liberar a {c.nombre}? <button className="boton" disabled={ocupado} onClick={() => ejecutar(() => api.liberar(c.id))}>Sí, liberar</button> <button className="boton" onClick={() => setConfirmar(null)}>Cancelar</button></p> : <button className="boton boton--sutil" onClick={() => setConfirmar(c.id)}>Liberar</button>}</div>)}</div></section>)}</main>
}
export function Inventario() {
 const { datos, error, recargar } = useDatos(() => Promise.all([api.inventario(), api.criaturas()])); const [seleccion, setSeleccion] = useState({}), [aviso, setAviso] = useState(''), [ocupado,setOcupado] = useState(false)
 async function usar(o) { setOcupado(true); try { const r = await api.curar(Number(seleccion[o.codigo]),o.codigo); setAviso(r.eventos.join(' ')); recargar() } catch(e) { setAviso(e.message) } finally { setOcupado(false) } }
 if (!datos) return <Estado error={error} recargar={recargar} />
 return <main className="juego"><p className="eyebrow">TUS RECURSOS</p><h1>Inventario</h1>{aviso && <p role="status" className="aviso">{aviso}</p>}{['SELLO','CURACION','CLAVE'].map(tipo => <section key={tipo}><h2>{tipo === 'SELLO' ? 'Sellos Rúnicos' : tipo === 'CURACION' ? 'Curación' : 'Objetos clave'}</h2><div className="cuadricula">{datos[0].objetos.filter(o => o.tipo === tipo).map(o => <article className="tarjeta" key={o.codigo}><h3>{o.nombre} · {o.cantidad}</h3><p>{o.descripcion}</p>{tipo === 'SELLO' && <p>Se usan después de vencer a una criatura salvaje.</p>}{tipo === 'CURACION' && <><label>Criatura<select value={seleccion[o.codigo] || ''} onChange={e => setSeleccion({...seleccion,[o.codigo]:e.target.value})}><option value="">Seleccionar</option>{datos[1].criaturas.filter(c => c.ubicacion === 'EQUIPO').map(c => <option key={c.id} value={c.id}>{c.nombre} ({c.hpActual}/{c.hpMax})</option>)}</select></label><button className="boton" disabled={ocupado || !seleccion[o.codigo]} onClick={() => usar(o)}>Usar</button></>}</article>)}</div></section>)}<Link to="/equipo">Ver equipo</Link> · <Link to="/tienda">Mercado de Runas</Link></main>
}
export function Tienda() {
 const { datos, error, recargar } = useDatos(() => Promise.all([api.ubicacion(), api.personaje(), api.objetos(), api.inventario()]))
 const [cant, setCant] = useState({})
 const [aviso, setAviso] = useState('')
 const [dialogo, setDialogo] = useState('¡Bienvenido, Custodio! Tengo Sellos Rúnicos recién forjados y Esencias de Lumyr para tu viaje.')
 const [ocupado, setOcupado] = useState(false)
 async function comprar(o) {
  if (ocupado) return
  setOcupado(true)
  setAviso('')
  const n = Number(cant[o.codigo] || 1)
  try {
   const r = await api.comprar({ objeto: o.codigo, cantidad: n })
   reproducirSonido('clic')
   setAviso(r.eventos.join(' '))
   setDialogo(`¡Trato hecho! Que ${n > 1 ? `esos ${n} ${o.nombre}` : o.nombre} te sirvan bien en el sendero.`)
   recargar()
  } catch (e) {
   setAviso(e.message)
   setDialogo(e.message)
  } finally {
   setOcupado(false)
  }
 }
 if (!datos) return <Estado error={error} recargar={recargar} />
 const [u, p, objetos, inv] = datos
 if (!u.acciones.comprar) return <main className="juego"><h1>Mercado de Runas</h1><p>No hay mercado en esta zona.</p><Link to="/zona">Volver a la zona</Link></main>
 return (
  <main className="juego">
   <section className="edificio-escena edificio-escena--mercado">
    <div className="edificio-escena__contenido">
     <div className="mercader">
      <img className="mercader__retrato" src="/imagenes/personajes/mercader.jpg" alt="Bram, el Mercader de Runas" onError={(e) => { e.currentTarget.hidden = true }} />
      <div>
       <p className="eyebrow">MERCADO DE RUNAS · BRAM EL MERCADER</p>
       <h1>Mercado de Runas</h1>
       <p className="edificio-dialogo" role="status">“{dialogo}”</p>
      </div>
     </div>
     <div className="edificio-acciones">
      <span className="logro__estado logro__estado--disponible">◆ {p.personaje.esquirlas} esquirlas</span>
      <Link className="boton" to="/inventario">Ver inventario</Link>
      <Link className="boton" to="/zona">Salir a la aldea</Link>
     </div>
    </div>
   </section>
   {aviso && <p role="status" className="aviso">{aviso}</p>}
   <div className="cuadricula">
    {objetos.objetos.map((o) => {
     const n = Number(cant[o.codigo] || 1)
     const adquirido = o.tipo === 'CLAVE' && inv.objetos.some((i) => i.codigo === o.codigo && i.cantidad > 0)
     return (
      <article className="tarjeta" key={o.codigo}>
       <h2>{o.nombre}</h2>
       <p>{o.descripcion}</p>
       <p>◆ {o.precio} por unidad</p>
       {adquirido ? 'Ya lo tienes' : (
        <>
         <label>Cantidad<input type="number" min="1" max="20" value={cant[o.codigo] ?? 1} onChange={(e) => setCant({ ...cant, [o.codigo]: e.target.value })} /></label>
         <p>Total: {n * o.precio}</p>
         <button className="boton boton--primario" disabled={ocupado || !Number.isInteger(n) || n < 1 || n > 20 || n * o.precio > p.personaje.esquirlas} onClick={() => comprar(o)}>Comprar</button>
        </>
       )}
      </article>
     )
    })}
   </div>
  </main>
 )
}

export function Santuario() {
 const { datos, error, recargar } = useDatos(() => Promise.all([api.ubicacion(), api.personaje(), api.criaturas()]))
 const [aviso, setAviso] = useState('')
 const [dialogo, setDialogo] = useState('Las runas de Lumyr restaurarán la vitalidad de tu vínculo y sanarán a tus criaturas sin costo.')
 const [ocupado, setOcupado] = useState(false)

 async function ejecutar(fn, tipoSonido, mensajeExito) {
  if (ocupado) return
  setOcupado(true)
  setAviso('')
  try {
   const r = await fn()
   reproducirSonido(tipoSonido)
   const texto = r.eventos?.join(' ') || mensajeExito
   setAviso(texto)
   setDialogo(texto)
   recargar()
  } catch (e) {
   setAviso(e.message)
   setDialogo(e.message)
  } finally {
   setOcupado(false)
  }
 }

 if (!datos) return <Estado error={error} recargar={recargar} />
 const [u, p, equipoData] = datos
 if (!u.zona.tieneCuracion) {
  return <main className="juego"><h1>Santuario Rúnico</h1><p>No hay santuario en esta zona.</p><Link to="/zona">Volver a la zona</Link></main>
 }
 const esPuntoReaparicion = p.personaje.puntoReaparicion.codigo === u.zona.codigo
 const equipoActivo = equipoData.criaturas.filter((c) => c.ubicacion === 'EQUIPO').sort((a, b) => a.posicion - b.posicion)

 return (
  <main className="juego">
   <section className="edificio-escena edificio-escena--santuario">
    <div className="edificio-escena__contenido">
     <div className="mercader">
      <img className="mercader__retrato" src="/imagenes/personajes/guardiana.jpg" alt="Guardiana del Santuario" onError={(e) => { e.currentTarget.hidden = true }} />
      <div>
       <p className="eyebrow">SANTUARIO DE LUMYR · GUARDIANA DEL SANTUARIO</p>
       <h1>Santuario Rúnico</h1>
       <p className="edificio-dialogo" role="status">“{dialogo}”</p>
      </div>
     </div>
     <BarraProgreso etiqueta="Vitalidad del Custodio" valor={p.personaje.vitalidad} maximo={p.personaje.vitalidadMax} />
     <div className="edificio-acciones">
      <button
       type="button"
       className="boton boton--primario"
       disabled={ocupado || !u.acciones.curar}
       onClick={() => ejecutar(curarEnSantuario, 'curacion', 'Tu equipo y vitalidad han sido restaurados.')}
      >
       Sanar equipo completo (Gratis)
      </button>
      <button
       type="button"
       className="boton"
       disabled={ocupado || !u.acciones.guardar || esPuntoReaparicion}
       onClick={() => ejecutar(fijarPuntoReaparicion, 'clic', 'Punto de reaparición fijado en esta zona.')}
      >
       {esPuntoReaparicion ? 'Punto de reaparición actual' : 'Fijar punto de reaparición'}
      </button>
      <Link className="boton" to="/equipo">Gestionar equipo y depósito</Link>
      <Link className="boton" to="/zona">Salir a la aldea</Link>
     </div>
    </div>
   </section>
   {aviso && <p role="status" className="aviso">{aviso}</p>}
   <section className="santuario__equipo">
    <h2>Estado de tu equipo activo</h2>
    <div className="cuadricula">
     {equipoActivo.map((c) => (
      <Tarjeta key={c.id} criatura={c} />
     ))}
    </div>
   </section>
  </main>
 )
}
const tipos=['PERSONAJE_CREADO','EXPLORACION','OBJETO_ENCONTRADO','ENCUENTRO','VICTORIA','DERROTA','CAPTURA','HUIDA','NIVEL_CRIATURA','NIVEL_CUSTODIO','RANGO','ZONA_DESBLOQUEADA','CURACION','GUARDADO','COMPRA','LIBERACION','LORE','LOGRO','MISION_ACEPTADA','MISION_COMPLETADA']
export function Historial(){const [tipo,setTipo]=useState(''),[pagina,setPagina]=useState(1);const q=new URLSearchParams({pagina,limite:10});if(tipo)q.set('tipo',tipo);const {datos,error,recargar}=useDatos(()=>api.historial(q),[tipo,pagina]);const total=Math.max(1,Math.ceil((datos?.total||0)/10));return <main className="juego"><h1>Historial</h1><label>Tipo<select value={tipo} onChange={e=>{setTipo(e.target.value);setPagina(1)}}><option value="">Todos</option>{tipos.map(t=><option key={t} value={t}>{etiqueta(t)}</option>)}</select></label>{error?<Estado error={error} recargar={recargar}/>:!datos?<p>Cargando…</p>:<><div className="tabla"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Descripción</th></tr></thead><tbody>{datos.registros.map(r=><tr key={r.id}><td>{new Date(r.creadoEn).toLocaleString('es-HN')}</td><td>{etiqueta(r.tipo)}</td><td>{r.descripcion}</td></tr>)}</tbody></table></div><div className="acciones"><button className="boton" disabled={pagina<=1} onClick={()=>setPagina(pagina-1)}>Anterior</button><span>Página {pagina} de {total}</span><button className="boton" disabled={pagina>=total} onClick={()=>setPagina(pagina+1)}>Siguiente</button></div></>}</main>}
export function Archivo(){const {datos,error,recargar}=useDatos(api.fragmentos);if(!datos)return <Estado error={error} recargar={recargar}/>;return <main className="juego"><h1>Archivo de Lumyr</h1><p>{datos.fragmentos.length} de {datos.total} fragmentos recuperados</p><div className="cuadricula">{datos.fragmentos.map(f=><article className="tarjeta" key={f.codigo}><h2>{f.titulo}</h2><p>{f.texto}</p><small>{new Date(f.desbloqueadoEn).toLocaleDateString('es-HN')}</small></article>)}{Array.from({length:Math.max(0,datos.total-datos.fragmentos.length)},(_,i)=><article className="tarjeta sellada" key={i}><h2>Fragmento sellado</h2></article>)}</div></main>}
export function Logros() {
 const { datos, error, recargar } = useDatos(api.logros)
 const [aviso, setAviso] = useState('')
 const [ocupado, setOcupado] = useState(false)
 async function reclamar(codigo) {
  if (ocupado) return
  setOcupado(true)
  setAviso('')
  try {
   const r = await api.reclamarLogro(codigo)
   reproducirSonido('victoria')
   setAviso(r.eventos?.join(' ') || 'Logro reclamado.')
   recargar()
  } catch (e) {
   setAviso(e.message)
  } finally {
   setOcupado(false)
  }
 }
 if (!datos) return <Estado error={error} recargar={recargar} />
 return (
  <main className="juego">
   <p className="eyebrow">HITO DE LA ORDEN</p>
   <h1>Misiones y logros</h1>
   <p>{datos.resumen.completados} de {datos.resumen.total} completados · {datos.resumen.reclamados} reclamados</p>
   {aviso && <p role="status" className="aviso">{aviso}</p>}
   <div className="cuadricula">
    {datos.logros.map((l) => (
     <article className="tarjeta" key={l.codigo}>
      <div className="logro__cabecera">
       <h2>{l.titulo}</h2>
       <span className={`logro__estado${l.reclamado ? ' logro__estado--reclamado' : l.reclamable ? ' logro__estado--disponible' : ''}`}>
        {l.reclamado ? 'Reclamado' : l.reclamable ? 'Listo para reclamar' : 'En progreso'}
       </span>
      </div>
      <p>{l.descripcion}</p>
      <BarraProgreso etiqueta="Progreso" valor={l.progreso} maximo={l.meta} compacta />
      <p className="logro__recompensa">Recompensa: ◆ {l.recompensaEsquirlas} esquirlas</p>
      {l.reclamable && (
       <button type="button" className="boton boton--primario" disabled={ocupado} onClick={() => reclamar(l.codigo)}>
        Reclamar
       </button>
      )}
     </article>
    ))}
   </div>
  </main>
 )
}
export function Gremio() {
 const { datos, error, recargar } = useDatos(() => Promise.all([api.misiones(), api.personaje()]))
 const [aviso, setAviso] = useState('')
 const [dialogo, setDialogo] = useState('Bienvenido al Gremio de la Orden. Acepta encargos del tablón para ganar esquirlas y experiencia para ti y tu criatura.')
 const [ocupado, setOcupado] = useState(false)

 async function ejecutar(fn, tipoSonido, mensajeExito) {
  if (ocupado) return
  setOcupado(true)
  setAviso('')
  try {
   const r = await fn()
   reproducirSonido(tipoSonido)
   const texto = r.eventos?.join(' ') || mensajeExito
   setAviso(texto)
   setDialogo(texto)
   recargar()
  } catch (e) {
   setAviso(e.message)
   setDialogo(e.message)
  } finally {
   setOcupado(false)
  }
 }

 if (!datos) return <Estado error={error} recargar={recargar} />
 const [misionesData, p] = datos
 const etiquetasEstado = {
  DISPONIBLE: 'Disponible',
  EN_CURSO: 'En curso',
  LISTA: 'Lista para cobrar',
  COMPLETADA: 'Completada',
 }

 return (
  <main className="juego">
   <section className="edificio-escena edificio-escena--gremio">
    <div className="edificio-escena__contenido">
     <div className="mercader">
      <img className="mercader__retrato" src="/imagenes/personajes/maestre.jpg" alt="Maestre del Gremio" onError={(e) => { e.currentTarget.hidden = true }} />
      <div>
       <p className="eyebrow">GREMIO DE LA ORDEN · MAESTRE DEL TABLÓN</p>
       <h1>Gremio de la Orden</h1>
       <p className="edificio-dialogo" role="status">“{dialogo}”</p>
      </div>
     </div>
     <div className="edificio-acciones">
      <span className="logro__estado logro__estado--disponible">Nivel {p.personaje.nivel} · ◆ {p.personaje.esquirlas} esquirlas</span>
      <span className="logro__estado">{misionesData.resumen.activas} activas · {misionesData.resumen.completadas} completadas</span>
      <Link className="boton" to="/logros">Ver logros</Link>
      <Link className="boton" to="/zona">Salir a la aldea</Link>
     </div>
    </div>
   </section>
   {aviso && <p role="status" className="aviso">{aviso}</p>}
   <div className="cuadricula">
    {misionesData.misiones.map((m) => (
     <article className="tarjeta" key={m.codigo}>
      <div className="logro__cabecera">
       <h2>{m.titulo}</h2>
       <span className={`logro__estado${m.estado === 'COMPLETADA' ? ' logro__estado--reclamado' : m.completable ? ' logro__estado--disponible' : ''}`}>
        {etiquetasEstado[m.estado] || m.estado}
       </span>
      </div>
      <p>{m.descripcion}</p>
      {m.estado !== 'DISPONIBLE' && (
       <BarraProgreso etiqueta="Progreso" valor={m.progreso} maximo={m.meta} compacta />
      )}
      <p className="logro__recompensa">
       Recompensa: ◆ {m.recompensaEsquirlas} esquirlas · +{m.recompensaExpCustodio} XP Custodio · +{m.recompensaExpCriatura} XP Criatura
      </p>
      {m.aceptable && (
       <button
        type="button"
        className="boton boton--primario"
        disabled={ocupado}
        onClick={() => ejecutar(() => api.aceptarMision(m.codigo), 'clic', 'Misión aceptada.')}
       >
        Aceptar misión
       </button>
      )}
      {m.completable && (
       <button
        type="button"
        className="boton boton--primario"
        disabled={ocupado}
        onClick={() => ejecutar(() => api.completarMision(m.codigo), 'victoria', 'Recompensa cobrada.')}
       >
        Cobrar recompensa
       </button>
      )}
     </article>
    ))}
   </div>
  </main>
 )
}
export function Mapa(){const {datos,error,recargar}=useDatos(()=>Promise.all([api.zonas(),api.personaje(),api.clima()]));if(!datos)return <Estado error={error} recargar={recargar}/>;const [zonas,p,clima]=datos;return <main className="juego"><h1>Mapa de Vaelthyra</h1><section className="tarjeta"><h2>Clima del Velo</h2>{clima.fuente==='neutro'?<p>El clima real no está disponible.</p>:<p>{clima.temperatura} °C · Lluvia {clima.precipitacion} mm · Viento {clima.viento} km/h</p>}<p>{clima.descripcion}</p></section><div className="cuadricula">{zonas.zonas.map(z=><article className="tarjeta" key={z.codigo}><h2>{z.nombre}</h2><p>{z.codigo===p.personaje.zonaActual.codigo?'Estás aquí':z.desbloqueada?'Desbloqueada':'Bloqueada'}</p></article>)}</div><p>Para viajar, usa los caminos de tu zona actual.</p></main>}
export function Ajustes() {
 const [sonido, setSonido] = useState(() => sonidoActivo())
 const [oraculo, setOraculo] = useState(() => oraculoActivo())
 return (
  <main className="juego estrecho">
   <p className="eyebrow">PREFERENCIAS DEL CUSTODIO</p>
   <h1>Ajustes</h1>
   <section className="tarjeta ajustes__lista">
    <div className="ajustes__fila">
     <div>
      <h2>Efectos de sonido</h2>
      <p>Sonidos sintetizados al caminar, combatir, curar o cobrar recompensas.</p>
     </div>
     <button
      type="button"
      className={`boton${sonido ? ' boton--primario' : ''}`}
      aria-pressed={sonido}
      onClick={() => setSonido(alternarSonido())}
     >
      {sonido ? 'Activado' : 'Desactivado'}
     </button>
    </div>
    <div className="ajustes__fila">
     <div>
      <h2>Consejero táctico (Oráculo de Lumyr)</h2>
      <p>Sistema experto en combate que sugiere acciones óptimas y muestra las reglas evaluadas.</p>
     </div>
     <button
      type="button"
      className={`boton${oraculo ? ' boton--primario' : ''}`}
      aria-pressed={oraculo}
      onClick={() => setOraculo(alternarOraculo())}
     >
      {oraculo ? 'Activado' : 'Desactivado'}
     </button>
    </div>
   </section>
   <Link className="boton" to="/zona">Volver a la zona</Link>
  </main>
 )
}
export function NoEncontrada(){return <main className="juego"><section className="tarjeta"><h1>Este camino no existe en Vaelthyra</h1><Link to={obtenerToken()?'/zona':'/'}>Volver</Link></section></main>}

