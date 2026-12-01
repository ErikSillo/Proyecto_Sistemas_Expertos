import { Router } from 'express'
import { validar } from '../middlewares/validacion.middleware.js'
import * as controlador from '../controllers/especies.controlador.js'
import { parametrosCodigo } from '../validations/comunes.validation.js'
import { filtroEspecies } from '../validations/catalogo.validation.js'

const router = Router()

router.get('/', validar({ query: filtroEspecies }), controlador.listar)
router.get('/:codigo', validar({ params: parametrosCodigo }), controlador.obtener)

export default router
