import { Router } from 'express'
import { consultarSalud } from '../controllers/salud.controlador.js'

const router = Router()

router.get('/', consultarSalud)

export default router
