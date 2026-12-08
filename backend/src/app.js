import express from 'express'
import cors from 'cors'
import compression from 'compression'
import { entorno } from './config/entorno.js'
import { registro } from './middlewares/registro.middleware.js'
import saludRouter from './routes/salud.router.js'
import usuariosRouter from './routes/usuarios.router.js'
import sesionesRouter from './routes/sesiones.router.js'
import especiesRouter from './routes/especies.router.js'
import objetosRouter from './routes/objetos.router.js'
import zonasRouter from './routes/zonas.router.js'
import personajesRouter from './routes/personajes.router.js'
import exploracionesRouter from './routes/exploraciones.router.js'
import encuentrosRouter from './routes/encuentros.router.js'
import criaturasRouter from './routes/criaturas.router.js'
import curacionesRouter from './routes/curaciones.router.js'
import comprasRouter from './routes/compras.router.js'
import climaRouter from './routes/clima.router.js'
import docsRouter from './routes/docs.router.js'
import { rutaNoEncontrada, manejarErrores } from './middlewares/middleware.js'

const app = express()

app.use(registro)
app.use(cors({ origin: entorno.CORS_ORIGEN }))
app.use(compression())
app.use(express.json({ limit: '100kb' }))

app.use('/api/salud', saludRouter)
app.use('/api/v1/usuarios', usuariosRouter)
app.use('/api/v1/sesiones', sesionesRouter)
app.use('/api/v1/especies', especiesRouter)
app.use('/api/v1/objetos', objetosRouter)
app.use('/api/v1/zonas', zonasRouter)
app.use('/api/v1/personajes', personajesRouter)
app.use('/api/v1/exploraciones', exploracionesRouter)
app.use('/api/v1/encuentros', encuentrosRouter)
app.use('/api/v1/criaturas', criaturasRouter)
app.use('/api/v1/curaciones', curacionesRouter)
app.use('/api/v1/compras', comprasRouter)
app.use('/api/v1/clima', climaRouter)
app.use('/api/docs', docsRouter)

app.use(rutaNoEncontrada)
app.use(manejarErrores)

export default app
