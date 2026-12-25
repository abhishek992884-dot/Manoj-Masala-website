import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {securityHeaders} from './security-headers.mjs';
const root=path.resolve(fileURLToPath(new URL('../dist/',import.meta.url)));
const port=Number(process.env.PORT||4173);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{
  for(const [name,value] of Object.entries(securityHeaders))res.setHeader(name,value);
  // Enable only behind a correctly configured HTTPS endpoint, never for HTTP localhost.
  if(process.env.ENFORCE_HTTPS==='1')res.setHeader('Strict-Transport-Security','max-age=31536000');
  res.setHeader('Cache-Control','no-store');
  const fail=(status,text)=>{res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8'});res.end(req.method==='HEAD'?'':text)};
  if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return fail(405,'Method not allowed')}
  const raw=(req.url||'/').split('?')[0];
  let route;try{route=decodeURIComponent(raw)}catch{return fail(400,'Bad request')}
  if(route.length>2048)return fail(414,'URI too long');
  // Strict allowlist: no catch-all SPA fallback, dotfiles, source files or directory listing.
  const isIndex=route==='/'||route==='/index.html';
  const isAsset=/^\/assets\/[A-Za-z0-9_-]+\.(js|css|woff2)$/.test(route);
  const isImage=/^\/images\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(route);
  if(!isIndex&&!isAsset&&!isImage)return fail(404,'Not found');
  const file=path.resolve(root,isIndex?'index.html':route.slice(1));
  if(!file.startsWith(root+path.sep)&&file!==path.join(root,'index.html'))return fail(404,'Not found');
  try{
    const meta=await stat(file);if(!meta.isFile())return fail(404,'Not found');
    const body=await readFile(file);
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
    res.setHeader('Content-Length',body.length);
    if(isAsset)res.setHeader('Cache-Control','public, max-age=31536000, immutable');
    res.writeHead(200);res.end(req.method==='HEAD'?undefined:body);
  }catch{return fail(404,'Not found')}
});
server.headersTimeout=15000;server.requestTimeout=15000;server.keepAliveTimeout=5000;server.maxHeadersCount=50;
server.listen(port,'0.0.0.0',()=>console.log(`Manoj & Masala production server listening on ${port}`));
