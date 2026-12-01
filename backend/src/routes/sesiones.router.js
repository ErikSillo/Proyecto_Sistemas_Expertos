import { Router } from 'express'
import { crear } from '../controllers/sesiones.controlador.js'
import { validar } from '../middlewares/validacion.middleware.js'
import { credenciales } from '../validations/usuarios.validation.js'

const router = Router()
router.post('/', validar({ body: credenciales }), crear)
export default router
