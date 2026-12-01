import { execFileSync, spawn } from 'node:child_process'
import { setTimeout } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'

const nombre = `vaelthyra-prueba-${randomUUID()}`
const etiqueta = 'codex.vaelthyra.prueba'
let creado = false
const docker = (args) => execFileSync('docker', args, { encoding: 'utf8', windowsHide: true }).trim()

try {
    docker(['run', '--detach', '--name', nombre, '--label', `${etiqueta}=true`,
        '--env', 'POSTGRES_USER=pruebas', '--env', 'POSTGRES_PASSWORD=solo_pruebas_locales',
        '--env', 'POSTGRES_DB=vaelthyra_test', '--publish', '127.0.0.1::5432', 'postgres:16'])
    creado = true
    let listo = false
    for (let intento = 0; intento < 60; intento += 1) {
        try {
            docker(['exec', nombre, 'pg_isready', '-U', 'pruebas', '-d', 'vaelthyra_test'])
            listo = true
            break
        } catch { await setTimeout(500) }
    }
    if (!listo) throw new Error('PostgreSQL de pruebas no quedó listo')
    const puerto = docker(['port', nombre, '5432']).split(':').at(-1)
    console.log('Pruebas de integración sobre PostgreSQL 16 aislado y temporal.')
    const proceso = spawn(process.execPath, ['--test', 'test/integracion.test.js'], {
        cwd: fileURLToPath(new URL('..', import.meta.url)), windowsHide: true, stdio: 'inherit',
        env: {
            ...process.env, VAELTHYRA_INTEGRACION: '1',
            DATABASE_URL: `postgres://pruebas:solo_pruebas_locales@127.0.0.1:${puerto}/vaelthyra_test`,
            JWT_SECRET: 'secreto_de_integracion_exclusivo_de_32_caracteres', LOG_NIVEL: 'ERROR'
        }
    })
    process.exitCode = await new Promise((resolve, reject) => {
        proceso.once('error', reject)
        proceso.once('exit', (codigo) => resolve(codigo ?? 1))
    })
} catch (error) {
    console.error('No fue posible completar la integración:', error.message)
    process.exitCode = 1
} finally {
    // Solo se elimina el contenedor que este proceso creó y etiquetó.
    if (creado && docker(['inspect', '--format', `{{index .Config.Labels "${etiqueta}"}}`, nombre]) === 'true') {
        docker(['rm', '--force', '--volumes', nombre])
    }
}
