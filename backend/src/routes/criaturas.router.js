import { Router } from 'express'
import { validar } from '../middlewares/validacion.middleware.js'
import * as controlador from '../controllers/criaturas.controlador.js'
import { parametrosId } from '../validations/comunes.validation.js'
import { filtroCriaturas, actualizarCriatura, usarObjeto } from '../validations/criaturas.validation.js'
import { autenticar } from '../middlewares/auth.middleware.js'

const router = Router()
router.use(autenticar)

router.get('/', validar({ query: filtroCriaturas }), controlador.listar)
router.get('/:id', validar({ params: parametrosId }), controlador.obtener)
router.put('/:id', validar({ params: parametrosId, body: actualizarCriatura }), controlador.actualizar)
router.delete('/:id', validar({ params: parametrosId }), controlador.liberar)
router.post('/:id/curaciones', validar({ params: parametrosId, body: usarObjeto }), controlador.curar)

export default router
