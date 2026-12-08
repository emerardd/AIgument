const http = require('node:http')
const { setTimeout: delay } = require('node:timers/promises')

function isBackendHealthy(url, timeoutMs = 2000) {
  return new Promise((resolve) => {
    const request = http.get(url, { signal: AbortSignal.timeout(timeoutMs) }, async (response) => {
      try {
        if (response.statusCode !== 200) return resolve(false)

        let body = ''
        response.setEncoding('utf8')
        for await (const chunk of response) {
          body += chunk
          if (body.length > 4096) return resolve(false)
        }
        resolve(JSON.parse(body)?.status === 'healthy')
      } catch {
        resolve(false)
      } finally {
        response.destroy()
      }
    })
    request.on('error', () => resolve(false))
  })
}

async function waitForServer(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs
  while (true) {
    const remaining = deadline - Date.now()
    if (remaining <= 0) throw new Error('Timed out waiting for the local AIgument service to start.')
    if (await isBackendHealthy(url, Math.min(2000, remaining))) return
    await delay(Math.min(500, Math.max(0, deadline - Date.now())))
  }
}

module.exports = { isBackendHealthy, waitForServer }
