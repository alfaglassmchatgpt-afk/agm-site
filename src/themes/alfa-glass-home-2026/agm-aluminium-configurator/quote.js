import {isMirrorConfig,hangerNote,wallKit} from './mirror-rules.js';
export const quoteItemId=i=>isMirrorConfig(i.config)?'framed-mirror:'+i.id:i.id;
import {gripPosition} from './grip-position.js';
import {hardwareSummary,concealed} from './public-options.js?v=20261216-corners';
import {reedSlugs} from './glass-groups.js';
import {numberFacades} from './project.js?v=layout-20261124';
import {profiles,colors,glasses,validate,orderProfileLabel,glassCut} from './data.js?v=20261127-grip';

// Product-specific serialization; storage and checkout live in the shared configurator.
export function facadeEntry(item,confirmed){
 const c=item.config;const quantity=c.quantity??1;if(!Number.isInteger(quantity)||quantity<1||quantity>999)throw Error('Количество изделий: от 1 до 999');const p=profiles.find(p=>p.id===c.profile),cut=c.glass==='none'?null:glassCut(c);
 return {id:quoteItemId(item),type:'facade',title:isMirrorConfig(c)?(/^(?:Фасад|Зеркало) \d+$/.test(item.name)?'Зеркало':item.name.replace(/^Фасад(?= |$)/u,'Зеркало')):item.name,data:structuredClone(item),
  editUrl:(isMirrorConfig(c)?'/konfigurator-zerkal/':'/wp-content/themes/alfa-glass-home-2026/agm-aluminium-configurator/index.html')+'?quote-edit='+encodeURIComponent(item.id),
  errors:[...validate(c).errors,...(confirmed?[]:['Подтвердите изменённую конфигурацию фасадов.'])],
  summary:[c.w+' × '+c.h+' мм; количество: '+quantity,'Профиль: MODUS '+orderProfileLabel(p,c.handle),'Цвет: '+colors[c.color][0],'Заполнение: '+glasses[c.glass][0],
   cut?'Стекло: '+cut.width+' × '+cut.height+' × 4 мм':'Без наполнения',
   ...(isMirrorConfig(c)?['Присадки под навесы: 2 шт. '+hangerNote,'Обработка зеркала: Резка, Полированная кромка, Защитная плёнка 80 мкм','Комплектация рамы: Уплотнитель, Уголки, Винты','Комплект крепления на стену: '+(c.wallMountKit?wallKit.map(x=>x.name+' — '+x.quantity+' '+x.unit).join('; '):'Без комплекта')]:['Присадки под петли: '+(c.hinge==='custom'?'Другая петля: '+c.customHinge+' — согласовать совместимость и присадку':({none:'Без петель',mf20:'Скрытые MF 20',narrow:'Для узкого профиля',mzf:'MZF 63',blum:'BLUM 71B950A',cup:'Чашка 35 мм — модель уточнить'}[c.hinge]||c.hinge))+'; сторона: '+(c.side==='left'?'слева':'справа')+(concealed(c)?'; две скрытые петли, верхний и нижний углы':'; координаты от верха, мм: '+c.hinges.join(', '))]),
   ...(p.gripLength?['Центр ручки: '+gripPosition(p,c)+' мм от низа фасада; хват '+p.gripLength+' мм']:[]),
   ...(isMirrorConfig(c)?[]:hardwareSummary(c)),
   ...(reedSlugs.includes(c.glass.split('__')[0])?['Направление рифления: '+(c.reed==='vertical'?'вертикальное':'горизонтальное')]:[]),
   ...(isMirrorConfig(c)?[]:['Маскировка зоны вклейки: '+(c.mask?'да':'нет')]),...validate(c).warnings,'Параметры предварительные; производственный чертёж согласовать.'].join('\n')};
}

