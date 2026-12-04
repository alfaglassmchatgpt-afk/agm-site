import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
import {mirrorDefaults,mirrorErrors} from '../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/mirror-rules.js';
import {connectFacadeQuote,facadeEntry} from '../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/quote.js';
import {FacadeProject} from '../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/project.js';
import {ProjectConfirmation} from '../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/confirmation.js';
import {glasses} from '../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/data.js?v=20261127-grip';
import {renderProject} from '../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/client-report.js';
const require=createRequire(import.meta.url),qs=require('../src/themes/alfa-glass-home-2026/agm-configurator/quote-store.js');
const cat=JSON.parse(fs.readFileSync('src/themes/alfa-glass-home-2026/agm-aluminium-configurator/glass-catalog.json')).items;
glasses.none=["Без наполнения","none"];for(const m of cat)glasses[m.id]=[m.title,m.color];
const mem=new Map;globalThis.localStorage={get length(){return mem.size},key:i=>[...mem.keys()][i],getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};globalThis.location={search:''};
const base={profile:'01',w:350,h:600,color:'00',glass:'none',hinge:'none',hinges:[],customHinge:'',side:'left',origin:'top',reed:'vertical',handle:false,mask:false,view:'3d'};
const store=qs.create(localStorage,()=>{}),quote={store};
function editor(defaults){const p=new FacadeProject(defaults),c=new ProjectConfirmation(),q=connectFacadeQuote(p,c,quote);return {p,c,q,add(){c.confirm(p.items,true);q.save(true)}};}
const facade=editor(base);facade.p.current().config.w=420;facade.add();
const mirror=editor(mirrorDefaults(base,cat));mirror.add();assert.equal(store.all().length,2);assert.notEqual(facadeEntry(facade.p.current(),true).id,facadeEntry(mirror.p.current(),true).id);
mirror.p.current().config.wallMountKit=false;mirror.add();assert.equal(store.all().find(x=>!x.data.config.productKind).data.config.w,420);
const restored=editor(mirrorDefaults(base,cat));assert.equal(restored.p.items.length,1);assert.equal(restored.p.current().config.wallMountKit,false);
const entry=facadeEntry(restored.p.current(),true);assert.match(entry.editUrl,/konfigurator-zerkal/);assert.match(entry.summary,/Без комплекта/);assert(!entry.summary.includes('Присадки под петли'));
const report=renderProject([entry],cat,qs.groupFacades);assert.equal((report.match(/data-mirror-hanger/g)||[]).length,2);assert.match(report,/Полированная кромка/);assert(!report.includes('250'));
assert(mirrorErrors({...restored.p.current().config,profile:'07'},cat).length);assert(mirrorErrors({...restored.p.current().config,glass:'none'},cat).length);
console.log('PASS isolated drafts and quote IDs, mirror restore, facade preservation, kit summary, report holes, no prices, mirror restrictions');

const counted={...entry,data:{...entry.data,config:{...entry.data.config,quantity:3}}};counted.summary=facadeEntry(counted.data,true).summary;
const second={...counted,id:'second',data:{...counted.data,config:{...counted.data.config,quantity:2}}};second.summary=facadeEntry(second.data,true).summary;
const grouped=qs.groupFacades([counted,second]);assert.equal(grouped.length,1);assert.equal(grouped[0].quantity,5);assert.match(grouped[0].summary,/количество: 5/);assert.match(renderProject([counted,second],cat,qs.groupFacades),/количество: 5/);
for(const quantity of [0,-1,1.5,1000])assert.throws(()=>facadeEntry({...entry.data,config:{...entry.data.config,quantity}},true));
fs.writeFileSync('.local/public-quantity-test.json',JSON.stringify({name:'Test',phone:'',email:'',comment:'',managerItems:[counted,second].map(e=>({type:e.type,title:e.title,summary:e.summary,config:e.data.config})),items:grouped.map(({type,title,summary})=>({type,title,summary}))}));
console.log('PASS quantities 3+2=5 in grouped quote and downloaded client document; invalid quantities rejected');
