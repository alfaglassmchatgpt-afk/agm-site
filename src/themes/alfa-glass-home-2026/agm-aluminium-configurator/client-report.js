import {sketch} from './facade-sketch.js';
import {profiles,colors} from './data.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const publicSummary=s=>String(s||'').split('\n').filter(line=>/^(?:\d+ × |Профиль:|Цвет:|Заполнение:|Петли:|Присадки под петли:|Направление рифления:|Маскировка зоны вклейки:|Количество:|Центр ручки:)/.test(line)).map(line=>line.split('; координаты от верха')[0]).join('\n');
// Client-only document: do not serialize the source configuration or production sheets.
export function renderProject(items,catalog,group){
 const positions=group(items),cards=[];
 for(const item of positions.filter(i=>i.type==='facade')){
  const c=item.data?.config||item.config,p=profiles.find(p=>p.id===c?.profile),g=catalog.find(g=>g.id===c?.glass);
  if(!p||!colors[c.color]||!Number.isFinite(c.w)||!Number.isFinite(c.h)||c.w<=0||c.h<=0||!Array.isArray(c.hinges)||!['left','right'].includes(c.side)||!['horizontal','vertical'].includes(c.reed))throw Error('Проверьте конфигурацию фасада перед скачиванием.');
  const svg=sketch(c,p,g);
  cards.push('<article class="marked">'+svg+'<div><h3>'+esc(item.title)+'</h3><pre>'+esc(publicSummary(item.summary))+'</pre></div>'+watermark()+'</article>');
 }
 const description=positions.map(i=>'<article class="marked description"><h3>'+esc(i.title)+'</h3><pre>'+esc(i.type==='facade'?publicSummary(i.summary):i.summary)+'</pre>'+watermark()+'</article>').join('');
 return '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;"><title>АльфаГласс М — Мой расчёт</title><style>*{box-sizing:border-box}body{max-width:940px;margin:32px auto;padding:0 24px;color:#20333a;background:white;font:16px/1.5 Arial,sans-serif}h1{font-size:30px}h2{font-size:24px}h3{font-size:18px;margin:10px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;margin:8px 0}article{position:relative;overflow:hidden;border-bottom:1px solid #ccd7db;padding:24px 12px;min-height:190px;break-inside:avoid}article:not(.description){display:flex;align-items:center;gap:20px}article>svg:not(.watermark){width:300px;max-width:40%;flex:none}svg text{text-anchor:middle;font:14px Arial}.watermark{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}.watermark text{fill:#315666;opacity:.20;font:bold 23px Arial}footer{font-size:12px;margin:24px 0;color:#536771}@media(max-width:600px){article:not(.description){display:block}article>svg:not(.watermark){max-width:100%;width:270px}}@page{size:A4;margin:14mm}@media print{body{margin:0;padding:0}h2{break-before:page}.marked{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style><h1>Мой расчёт</h1>'+description+'<h2>Ведомость материалов</h2>'+cards.join('')+'<footer>АльфаГласс М · alfaglass.ru · Проект для согласования. Не является производственным чертежом.</footer></html>';
}
function watermark(){return '<svg class="watermark" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><pattern id="brand" width="390" height="140" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)"><text x="195" y="65">АЛЬФАГЛАСС М · alfaglass.ru</text><text x="195" y="95" style="font-size:14px">ПРОЕКТ ДЛЯ СОГЛАСОВАНИЯ</text></pattern></defs><rect width="100%" height="100%" fill="url(#brand)"/></svg>';}
export async function downloadProject(items){
 const response=await fetch(new URL('./glass-catalog.json',import.meta.url));if(!response.ok)throw Error('Не удалось загрузить материалы для проекта. Повторите скачивание.');
 const catalog=await response.json();const html=renderProject(items,catalog.items,window.AGMQuoteStore.groupFacades);
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='ALFAGLASS-project.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
