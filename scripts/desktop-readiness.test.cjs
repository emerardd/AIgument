const assert = require('node:assert/strict')
const { once } = require('node:events')
const http = require('node:http')
const test = require('node:test')
const { isBackendHealthy, waitForServer } = require('../desktop/backend-readiness')

async function healthServer(t, respond) {
  const server = http.createServer((request, response) => {
    assert.equal(request.url, '/health')
    respond(response)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  return `http://127.0.0.1:${server.address().port}/health`
}

for (const [name, code, body, expected] of [
  ['404 with healthy JSON', 404, '{"status":"healthy"}', false],
  ['200 with plain text', 200, 'OK', false],
  ['200 with unhealthy JSON', 200, '{"status":"starting"}', false],
  ['200 with healthy JSON', 200, '{"status":"healthy"}', true],
]) {
  test(name, async (t) => {
    const url = await healthServer(t, (response) => {
      response.writeHead(code, { 'Content-Type': body === 'OK' ? 'text/plain' : 'application/json' })
      response.end(body)
    })
    assert.equal(await isBackendHealthy(url), expected)
  })
}

test('startup retries until the backend is healthy', async (t) => {
  let count = 0
  const url = await healthServer(t, (response) => {
    response.writeHead(++count === 1 ? 404 : 200, { 'Content-Type': 'application/json' })
    response.end('{"status":"healthy"}')
  })
  await waitForServer(url)
  assert.equal(count, 2)
})
