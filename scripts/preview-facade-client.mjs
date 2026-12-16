import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {estimate} from '../desktop/facade/bundle/agm-aluminium-configurator/estimate.mjs';

const root='src/themes/alfa-glass-home-2026/', page='agm-aluminium-configurator/';
const vendor='.local/manager-wp/wordpress/wp-content/themes/alfa-glass-home-2026/';
const catalog=JSON.parse(fs.readFileSync(path.join(process.env.APPDATA,'ALFAGLASS Facades/pricing/catalog.json')));
const port=8856,host='127.0.0.1:'+port;
let daily;
async function settings(){
 const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'});
 if(daily?.date===day)return daily;
 const response=await fetch('https://www.cbr.ru/scripts/XML_daily.asp?date_req='+day.split('-').reverse().join('/'),{signal:AbortSignal.timeout(7000)});
 const xml=await response.text();
 const usd=xml.split('<Valute ').find(s=>s.includes('<CharCode>USD</CharCode>'));
 const rate=Number(usd.match(/<Value>([\d,]+)/)[1].replace(',','.'))/Number(usd.match(/<Nominal>(\d+)/)[1]);
 if(!(rate>0))throw Error();
 return daily={rate,date:day,fxExtra:catalog.rules.fxExtra,kerf:4,trim:50};
}
function price(c,opts){
 if(![c.w,c.h].every(v=>Number.isInteger(v)&&v>=200&&v<=6000)||!Array.isArray(c.hinges)||c.hinges.length>100)throw Error();
 const drillingType=c.hinge==='none'?'none':c.drillingType==='custom'?'auto':c.drillingType;
 const choice={hinge:c.suppliedHinge||'none',hingeQuantity:c.suppliedHingeCount||0,drillingType};
 const item={id:'a',name:'Фасад',config:{...c,quantity:1,sealColor:c.sealColor||'Прозрачный'}};
 const price=catalog.rules.drilling*(['aero','salice','secret'].includes(drillingType)?2:1);
 const r=estimate([item],catalog,opts,{'a:drilling':{price}}, {a:choice});
 return r.complete&&r.total>0?Math.round(r.total):null;
}
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 try{
 if(req.headers.host!==host)throw Error();
 if(req.url==='/preview-price'&&req.method==='POST'&&req.headers.origin==='http://'+host){
 let raw='';req.setEncoding('utf8');for await(const chunk of req){raw+=chunk;if(raw.length>64000)throw Error()}
 const rows=JSON.parse(raw);if(!Array.isArray(rows)||rows.length>100)throw Error();
 const opts=await settings();
 res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(rows.map(c=>price(c,opts))));
 }
 if(req.method!=='GET')throw Error();
 let file=req.url.split('?')[0].slice(1);
 if(!file){res.writeHead(302,{Location:'/'+page+'index.html'});return res.end()}
 if(!/^agm-(aluminium-configurator|configurator|homepage|aluminium-catalog)\/[a-zA-Z0-9_./-]+$/.test(file)||file.includes('..'))throw Error();
 const ext=file.split('.').pop(),mime={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',webp:'image/webp',jpg:'image/jpeg',png:'image/png'}[ext];
 if(!mime)throw Error();
 const src=file===page+'client.js'?'docs/drafts/facade-client/client.js':fs.existsSync(root+file)?root+file:vendor+file;
 let data=fs.readFileSync(src);
 if(file===page+'app.js')data=String(data)
  .replace('connectFacadeQuote(project,confirmation,quote)','connectFacadeQuote(project,confirmation,quote,{explicitCart:!publicMirrorMode})')
  .replace('из «Моего расчёта»','из корзины')
  +"\nif(!publicMirrorMode){const {install}=await import('./client.js');install({project,validate,glasses,colors,profiles,assemblyLabel,quote,facadeEntry,activate,confirmation})}";
 res.setHeader('Content-Type',mime+'; charset=utf-8');res.end(data);
 }catch{res.writeHead(req.method==='POST'?422:404);res.end()}
}).listen(port,'127.0.0.1');
