import { Router } from 'express'
import { validar } from '../middlewares/validacion.middleware.js'
import * as controlador from '../controllers/objetos.controlador.js'
import { filtroObjetos } from '../validations/catalogo.validation.js'

const router = Router()

router.get('/', validar({ query: filtroObjetos }), controlador.listar)

export default router
