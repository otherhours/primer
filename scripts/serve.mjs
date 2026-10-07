import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../',import.meta.url));
const port = Number(process.env.PORT || 4321);
const mime = {'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.md':'text/plain','.woff2':'font/woff2'};
http.createServer(async(req,res)=> {
  try {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file = path.resolve(root,'.'+(pathname === '/' ? '/catalog/index.html' : pathname));
    if (!file.startsWith(root) || pathname.split('/').some(v=>v.startsWith('.'))) {res.writeHead(403);res.end('Forbidden');return;}
    const data = await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)] || 'application/octet-stream','Cache-Control':'no-store'});res.end(data);
  } catch {res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`Inkline catalog: http://localhost:${port}`));
