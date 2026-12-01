import { Router } from 'express'
import { validar } from '../middlewares/validacion.middleware.js'
import * as controlador from '../controllers/personajes.controlador.js'
import { vacio } from '../validations/comunes.validation.js'
import { crearPersonaje, viajar, filtroInventario, filtroHistorial } from '../validations/personajes.validation.js'
import { autenticar } from '../middlewares/auth.middleware.js'

const router = Router()
router.use(autenticar)

router.post('/', validar({ body: crearPersonaje }), controlador.crear)
router.get('/actual', controlador.obtener)
router.get('/actual/ubicacion', controlador.ubicacion)
router.put('/actual/ubicacion', validar({ body: viajar }), controlador.viajar)
router.put('/actual/punto-reaparicion', validar({ body: vacio }), controlador.guardar)
router.get('/actual/inventario', validar({ query: filtroInventario }), controlador.inventario)
router.get('/actual/historial', validar({ query: filtroHistorial }), controlador.historial)
router.get('/actual/fragmentos', controlador.fragmentos)

export default router
