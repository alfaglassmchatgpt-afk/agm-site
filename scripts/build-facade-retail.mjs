import fs from 'node:fs';
import {profiles} from '../desktop/facade/bundle/agm-aluminium-configurator/data.js';
import {removableFilm} from '../desktop/facade/bundle/agm-aluminium-configurator/filling.mjs';
import {drillingTypes} from '../desktop/facade/bundle/agm-aluminium-configurator/drilling.mjs';
import {purchase} from '../desktop/facade/bundle/agm-aluminium-configurator/pricing.mjs';
// Private, derived retail rates only. Never include the generated plugin in Git.
const catalog=JSON.parse(fs.readFileSync(process.env.APPDATA+'/ALFAGLASS Facades/pricing/catalog.json'));
const r=catalog.rules,settings={date:'2026-01-01',rate:1,fxExtra:r.fxExtra};
const rate=(x,f=r.materialFactor)=>purchase(x.usd,settings,x.discount??r.discount)*f;
const component=id=>rate(catalog.items.find(x=>x.id===id));
const service=code=>catalog.glass.items.find(x=>x.enabled&&x.code===code).priceKopecks/100;
const d={profiles:{},stocks:{},glass:{},hinges:{},seals:{},drill:{},assembly:r.assembly,pack:service(r.packagingCode),cut:service(r.cuttingCode),film:service(r.filmCode),bond:r.bond,factor:r.materialFactor};
for(const p of profiles){
 const article=p.series==='MZ'?'MZ'+p.id:p.baseId||p.id;
 const corner=p.series==='MF-20'?44:p.series==='MF-30'?89:p.b<20?257:256;
 d.profiles[p.id]={article,corner:component('facade-'+corner),count:corner===44?1:4,dw:p.deltaW??p.delta,dh:p.deltaH??p.delta,offset:p.baseId?p.b-p.baseWidth:0,handle:!!p.baseId,grip:!!p.gripLength,bond:!!p.bond};
 for(const a of [article,...(p.baseId?[p.id]:p.id==='13'?['MZ13-01']:[])]){
  for(const x of catalog.items.filter(x=>x.article===a&&x.length&&x.enabled!==false)){
   const key=a+'|'+x.color;
   if(!d.stocks[key])d.stocks[key]=catalog.items.filter(y=>y.article===a&&y.color===x.color&&y.length&&y.enabled!==false).map(y=>({length:y.length,cost:rate(y,1),trim:y.trim??(y.length===2850?0:50),center:y.gripCenter??null}));
  }
 }
}
for(const [k,id] of Object.entries({'Прозрачный':258,'Серый':259,'Чёрный':260,special:261}))d.seals[k]=component('facade-'+id);
for(const x of catalog.items.filter(x=>/^hinge-\d+$/.test(x.id)&&Number.isFinite(x.usd)))d.hinges[x.id]=rate(x,r.hingeFactor/(x.pack||1));
for(const t of drillingTypes)d.drill[t.id]=t.special?r.specialDrilling:r.drilling;
for(const [id,code] of Object.entries(catalog.materialMap)){
 const m=catalog.glass.items.find(x=>x.code===code&&x.enabled&&x.kind==='material');
 if(m?.priceKopecks==null)continue;
 const film=removableFilm(m,catalog.glass);if(film.price==null)continue;
 d.glass[id]=[m.priceKopecks/100,film.price,/зеркало|мателак.*сильвер/i.test(m.name)];
}
const file='.local/kf-release/agm-facade-retail.php';
fs.writeFileSync(file,"<?php\ndefined('ABSPATH') || exit;\nreturn json_decode(base64_decode('"+Buffer.from(JSON.stringify(d)).toString('base64')+"'),true);\n");
console.log('Compiled',Object.keys(d.glass).length,'materials',Object.keys(d.stocks).length,'stock groups');
