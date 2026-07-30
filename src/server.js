import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

const staticFiles = new Map([
  ['/', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/index.html', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/styles.css', { file: 'styles.css', type: 'text/css; charset=utf-8' }],
  ['/app.js', { file: 'app.js', type: 'text/javascript; charset=utf-8' }],
  ['/risk.js', { file: 'risk.js', type: 'text/javascript; charset=utf-8' }],
])

const securityHeaders = Object.freeze({
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
})

function parsePort(rawPort) {
  const port = Number(rawPort ?? 3000)

  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('A porta configurada deve ser um inteiro entre 1024 e 65535.')
  }

  return port
}

function parseHost(rawHost) {
  const host = rawHost ?? '127.0.0.1'
  const allowedHosts = new Set(['127.0.0.1', '0.0.0.0'])

  if (!allowedHosts.has(host)) {
    throw new Error('O host configurado não é permitido.')
  }

  return host
}

function send(response, statusCode, body, contentType) {
  response.writeHead(statusCode, {
    ...securityHeaders,
    'Cache-Control': 'no-store',
    'Content-Type': contentType,
  })
  response.end(body)
}

const server = createServer(async (request, response) => {
  try {
    if (!request.url || request.url.length > 2048) {
      send(response, 400, 'Requisição inválida.', 'text/plain; charset=utf-8')
      return
    }

    if (!['GET', 'HEAD'].includes(request.method ?? '')) {
      response.setHeader('Allow', 'GET, HEAD')
      send(response, 405, 'Método não permitido.', 'text/plain; charset=utf-8')
      return
    }

    const { pathname } = new URL(request.url, 'http://localhost')

    if (pathname === '/health') {
      const healthBody = JSON.stringify({ status: 'ok' })
      send(
        response,
        200,
        request.method === 'HEAD' ? '' : healthBody,
        'application/json; charset=utf-8',
      )
      return
    }

    const asset = staticFiles.get(pathname)

    if (!asset) {
      send(response, 404, 'Recurso não encontrado.', 'text/plain; charset=utf-8')
      return
    }

    const fileContent = await readFile(join(projectRoot, 'public', asset.file))
    send(response, 200, request.method === 'HEAD' ? '' : fileContent, asset.type)
  } catch (error) {
    console.error('[request_error]', {
      message: error instanceof Error ? error.message : 'Erro desconhecido',
    })
    send(response, 500, 'Erro interno do servidor.', 'text/plain; charset=utf-8')
  }
})

const port = parsePort(process.env.PORT)
const host = parseHost(process.env.HOST)

server.listen(port, host, () => {
  console.log(`Aplicação disponível em http://${host}:${port}`)
})

function shutdown(signal) {
  console.log(`Encerrando servidor após ${signal}.`)
  server.close(() => process.exit(0))
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
