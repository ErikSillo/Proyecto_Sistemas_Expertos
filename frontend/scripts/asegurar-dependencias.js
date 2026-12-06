import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import process from 'node:process'

// El volumen de node_modules puede conservar una instalación de otra imagen.
// Este arranque usa solo módulos nativos para funcionar incluso en ese caso.
const raiz = fileURLToPath(new URL('..', import.meta.url))
const archivoHuella = path.join(raiz, 'node_modules', '.vaelthyra-dependencias.sha256')
const hash = createHash('sha256')
for (const nombre of ['package.json', 'package-lock.json']) {
    hash.update(nombre)
    hash.update(await readFile(path.join(raiz, nombre)))
}
hash.update(`${process.platform}:${process.arch}:${process.versions.modules}`)
const huella = hash.digest('hex')

if (!process.argv.includes('--registrar')) {
    let instalada = ''
    try {
        instalada = await readFile(archivoHuella, 'utf8')
    } catch (error) {
        if (error.code !== 'ENOENT') throw error
    }
    if (instalada === huella) process.exit(0)

    console.info('[inicio] Actualizando dependencias del frontend con npm ci...')
    const resultado = spawnSync('npm', ['ci'], { cwd: raiz, stdio: 'inherit' })
    if (resultado.error) throw resultado.error
    if (resultado.status !== 0) process.exit(resultado.status ?? 1)
}

// Se registra solo después de una instalación exitosa, o durante la construcción.
await writeFile(archivoHuella, huella)

