import {itemQuantity} from './quantity.mjs';
import {isMirrorConfig,mirrorChoices,wallKitRow} from './mirror-mode.mjs';
import {removableFilm} from './filling.mjs';
import {facadeSeal,edgeService,syncLinkedFillings} from './filling.mjs';
import {drillingService} from './drilling.mjs';
import {profiles,glassCut} from './data.js';
import {purchase,planCuts,priceRows,totalRows,money} from './pricing.mjs';
export function sizeMarkup(cut,choice={}){
 const percent=key=>{const n=choice[key]??20;if(!Number.isFinite(n)||n<0||n>1000)throw Error('Наценка за габарит: процент от 0 до 1000');return n;};
 const longPercent=percent('sizeLongPercent'),widePercent=percent('sizeWidePercent');
 const long=choice.sizeMarkup!==false&&choice.sizeLong!==false&&Math.max(cut.width,cut.height)>2500?longPercent:0;
 const wide=choice.sizeMarkup!==false&&choice.sizeWide!==false&&Math.min(cut.width,cut.height)>1000?widePercent:0;
 return {percent:long+wide,note:'Наценка за габарит: '+(long+wide)+'%'+(long||wide?' (большая сторона: '+long+'%, меньшая сторона: '+wide+'%)':'')+' — только исходная стоимость материала'};
}
export function estimate(items,catalog,settings,overrides={},choices={}){
 choices=syncLinkedFillings(items,structuredClone(choices));
 const rows=[],plans=[],warnings=[],groups=new Map(),rules=catalog.rules;
 let multiplier=1;
 const add=(id,name,quantity,unit,price,note='')=>rows.push({id,name,quantity:quantity*multiplier,unit,price,note});
 const find=id=>catalog.items.find(x=>x.id===id);
 const hasRate=Number.isFinite(settings.rate)&&settings.rate>0;
 if(!hasRate)warnings.push('Укажите курс ЦБ для стоимости профиля и комплектующих. Наполнение и работы рассчитаны в рублях.');
 const stockCost=x=>purchase(x.usd,hasRate?settings:{...settings,rate:1},x.discount??rules.discount);
 const converted=(x,factor=1)=>x&&hasRate?stockCost(x)*factor:null;
 const service=code=>catalog.glass.items.find(x=>x.code===code&&x.enabled)?.priceKopecks/100;
 const rate=code=>Number.isFinite(service(code))?service(code):null;
 function rail(article,color,parts,owner,whole=false,single=false){const key=article+'|'+color;const g=groups.get(key)||{article,color,parts:[],whole,single};g.parts.push(...Array.from({length:multiplier},()=>parts).flat().map(length=>({length,owner,gripAt:items.find(i=>i.id===owner)?.config.gripAt??length/2})));groups.set(key,g);}
 for(const item of items){const c=item.config,p=profiles.find(p=>p.id===c.profile),prefix=item.id,choice=isMirrorConfig(c)?mirrorChoices(choices[prefix]):choices[prefix]||{},base=p.baseId||p.id,article=p.series==='MZ'?'MZ'+base:base;
  multiplier=itemQuantity(c);
  if(p.baseId){rail(article,c.color,[c.w-(p.b-p.baseWidth),c.w-(p.b-p.baseWidth),c.h],prefix);rail(p.id,c.color,[c.h],prefix,true,!!p.gripLength);}
  else if(p.id==='13'&&c.handle){const span=Math.min(250,c.h-80),end=(c.h-span)/2;rail(article,c.color,[c.w,c.w,c.h,end,end],prefix);rail('MZ13-01',c.color,[span],prefix,true);}
  else rail(article,c.color,[c.w,c.w,c.h,c.h],prefix);
  const cut=glassCut(c),area=cut.width*cut.height/1e6,perimeter=2*(cut.width+cut.height)/1000;
  const cornerId=p.series==='MF-20'?'facade-44':p.series==='MF-30'?'facade-89':p.b<20?'facade-257':'facade-256',corner=find(cornerId);
  add(prefix+':corner',item.name+' · '+(corner?.name||'Уголки'),p.series==='MF-20'?1:4,p.series==='MF-20'?'компл.':'шт.',converted(corner,rules.materialFactor),'Винты входят в комплект уголков; отдельно не начисляются');
  if(c.glass!=='none'&&!['10','12'].includes(p.id)){const sealColor=c.sealAuto||!c.sealColor||c.sealColor==='Уточнить'?facadeSeal(c.color):c.sealColor;const sealId=['07','17'].includes(p.id)?'facade-261':sealColor==='Чёрный'?'facade-260':sealColor==='Серый'?'facade-259':sealColor==='Прозрачный'?'facade-258':null,seal=find(sealId);
   add(prefix+':seal',item.name+' · Уплотнитель',perimeter+(c.sealExtra||0)/1000,'м',converted(seal,rules.materialFactor),seal?.name||'Выберите цвет уплотнителя');}
  const hingeQuantity=choice.hinge==='none'?0:choice.hingeQuantity??c.hinges.length;
  if(!Number.isInteger(hingeQuantity)||hingeQuantity<0||hingeQuantity>100)throw Error('Количество петель: целое число от 0 до 100');
  if(hingeQuantity){const auto=c.hinge==='mf20'?'hinge-7':c.hinge==='mzf'?'hinge-23':null,h=find(choice.hinge||auto);
   add(prefix+':hinges',item.name+' · '+(h?.name||'Петли — выберите модель'),hingeQuantity,'шт.',converted(h,rules.hingeFactor/(h?.pack||1)),'Цена комплекта поделена на '+(h?.pack||1));

  }
  const kit=wallKitRow(c);if(kit)add(prefix+':wall-kit',item.name+' · '+kit.name,kit.quantity,kit.unit,kit.price,kit.note);
  const drill=drillingService(choice,c,rules);if(drill.quantity)add(prefix+':drilling',item.name+' · '+drill.name,drill.quantity,'шт.',drill.price);
  add(prefix+':assembly',item.name+' · Сборка',1,'шт.',rules.assembly);
  add(prefix+':packing',item.name+' · Упаковка в картон',c.w*c.h/1e6,'м²',rate(rules.packagingCode));
  if(c.glass!=='none'){
   const code=catalog.materialMap?.[c.glass],material=catalog.glass.items.find(x=>x.code===code&&x.enabled&&x.kind==='material');
   const protection=removableFilm(material,catalog.glass),size=sizeMarkup(cut,choice);
   add(prefix+':glass',item.name+' · '+(material?.name||'Наполнение — требуется сопоставление с прайсом'),area,'м²',material?.priceKopecks==null||protection.price===null?null:material.priceKopecks/100*((area<0.3&&choice.smallAreaFactor!==false?2:1)+size.percent/100)+protection.price,[protection.note,size.note,area<0.3?(choice.smallAreaFactor!==false?'Материал ×2: площадь менее 0,3 м²':'Коэффициент малой площади отключён'):''].filter(Boolean).join(' · '));
   add(prefix+':cutting',item.name+' · Резка наполнения',perimeter,'м',rate(rules.cuttingCode));
   if(/зеркало|мателак.*сильвер/i.test(material?.name||''))add(prefix+':film',item.name+' · Защитная плёнка 80 мкм',area,'м²',rate(rules.filmCode));
   const edging=edgeService(choice.edge??'blunted',catalog.glass);if(edging.type!=='none')add(prefix+':edge',item.name+' · '+edging.name,perimeter,'м',edging.price,edging.price==null?'Ставка не найдена в прайсе; укажите конечную цену вручную':'По периметру наполнения');
   if(p.bond)add(prefix+':bond',item.name+' · Вклейка',perimeter,'м',rules.bond);
  }
 }
 multiplier=1;
 for(const [key,g] of groups){const variants=catalog.items.filter(x=>x.article===g.article&&x.color===g.color&&x.length&&x.enabled!==false);
  const options=(settings.stocks?.[key]||variants).map(x=>({...x,cost:stockCost(x),trim:x.trim??(x.length===2850?0:settings.trim),gripCenter:x.gripCenter??settings.grips?.[x.id]}));
  const plan=planCuts(g.parts,options,{kerf:settings.kerf,trim:settings.trim,singleGrip:g.single});plans.push({...g,key,...plan,...(!hasRate?{cost:null,bars:plan.bars.map(b=>({...b,cost:null}))}:{})});
  if(!plan.complete){warnings.push(g.article+': '+plan.error);add('profile:'+key,g.article+' · '+g.color,g.whole?g.parts.length:g.parts.reduce((n,p)=>n+p.length,0)/1000,g.whole?'хлыст':'м',null,plan.error);continue;}
  if(!plan.optimal)warnings.push(g.article+': найден допустимый экономичный раскрой; абсолютный минимум не доказан');
  // Allocate each bar's metre cost only to the parts actually consumed by this order.
  const usageCost=plan.bars.reduce((n,b)=>n+b.cost/b.length*b.parts.reduce((a,p)=>a+p.length,0),0),quantity=g.whole?plan.bars.length:g.parts.reduce((n,p)=>n+p.length,0)/1000;
  add('profile:'+key,g.article+' · '+g.color,quantity,g.whole?'хлыст':'м',hasRate?(g.whole?plan.cost:usageCost)*rules.materialFactor/quantity:null,g.whole?'Оплата целых хлыстов':'Только расход деталей; отходы клиенту не начисляются');
 }
 for(const x of settings.extraRows||[])add(x.id,x.name,Number(x.quantity),x.unit,Number(x.price));
 const priced=priceRows(rows,overrides).map(r=>({...r,priceReason:r.price==null?(!hasRate&&(r.id.startsWith('profile:')||/:(corner|seal|hinges)$/.test(r.id))?'Введите курс ЦБ':r.note||'Ставка не найдена в прайсе'):''})),total=totalRows(priced);return {rows:priced,plans,warnings,...total,complete:total.complete&&plans.every(p=>p.complete),total:total.complete&&plans.every(p=>p.complete)?total.total:null,settings,revision:catalog.revision};
}