export function connectFacadeQuote(project,confirmation,quote,{explicitCart=false}={}){
 const mirror=isMirrorConfig(project.current().config),key=mirror?'agm-framed-mirror-editor-v1':'agm-facade-editor-v1';
 if(mirror&&!window.alfaDesktop)return connectSingleMirror(project,confirmation,quote,key);
 const belongs=e=>e.type==='facade'&&isMirrorConfig(e.data?.config)===mirror;
 let previous=[];
 const validData=i=>i&&typeof i.id==='string'&&typeof i.name==='string'&&i.config&&profiles.some(p=>p.id===i.config.profile)&&glasses[i.config.glass]&&colors[i.config.color]&&Array.isArray(i.config.hinges)&&isMirrorConfig(i.config)===mirror;
 const existing=quote.store.all().filter(belongs);
 const saved=JSON.parse(localStorage.getItem(key)||'null');
 if(saved){
  if(!Array.isArray(saved.items)||!saved.items.length||!saved.items.every(validData))throw Error('Сохранённый проект фасадов требует проверки. Исходные данные не удалены.');
  project.items=saved.items;project.nextId=saved.nextId;project.activeId=saved.activeId;confirmation.signature=saved.signature;
 }else if(existing.length){project.items=existing.map(e=>e.data);}
 const selected=new URLSearchParams(location.search).get('quote-edit');
 for(const entry of existing){
  if(!validData(entry.data))throw Error('Проверьте сохранённый фасад.');
  if(explicitCart&&saved){
   if(entry.id!==selected||project.items.some(i=>i.id===selected))continue;
   // Replace a single saved item only when its draft has no pending changes.
   const current=project.items[0],stored=existing.find(e=>e.id===current.id);
   if(project.items.length===1&&stored&&!current.pairId&&!entry.data.pairId&&
      confirmation.fingerprint([current])===confirmation.fingerprint([stored.data])){
    project.items=[structuredClone(entry.data)];
    continue;
   }
  }
  const n=project.items.findIndex(i=>i.id===entry.data.id);if(n>=0)project.items[n]=structuredClone(entry.data);else project.items.push(structuredClone(entry.data));
 }
 const confirmedBeforeRename=confirmation.signature===confirmation.fingerprint(project.items);
 numberFacades(project.items);
 if(confirmedBeforeRename)confirmation.confirm(project.items,true);
 project.nextId=Math.max(Number(project.nextId)||1,...project.items.map(i=>(Number(i.id.replace('facade-',''))||0)+1));
 if(explicitCart)project.nextId=Math.max(project.nextId,...existing.map(e=>(Number(e.id.replace('facade-',''))||0)+1));
 project.activeId=project.items.find(i=>i.id===(selected||project.activeId))?.id||project.items[0].id;
 const confirmed=()=>confirmation.check(project.items,!project.items.some(i=>validate(i.config).errors.length));
 previous=existing.map(e=>facadeEntry(e.data,!e.errors.length));
 function save(addAll=false){
  localStorage.setItem(key,JSON.stringify({items:project.items,nextId:project.nextId,activeId:project.activeId,signature:confirmation.signature}));
  if(explicitCart)return;
  const currentIds=new Set(quote.store.all().filter(belongs).map(e=>e.id));
  const entries=project.items.filter(i=>addAll||currentIds.has(quoteItemId(i))).map(i=>facadeEntry(i,confirmed()));
  previous=quote.store.sync(entries,previous);
 }
 return {save};
}

// The public mirror editor holds one item; the shared quote holds the order.
function connectSingleMirror(project,confirmation,quote,key){
 const existing=quote.store.all().filter(e=>e.type==='facade'&&isMirrorConfig(e.data?.config));
 const saved=JSON.parse(localStorage.getItem(key)||'null');
 const selected=new URLSearchParams(location.search).get('quote-edit');
 const drafts=saved?.items||[];
 const current=existing.find(e=>e.data.id===selected)?.data||drafts.find(i=>i.id===(selected||saved?.activeId))||drafts[0]||project.current();
 // Preserve older multi-item drafts in the quote before reducing the scene.
 for(const item of drafts)if(drafts.length>1&&item.id!==current.id&&!existing.some(e=>e.data.id===item.id))quote.store.put(facadeEntry(item,false));
 project.items=[structuredClone(current)];project.activeId=current.id;
 for(const prop of ['pairId','linkId','baseName','layout','copiedFrom'])delete project.current()[prop];
 project.nextId=Math.max(Number(saved?.nextId)||1,...[...drafts,...existing.map(e=>e.data),current].map(i=>(Number(i.id.replace('facade-',''))||0)+1));
 numberFacades(project.items);
 confirmation.signature=null;
 function save(add=false){
  localStorage.setItem(key,JSON.stringify({items:project.items,nextId:project.nextId,activeId:project.activeId,signature:confirmation.signature}));
  if(add)quote.store.put(facadeEntry(project.current(),confirmation.check(project.items,!project.items.some(i=>validate(i.config).errors.length))));
 }
 return {save};
}
