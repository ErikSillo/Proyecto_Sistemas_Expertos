import { Router } from 'express'
import * as controlador from '../controllers/clima.controlador.js'

import { autenticar } from '../middlewares/auth.middleware.js'

const router = Router()
router.use(autenticar)

router.get('/', controlador.obtener)

export default router
