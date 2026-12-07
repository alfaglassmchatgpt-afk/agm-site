import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const source=path.join(root,'src/themes/alfa-glass-home-2026');
const bundle=path.join(root,'desktop/facade/bundle');
function contacts(html){const data=JSON.parse(fs.readFileSync(path.join(root,'.local/header-preview/contacts.json'),'utf8').replace(/^\uFEFF/,''));return html.replaceAll('__HEADER_PHONE_LABEL__',data.label).replaceAll('__HEADER_PHONE__',data.phone);}
function fullPage(){
 let html=fs.readFileSync(path.join(source,'agm-aluminium-configurator/index.html'),'utf8');
 const mock=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
 let header=mock.match(/<header class="heading">[\s\S]*?<\/header>/)[0];
 header=header.replace('<button class="theme"','<button id="theme" class="theme"').replace('<span>Тёмная тема</span>','<span>Тема</span>');
 header=header.replace(/<img[^>]+>/,'<img class="logo-light" src="/logo-light.svg" alt="ALFAGLASS"><img class="logo-dark" src="/logo-dark.svg" alt="ALFAGLASS">');
 html=html.replace(/<header>[\s\S]*?<\/header>/,header).replace(/<div class="intro">[\s\S]*?<\/a><\/div>/,'');
 html=html.replace('</head>','<link rel="stylesheet" href="/full-header.css"></head>');
 return contacts(html);
}
const routes=new Map([['/',['./index.html','text/html;charset=utf-8']],['/logo-light.svg',['../../desktop/facade/bundle/agm-homepage/assets/logo-light.svg','image/svg+xml']],['/logo-dark.svg',['../../desktop/facade/bundle/agm-homepage/assets/logo-dark.svg','image/svg+xml']]]);
http.createServer((req,res)=>{res.setHeader('Cache-Control','no-store');try{const url=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);if(req.method!=='GET'){res.writeHead(405).end('Макет: отправка отключена');return;}
 if(url==='/full'){res.writeHead(302,{Location:'/agm-aluminium-configurator/index.html'}).end();return;}
 if(url==='/agm-aluminium-configurator/index.html'){res.setHeader('Content-Type','text/html;charset=utf-8');res.end(fullPage());return;}
 if(url==='/full-header.css'){res.setHeader('Content-Type','text/css');res.end(fs.readFileSync(new URL('./full-header.css',import.meta.url)));return;}
 const route=routes.get(url);if(route){res.setHeader('Content-Type',route[1]);const data=fs.readFileSync(new URL(route[0],import.meta.url));res.end(url==='/'?contacts(data.toString('utf8')):data);return;}
 if(!/^\/agm-(aluminium-configurator|configurator|aluminium-catalog|homepage)\//.test(url)||url.includes('..')||/desktop|pricing|\/catalog\.json/.test(url)){res.writeHead(404).end();return;}
 let file=path.join(source,url.slice(1));if(!fs.existsSync(file)&&/\/(assets|vendor)\//.test(url))file=path.join(bundle,url.slice(1));
 if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 const types={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
 }catch{res.writeHead(404).end();}}).listen(Number(process.env.PORT)||8796,'127.0.0.1');
