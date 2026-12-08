import { useEffect, useMemo, useRef, useState } from 'react'
import Phaser from 'phaser'
import Minimapa from './Minimapa.jsx'
import LetreroLore from './LetreroLore.jsx'
import { encuadreMinimapa } from '../juego/minimapa.js'
import { inclinacionHierba, roceDeBestia } from '../juego/hierba.js'
import { avanzarRuta, buscarCamino, pasoLibre } from '../juego/movimiento.js'
import { buscarPunto, puntoDeEntrada } from '../juego/puntosMapa.js'
import { reproducirSonido } from '../juego/sonido.js'
import './AldeaGrafica.css'

const SIN_OBSTACULOS = []

export default function AldeaGrafica({ mapa, acciones, encuentroActivo, ocupado, alCurar, alGuardar, alSantuario, alGremio, alMercado, alViajar, alListo, personaje, aviso, eventos, clima, zona, zonaOrigen, destinos = [], alExplorar, pausado }) {
  const contenedor = useRef(null)
  const botonViajar = useRef(null)
  const vistaMinimapa = useRef(null)
  const cursorMinimapa = useRef(null)
  const pausa = useRef(pausado)
  const tecladoRef = useRef(null)
  const alListoRef = useRef(alListo)
  const posicionActualRef = useRef({ x: 420, y: 360 })
  const [cerca, setCerca] = useState(null)
  const [error, setError] = useState('')
  const [animandoExploracion, setAnimandoExploracion] = useState(false)
  const [letreroAbierto, setLetreroAbierto] = useState(false)
  const [mapaAmpliado, setMapaAmpliado] = useState(false)
  const exploracionVisual = useRef(false)
  const { puntos } = mapa
  const obstaculos = mapa.obstaculos ?? SIN_OBSTACULOS
  const inicioEntrada = useMemo(() => puntoDeEntrada(mapa, zonaOrigen, obstaculos), [mapa, zonaOrigen, obstaculos])
  const puntoLetrero = useMemo(() => {
    const [ix, iy] = mapa.inicio ?? [420, 360]
    const inicio = { x: ix, y: iy }
    const candidato = [[58, -14], [-58, -14], [0, 52], [0, -52], [0, 0]]
      .map(([ox, oy]) => ({ x: ix + ox, y: iy + oy }))
      .find((p) => pasoLibre(inicio, p, obstaculos)) ?? inicio
    return { id: 'letrero', nombre: `Letrero de ${zona.nombre}`, x: candidato.x, y: candidato.y, radio: 68 }
  }, [mapa, obstaculos, zona.nombre])
  const puntosEscena = useMemo(() => [...puntos, puntoLetrero], [puntos, puntoLetrero])
  const puntoActual = puntosEscena.find(punto => punto.id === cerca?.id)
  const destinoActual = destinos.find(destino => destino.codigo === puntoActual?.destino)
  const pausaEfectiva = pausado || letreroAbierto || mapaAmpliado
  const puedeViajar = Boolean(destinoActual?.accesible) && !encuentroActivo && !ocupado && !pausaEfectiva
  const destinosVisuales = useRef(destinos)
  const [exploradas, setExploradas] = useState([])
  const exploradasVisuales = useRef(exploradas)
  const mataActual = cerca?.mata
  const explorada = exploradas.includes(mataActual)

  function explorarMata() {
    if (mataActual == null || explorada || !acciones.explorar || ocupado || animandoExploracion) return
    setAnimandoExploracion(true)
    alExplorar(() => {
      const nuevas = [...exploradas, mataActual]
      setExploradas(nuevas)
      exploradasVisuales.current = nuevas
    })
  }

  useEffect(() => { alListoRef.current = alListo }, [alListo])
  useEffect(() => {
    pausa.current = pausaEfectiva
    if (tecladoRef.current) {
      tecladoRef.current.enabled = !pausaEfectiva
      if (pausaEfectiva) tecladoRef.current.resetKeys()
    }
  }, [pausaEfectiva])
  useEffect(() => {
    if (!puedeViajar) return

    function viajarConEnter(evento) {
      if (evento.key !== 'Enter' || evento.repeat || evento.defaultPrevented || evento.isComposing
        || evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return

      const foco = document.activeElement
      if (foco?.isContentEditable || foco?.closest('button, a[href], input, textarea, select, summary, [role="button"]')) return

      evento.preventDefault()
      botonViajar.current?.click()
    }

    window.addEventListener('keydown', viajarConEnter)
    return () => window.removeEventListener('keydown', viajarConEnter)
  }, [puedeViajar])
  useEffect(() => { destinosVisuales.current = destinos }, [destinos])
  useEffect(() => {
    exploracionVisual.current = animandoExploracion
    if (!animandoExploracion) return
    const temporizador = setTimeout(() => setAnimandoExploracion(false), 1100)
    return () => clearTimeout(temporizador)
  }, [animandoExploracion])

  useEffect(() => {
    let anterior = null
    let personajeVisual, caminata, hierba = [], teclas, cursores, ruta = []
    function actualizarMinimapa() {
      const vista = vistaMinimapa.current
      const cursor = cursorMinimapa.current
      const { x, y } = personajeVisual
      posicionActualRef.current = { x, y }
      if (!vista || !cursor) return
      const encuadre = encuadreMinimapa(x, y)
      vista.style.transform = `translate(${-encuadre.x / 9.6}%, ${-encuadre.y / 6.4}%)`
      cursor.style.left = `${x / 9.6}%`
      cursor.style.top = `${y / 6.4}%`
    }
    let proximoRoce = 0
    let roce = null
    class Aldea extends Phaser.Scene {
      preload() {
        this.load.image('aldea', `/imagenes/escenarios/${mapa.imagen}`)
        if (mapa.matas) this.load.image('hierba', '/imagenes/escenarios/hierba-bordes-sendero.png')
        this.load.spritesheet('custodio-caminar', '/imagenes/personajes/custodio-caminar.png', { frameWidth: 543, frameHeight: 724 })
      }
      create() {
        this.add.image(480, 320, 'aldea').setDisplaySize(960, 640)
        if (mapa.matas) {
          for (const [id, [x, y, ancho, espejo]] of mapa.matas.entries()) {
            const imagen = this.add.image(x, y, 'hierba')
              .setDisplaySize(ancho, ancho * 0.58)
              .setOrigin(0.5, 0.72)
              .setFlipX(espejo)
              .setAlpha(0.87)
              .setTint(mapa.tinte ?? 0xffffff)
              .setDepth(y)
            hierba.push({ id, x, y, imagen, angulo: 0 })
          }
        }
        for (const punto of puntosEscena) {
          if (punto.id === 'letrero') {
            this.add.rectangle(punto.x, punto.y + 4, 5, 16, 0x5c3b1e).setDepth(punto.y)
            this.add.rectangle(punto.x, punto.y - 7, 26, 17, 0xd8bd85).setStrokeStyle(2, 0x5c3b1e).setDepth(punto.y + 1)
            this.add.text(punto.x, punto.y - 22, 'Letrero', {
              fontFamily: 'Georgia, serif', fontSize: '13px', color: '#fff3c4',
              stroke: '#16202c', strokeThickness: 3,
            }).setOrigin(0.5, 1).setDepth(punto.y + 2)
            continue
          }
          const destino = destinosVisuales.current.find(d => d.codigo === punto.destino)
          if (punto.destino && !destino) continue
          this.add.circle(punto.x, punto.y, 13, 0x12304c, 0.7).setStrokeStyle(2, 0xe2f6ff, 0.9)
          if (destino) {
            this.add.text(punto.x, punto.y - 20, destino.nombre, {
              fontFamily: 'Georgia, serif', fontSize: '16px', color: '#ffffff',
              stroke: '#152418', strokeThickness: 4,
            }).setOrigin(punto.id === 'oeste' ? 0 : punto.id === 'este' ? 1 : 0.5, 1)
          }
        }
        const sombra = this.add.ellipse(0, 12, 27, 10, 0x08162c, 0.38)
        this.anims.create({ key: 'caminar', frames: this.anims.generateFrameNumbers('custodio-caminar', { start: 0, end: 3 }), frameRate: 8, repeat: -1 })
        caminata = this.add.sprite(0, -14, 'custodio-caminar', 1).setDisplaySize(46, 58)
        const [xInicial, yInicial] = inicioEntrada
        personajeVisual = this.add.container(xInicial, yInicial, [sombra, caminata])
        actualizarMinimapa()
        cursores = this.input.keyboard.addKeys({ up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT' }, false)
        teclas = this.input.keyboard.addKeys('W,A,S,D', false)
        this.input.keyboard.clearCaptures()
        this.input.keyboard.enabled = !pausa.current
        tecladoRef.current = this.input.keyboard
        const ajustarCamara = (tamano) => {
          const camara = this.cameras.main
          camara.setZoom(Math.max(tamano.width / 960, tamano.height / 640))
          camara.setBounds(0, 0, 960, 640)
          camara.startFollow(personajeVisual, true, 0.1, 0.1)
        }
        ajustarCamara(this.scale.gameSize)
        this.scale.on('resize', ajustarCamara)
        this.input.on('pointerdown', pointer => {
          const punto = this.cameras.main.getWorldPoint(pointer.x, pointer.y)
          ruta = buscarCamino(personajeVisual, punto, obstaculos)
        })
        alListoRef.current?.()
      }
      update(tiempo, delta) {
        if (pausa.current) { ruta = []; if (caminata.anims.isPlaying) caminata.anims.stop(); caminata.setFrame(1); return }
        const activo = document.activeElement
        const escribiendo = activo && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activo.tagName)
        let dx = Number(!escribiendo && (cursores.right.isDown || teclas.D.isDown)) - Number(!escribiendo && (cursores.left.isDown || teclas.A.isDown))
        let dy = Number(!escribiendo && (cursores.down.isDown || teclas.S.isDown)) - Number(!escribiendo && (cursores.up.isDown || teclas.W.isDown))
        if (dx || dy) ruta = []
        const paso = 170 * Math.min(delta, 100) / 1000
        const xAnterior = personajeVisual.x, yAnterior = personajeVisual.y
        if (dx || dy) {
          const distancia = Math.hypot(dx, dy)
          const x = personajeVisual.x + dx / distancia * paso, y = personajeVisual.y + dy / distancia * paso
          if (pasoLibre(personajeVisual, { x, y: personajeVisual.y }, obstaculos)) personajeVisual.x = x
          if (pasoLibre(personajeVisual, { x: personajeVisual.x, y }, obstaculos)) personajeVisual.y = y
        } else {
          const siguiente = avanzarRuta(personajeVisual, ruta, paso, obstaculos)
          personajeVisual.x = siguiente.x; personajeVisual.y = siguiente.y; ruta = siguiente.ruta
        }
        const desplazadoX = personajeVisual.x - xAnterior
        const desplazadoY = personajeVisual.y - yAnterior
        const velocidad = Math.hypot(desplazadoX, desplazadoY) / Math.max(delta, 1)
        if (hierba.length && !proximoRoce) proximoRoce = tiempo + 2200
        if (hierba.length && tiempo >= proximoRoce) {
          const pendientes = hierba.filter(mata => !exploradasVisuales.current.includes(mata.id))
          const foco = Phaser.Utils.Array.GetRandom(pendientes)
          roce = foco ? { foco, inicio: tiempo, lado: Math.random() < 0.5 ? -1 : 1 } : null
          proximoRoce = tiempo + Phaser.Math.Between(4500, 8500)
        }
        for (const mata of hierba) {
          mata.angulo = inclinacionHierba(mata.angulo, mata, personajeVisual, velocidad, delta, exploracionVisual.current)
          const pulso = roce ? roce.lado * roceDeBestia(mata, roce.foco, tiempo - roce.inicio) : 0
          mata.imagen.angle = mata.angulo + pulso
        }
        personajeVisual.setDepth(personajeVisual.y)
        if (Math.hypot(desplazadoX, desplazadoY) > 0.01) {
          actualizarMinimapa()
          if (Math.abs(desplazadoX) > 0.01) caminata.setFlipX(desplazadoX < 0)
          caminata.play('caminar', true)
        } else {
          if (caminata.anims.isPlaying) caminata.anims.stop()
          caminata.setFrame(1)
        }
        const punto = buscarPunto(personajeVisual, puntosEscena, hierba)
        const identidad = punto?.mata ?? punto?.id ?? null
        if (identidad !== anterior) { anterior = identidad; setCerca(punto) }
      }
    }
    let juego
    try {
      juego = new Phaser.Game({ type: Phaser.AUTO, parent: contenedor.current, width: contenedor.current.clientWidth, height: contenedor.current.clientHeight, backgroundColor: '#102039', scene: Aldea, scale: { mode: Phaser.Scale.RESIZE }, input: { keyboard: { capture: [] } }, render: { antialias: true } })
    } catch {
      setError('No se pudo iniciar el mapa. Recarga la página para volver a intentarlo.')
      alListoRef.current?.()
    }
    return () => {
      tecladoRef.current = null
      juego?.destroy(true)
    }
  }, [mapa, puntosEscena, obstaculos, inicioEntrada])

  return <main className="aldea-grafica" aria-label={zona.nombre}>
    <Minimapa
      zona={zona}
      mapa={mapa}
      puntos={puntosEscena}
      destinos={destinos}
      vista={vistaMinimapa}
      cursor={cursorMinimapa}
      obtenerPosicion={() => posicionActualRef.current}
      alCambiarAmpliado={setMapaAmpliado}
    />
    <div className="aldea__mapa" ref={contenedor} aria-label={`Mapa de ${zona.nombre}: haz clic o toca para caminar`} />
    <section className="aldea__estado" aria-label="Estado del Custodio"><span className="aldea__insignia" aria-hidden="true">●</span><div><strong>{personaje.nombre}</strong><p>{personaje.rango} · Nivel {personaje.nivel}</p><div className="aldea__vida"><span style={{ width: `${Math.max(0, Math.min(100, personaje.vitalidad / personaje.vitalidadMax * 100))}%` }} /></div><small>Vitalidad {personaje.vitalidad}/{personaje.vitalidadMax} · ◆ {personaje.esquirlas}</small></div></section>
    <h1 className="aldea__titulo-mapa">{zona.nombre}</h1>
    {clima?.elementoFavorecido && (
      <div className="aldea__clima" title={clima.descripcion}>
        <span>{clima.fuente === 'neutro' ? 'Clima neutro' : `${clima.temperatura} °C`}</span>
        <strong>Favorece: {clima.elementoFavorecido}</strong>
      </div>
    )}
    {error && <p className="aldea__aviso" role="alert">{error}</p>}
    {(aviso || eventos?.length > 0) && <div className="aldea__aviso" role={aviso ? 'alert' : 'status'}>{aviso || eventos.join(' ')}</div>}
    {encuentroActivo && <div className="aldea__encuentro"><a className="boton boton--primario" href="/encuentro">Volver al encuentro</a></div>}
    <section className="aldea__panel" aria-live="polite">{cerca?.id !== 'explorar' && <strong>{destinoActual?.nombre || puntoActual?.nombre || 'Explora la zona'}</strong>}
      {!cerca && <p>Toca el mapa o usa WASD para moverte.</p>}
      {cerca?.id === 'santuario' && <div className="acciones"><button className="boton boton--primario" type="button" onClick={alSantuario}>Entrar al santuario</button><button className="boton" type="button" disabled={!acciones.curar || ocupado} onClick={alCurar}>Sanar equipo</button><button className="boton" type="button" disabled={!acciones.guardar || ocupado} onClick={alGuardar}>Fijar reaparición</button></div>}
      {cerca?.id === 'mercado' && <button className="boton" type="button" disabled={!acciones.comprar || ocupado} onClick={alMercado}>Entrar al mercado</button>}
      {cerca?.id === 'gremio' && <button className="boton boton--primario" type="button" onClick={alGremio}>Entrar al gremio</button>}
      {cerca?.id === 'letrero' && <button className="boton boton--primario" type="button" onClick={() => { reproducirSonido('clic'); setLetreroAbierto(true) }}>Leer letrero</button>}
      {destinoActual && <div className="acciones">
        <button ref={botonViajar} className="boton boton--primario" type="button"
          disabled={!puedeViajar} aria-keyshortcuts={puedeViajar ? 'Enter' : undefined}
          onClick={() => alViajar(destinoActual.codigo)}>
          Viajar {puedeViajar && <kbd className="aldea__atajo" aria-hidden="true">Enter</kbd>}
        </button>
        {!destinoActual.accesible && destinoActual.motivo && <p>{destinoActual.motivo}</p>}
      </div>}
      {cerca?.id === 'explorar' && (explorada
        ? <p>Esta hierba ya ha sido explorada.</p>
        : <button className={`boton boton--primario aldea__explorar ${animandoExploracion ? 'aldea__explorar--activo' : ''}`} type="button" disabled={!acciones.explorar || ocupado || animandoExploracion} onClick={explorarMata}>{ocupado || animandoExploracion ? 'Explorando…' : 'Explorar la hierba'}</button>)}
    </section>
    <LetreroLore
      codigoZona={zona.codigo}
      nombreZona={zona.nombre}
      descripcionZona={zona.descripcion}
      abierto={letreroAbierto}
      alCerrar={() => setLetreroAbierto(false)}
    />
  </main>
}


