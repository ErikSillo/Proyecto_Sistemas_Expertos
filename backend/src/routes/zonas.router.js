import { Router } from 'express'
import * as controlador from '../controllers/zonas.controlador.js'

import { autenticar } from '../middlewares/auth.middleware.js'

const router = Router()
router.use(autenticar)

router.get('/', controlador.listar)

export default router
