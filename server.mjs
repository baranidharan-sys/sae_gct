import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const port = Number(process.env.PORT || 4173)

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
}

function sendFile(request, response, filePath) {
  fs.stat(filePath, (error, stats) => {
    if (error) {
      response.writeHead(404)
      response.end('Not found')
      return
    }

    const type = types[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
    response.setHeader('Accept-Ranges', 'bytes')
    response.setHeader('Content-Type', type)

    const range = request.headers.range
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range)
      if (match) {
        const start = match[1] ? Number(match[1]) : 0
        const end = match[2] ? Number(match[2]) : stats.size - 1
        if (start >= stats.size || end < start) {
          response.writeHead(416, { 'Content-Range': `bytes */${stats.size}` })
          response.end()
          return
        }
        const safeEnd = Math.min(end, stats.size - 1)
        response.writeHead(206, {
          'Content-Range': `bytes ${start}-${safeEnd}/${stats.size}`,
          'Content-Length': safeEnd - start + 1,
        })
        fs.createReadStream(filePath, { start, end: safeEnd }).pipe(response)
        return
      }
    }

    response.writeHead(200, { 'Content-Length': stats.size })
    fs.createReadStream(filePath).pipe(response)
  })
}

http.createServer((request, response) => {
  const urlPath = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname)
  let relativePath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
  let filePath = path.resolve(root, relativePath)

  if (!filePath.startsWith(root)) {
    response.writeHead(403)
    response.end('Forbidden')
    return
  }

  fs.stat(filePath, (error, stats) => {
    if (!error && stats.isDirectory()) {
      filePath = path.join(filePath, 'index.html')
    }
    if (error || (!stats?.isDirectory() && !fs.existsSync(filePath))) {
      filePath = path.join(root, 'index.html')
    }
    sendFile(request, response, filePath)
  })
}).listen(port, '0.0.0.0', () => {
  console.log(`GCT SAE running at http://127.0.0.1:${port}`)
})
