import assert from 'node:assert/strict';
import {estimate} from './bundle/agm-aluminium-configurator/estimate.mjs';
import {render,check,components} from './bundle/agm-aluminium-configurator/desktop-reports.mjs';
import {mirrorDefaults} from './mirror-mode.mjs';
const config=mirrorDefaults({w:600,h:800,color:'00',side:'left',reed:'vertical'},[{id:'zerkalo-serebro__standard',mirror:true}]);
const item={id:'facade-1',name:'Зеркало 1',config};
// Synthetic prices deliberately unrelated to private supplier or customer data.
const catalog={revision:'test',rules:{discount:0,materialFactor:3,hingeFactor:2,drilling:420,assembly:10,packagingCode:'pack',cuttingCode:'cut',filmCode:'film'},items:[{id:'rail',article:'MZ01',color:'00',length:3000,usd:10},{id:'facade-257',usd:1},{id:'facade-258',usd:1}],materialMap:{'zerkalo-serebro__standard':'mirror'},glass:{items:[{code:'mirror',kind:'material',name:'Зеркало 4 мм серебро',priceKopecks:10000,enabled:true},...['pack','cut','film','1067'].map(code=>({code,kind:'service',priceKopecks:100,enabled:true}))]}};
const settings={date:'2026-11-30',rate:1,fxExtra:0,kerf:4,trim:50};
let result=estimate([item],catalog,settings);assert(result.complete);
const row=id=>result.rows.find(r=>r.id.endsWith(':'+id));
assert.equal(row('wall-kit').sum,250);assert.equal(row('drilling').quantity,2);assert.equal(row('drilling').sum,840);assert(row('edge'));assert(row('film'));assert(row('cutting'));assert(!row('hinges'));assert.equal(row('corner').quantity,4);assert(row('seal').sum>0);
result=estimate([item],catalog,settings,{'facade-1:wall-kit':{price:275}});assert.equal(row('wall-kit').sum,275);
result=estimate([{...item,config:{...config,wallMountKit:false}}],catalog,settings);assert(!row('wall-kit'));assert.equal(row('drilling').quantity,2);
const data={items:[item]};check(data);assert.throws(()=>check({items:[{...item,config:{...config,profile:'03'}}]}));
for(const kind of ['client','production']){const html=render(data,kind);assert.equal((html.match(/data-mirror-hanger=/g)||[]).length,2);assert(html.includes('1/3 высоты'));}
assert.equal(components(config).find(r=>r.name==='Шуруп-костыль Г-образный').quantity,2);
console.log('PASS mirror consumables, default processing, two machining operations, optional kit and manual price, report symbols and profile restrictions');
