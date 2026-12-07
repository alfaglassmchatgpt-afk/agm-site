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

const single=estimate([item],catalog,settings),tripleItem={...item,config:{...config,quantity:3}},triple=estimate([tripleItem],catalog,settings);
const productionHtml=render({items:[tripleItem],pricing:{enabled:true,catalog,settings}},'production');
assert(productionHtml.includes('Профиль для заказа — всего'));
assert(productionHtml.includes('Сводная карта раскроя профиля'));
assert(!productionHtml.includes('Стоимость заказа'));
assert(!productionHtml.includes('Длины и количество хлыстов — в карте'));
assert(triple.complete);for(const r of single.rows){const t=triple.rows.find(x=>x.id===r.id);assert(Math.abs(t.quantity-r.quantity*3)<1e-8,r.id);assert(Math.abs(t.sum-r.sum*3)<.03,r.id);}
assert.equal(triple.plans[0].parts.length,single.plans[0].parts.length*3);
for(const quantity of [0,-1,1.5,1000])assert.throws(()=>estimate([{...item,config:{...config,quantity}}],catalog,settings));
assert(render({items:[tripleItem]},'production').includes('Количество: 3 шт.'));
assert(render({items:[tripleItem]},'client').includes('3 шт.'));
console.log('PASS quantity scales materials, services, cuts and documents; rejects invalid quantities');

// Dimension surcharges apply to raw material only, independently of orientation.
const {sizeMarkup}=await import('./bundle/agm-aluminium-configurator/estimate.mjs');
const {glassCut}=await import('./bundle/agm-aluminium-configurator/data.js');
for(const [width,height,expected] of [[1000,1000,0],[1200,1000,0],[1200,1001,20],[2400,1050,20],[2500,1001,20],[2501,800,20],[2501,1000,20],[2501,1001,40]]){
 assert.equal(sizeMarkup({width,height}).percent,expected);
 assert.equal(sizeMarkup({width:height,height:width}).percent,expected);
}
assert.equal(sizeMarkup({width:2600,height:1100},{sizeLongPercent:10,sizeWidePercent:30}).percent,40);
assert.equal(sizeMarkup({width:2600,height:1100},{sizeMarkup:false}).percent,0);
assert.equal(sizeMarkup({width:2600,height:1100},{sizeLong:false}).percent,20);
assert.equal(sizeMarkup({width:2600,height:1100},{sizeWide:false}).percent,20);
assert.throws(()=>sizeMarkup({width:2600,height:1100},{sizeLongPercent:-1}));
const cut=glassCut(config),large={...item,config:{...config,w:config.w-cut.width+1100,h:config.h-cut.height+2600,quantity:2}};
const coated=structuredClone(catalog);coated.glass.items[0].removableFilm=true;coated.glass.items.push({code:'removable',kind:'service',name:'Быстросъёмная плёнка',enabled:true,priceKopecks:700});
const off=estimate([large],coated,settings,{}, {[item.id]:{sizeMarkup:false}}),on=estimate([large],coated,settings);
for(const r of off.rows){const changed=on.rows.find(x=>x.id===r.id);if(r.id.endsWith(':glass')){assert.equal(changed.price,147);assert(Math.abs(changed.sum-r.sum-1100*2600/1e6*2*40)<.01);}else assert.equal(changed.sum,r.sum,r.id);}
assert(!on.rows.some(r=>r.id.endsWith(':size-review')));
console.log('PASS size boundaries, rotation, custom percentages, disabling, quantity, unchanged films and services');
