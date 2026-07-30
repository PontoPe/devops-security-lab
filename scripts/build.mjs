import { cp, mkdir, rm } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = join(projectRoot, 'public')
const outputPath = join(projectRoot, 'dist')

if (!outputPath.startsWith(`${projectRoot}\\`) && !outputPath.startsWith(`${projectRoot}/`)) {
  throw new Error('Diretório de saída inválido.')
}

await rm(outputPath, { recursive: true, force: true })
await mkdir(outputPath, { recursive: true })
await cp(sourcePath, outputPath, { recursive: true })

console.log('Artefato estático criado em dist/.')

// TODO(Pedro): acrescentar minificação se o projeto passar a usar um bundler.
