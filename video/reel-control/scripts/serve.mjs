import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
export const serve = (dir, port = 0) => new Promise(r => { const s = http.createServer((q, a) => {
  const f = path.join(dir, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => e ? (a.writeHead(404), a.end()) : (a.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }), a.end(b)));
}).listen(port, () => r(s)); });
