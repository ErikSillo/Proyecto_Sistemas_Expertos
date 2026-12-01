import { Router } from 'express'
import { validar } from '../middlewares/validacion.middleware.js'
import * as controlador from '../controllers/exploraciones.controlador.js'
import { vacio } from '../validations/comunes.validation.js'
import { autenticar } from '../middlewares/auth.middleware.js'

const router = Router()
router.use(autenticar)

router.post('/', validar({ body: vacio }), controlador.crear)

export default router
