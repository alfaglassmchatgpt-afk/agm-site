import http from 'node:http';
import fs from 'node:fs';
const routes=new Map([['/',['./index.html','text/html;charset=utf-8']],['/logo-light.svg',['../../desktop/facade/bundle/agm-homepage/assets/logo-light.svg','image/svg+xml']],['/logo-dark.svg',['../../desktop/facade/bundle/agm-homepage/assets/logo-dark.svg','image/svg+xml']]]);
http.createServer((req,res)=>{const route=routes.get(new URL(req.url,'http://127.0.0.1').pathname);if(!route){res.writeHead(404).end();return;}res.setHeader('Content-Type',route[1]);res.setHeader('Cache-Control','no-store');res.end(fs.readFileSync(new URL(route[0],import.meta.url)));}).listen(8796,'127.0.0.1');
