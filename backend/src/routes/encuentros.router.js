import { Router } from 'express'
import * as controlador from '../controllers/encuentros.controlador.js'
import { autenticar } from '../middlewares/auth.middleware.js'
import { validar } from '../middlewares/validacion.middleware.js'
import { parametrosId } from '../validations/comunes.validation.js'
import { accionTurno, accionObjeto, elegirCriatura } from '../validations/encuentros.validation.js'

const router = Router()
router.use(autenticar)
router.get('/activo', controlador.obtener)
router.post('/:id/elecciones', validar({ params: parametrosId, body: elegirCriatura }), controlador.elegir)
router.post('/:id/relevos', validar({ params: parametrosId, body: elegirCriatura }), controlador.relevar)
router.post('/:id/defensas', validar({ params: parametrosId, body: accionTurno }), controlador.defender)
router.post('/:id/cierres', validar({ params: parametrosId, body: accionTurno }), controlador.cerrar)
router.post('/:id/ataques', validar({ params: parametrosId, body: accionTurno }), controlador.atacar)
router.post('/:id/especiales', validar({ params: parametrosId, body: accionTurno }), controlador.especial)
router.post('/:id/capturas', validar({ params: parametrosId, body: accionObjeto }), controlador.capturar)
router.post('/:id/curaciones', validar({ params: parametrosId, body: accionObjeto }), controlador.curar)
router.post('/:id/huidas', validar({ params: parametrosId, body: accionTurno }), controlador.huir)
export default router
