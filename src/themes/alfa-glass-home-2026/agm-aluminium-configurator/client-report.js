import {sketch} from './facade-sketch.js?v=20261130-mirrors';
import {profiles,colors} from './data.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const publicSummary=s=>String(s||'').split('\n').filter(line=>/^(?:\d+ × |Профиль:|Цвет:|Заполнение:|Петли:|Присадки под петли:|Присадки под навесы:|Обработка зеркала:|Комплектация рамы:|Комплект крепления на стену:|Направление рифления:|Маскировка зоны вклейки:|Количество:|Центр ручки:)/.test(line)).map(line=>line.split('; координаты от верха')[0]).join('\n');
// Client-only document: do not serialize the source configuration or production sheets.
const isFacade=i=>i.type==='facade'&&(i.data?.config||i.config)?.productKind!=='framed-mirror';
const money=n=>n.toLocaleString('ru-RU')+' ₽';
export function renderProject(items,catalog,group,estimate){
 let total=0,complete=true;
 const positions=group(items),cards=[];
 for(const item of positions.filter(i=>i.type==='facade')){
  const c=item.data?.config||item.config,p=profiles.find(p=>p.id===c?.profile),g=catalog.find(g=>g.id===c?.glass);
  if(!p||!colors[c.color]||!Number.isFinite(c.w)||!Number.isFinite(c.h)||c.w<=0||c.h<=0||!Array.isArray(c.hinges)||!['left','right'].includes(c.side)||!['horizontal','vertical'].includes(c.reed))throw Error('Проверьте конфигурацию фасада перед скачиванием.');
  const svg=sketch(c,p,g);
  let cost='';
  if(estimate&&isFacade(item)){
   const unit=estimate.units.get(item.id);
   if(Number.isFinite(unit)&&unit>0){
    const sum=unit*item.quantity;
    total+=sum;
    cost='<strong>'+money(unit)+' за шт. × '+item.quantity+' шт. = '+money(sum)+'</strong>';
   }else{
    complete=false;
    cost='<strong>Стоимость уточнит менеджер</strong>';
   }
  }
  cards.push('<article class="marked">'+svg+'<div><h3>'+esc(item.title)+'</h3><pre>'+esc(publicSummary(item.summary))+'</pre>'+cost+'</div>'+watermark()+'</article>');
 }
 const summary=estimate?'<section style="background:#edf6f6;padding:14px 18px;border-radius:10px"><strong style="font-size:20px">Итого по фасадам · '+(complete?money(total):'Уточнит менеджер')+'</strong><div>'+esc(estimate.notice)+'</div></section>':'';
 return '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;"><title>АльфаГласс М — Мой расчёт</title><style>*{box-sizing:border-box}body{max-width:940px;margin:32px auto;padding:0 24px;color:#20333a;background:white;font:16px/1.5 Arial,sans-serif}h1{font-size:30px}h2{font-size:24px}h3{font-size:18px;margin:10px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;margin:8px 0}article{position:relative;overflow:hidden;border-bottom:1px solid #ccd7db;padding:24px 12px;min-height:190px;break-inside:avoid}article{display:flex;align-items:center;gap:20px}article>svg:not(.watermark){width:300px;max-width:40%;flex:none}svg text{text-anchor:middle;font:14px Arial}.watermark{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}.watermark text{fill:#315666;opacity:.20;font:bold 23px Arial}footer{font-size:12px;margin:24px 0;color:#536771}@media(max-width:600px){article{display:block}article>svg:not(.watermark){max-width:100%;width:270px}}@page{size:A4;margin:14mm}@media print{body{margin:0;padding:0}.marked{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style><h1>Состав заявки</h1>'+summary+cards.join('')+'<footer>АльфаГласс М · alfaglass.ru · Проект для согласования. Не является производственным чертежом.</footer></html>';
}
function watermark(){return '<svg class="watermark" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><pattern id="brand" width="390" height="140" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)"><text x="195" y="65">АЛЬФАГЛАСС М · alfaglass.ru</text><text x="195" y="95" style="font-size:14px">ПРОЕКТ ДЛЯ СОГЛАСОВАНИЯ</text></pattern></defs><rect width="100%" height="100%" fill="url(#brand)"/></svg>';}
export async function downloadProject(items){
 const response=await fetch(new URL('./glass-catalog.json',import.meta.url));if(!response.ok)throw Error('Не удалось загрузить материалы для проекта. Повторите скачивание.');
 const catalog=await response.json();
 const facades=items.filter(isFacade);
 const estimate=facades.length?await window.AGMQuote?.getFacadeEstimate?.(facades):null;
 const html=renderProject(items,catalog.items,window.AGMQuoteStore.groupFacades,estimate);
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='ALFAGLASS-project.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
