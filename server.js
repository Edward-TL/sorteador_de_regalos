import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const publicFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/sorteo.js', ['sorteo.js', 'text/javascript; charset=utf-8']],
  ['/regalos.jpg', ['regalos.jpg', 'image/jpeg']],
].map(([route, [filename, contentType]]) => [
  route, { contentType, contents: readFileSync(new URL(`./public/${filename}`, import.meta.url)) },
]));

const port = Number(process.env.PORT ?? 3000);

createServer((request, response) => {
  const route = request.url.split('?')[0];
  const file = route === '/healthz'
    ? { contentType: 'text/plain; charset=utf-8', contents: 'OK' }
    : publicFiles.get(route);

  response.setHeader('X-Content-Type-Options', 'nosniff');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  if (!file) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(request.method === 'HEAD' ? undefined : 'No encontrado');
    return;
  }

  response.writeHead(200, { 'Content-Type': file.contentType });
  response.end(request.method === 'HEAD' ? undefined : file.contents);
}).listen(port, '0.0.0.0', () => {
  console.log(`Sorteador de regalos en el puerto ${port}`);
});
