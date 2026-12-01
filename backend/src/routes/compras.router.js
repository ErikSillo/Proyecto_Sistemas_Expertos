import { Router } from 'express'
import { validar } from '../middlewares/validacion.middleware.js'
import * as controlador from '../controllers/compras.controlador.js'
import { compra } from '../validations/compras.validation.js'
import { autenticar } from '../middlewares/auth.middleware.js'

const router = Router()
router.use(autenticar)

router.post('/', validar({ body: compra }), controlador.crear)

export default router
