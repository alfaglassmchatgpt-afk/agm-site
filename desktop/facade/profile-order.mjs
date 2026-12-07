const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metres=n=>Number((n/1000).toFixed(3)).toLocaleString('ru-RU');
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
export function profileSummary(plans){
 const rows=new Map();
 for(const p of plans)for(const b of p.bars||[]){
  const key=JSON.stringify([p.article,p.color,b.length]);
  const r=rows.get(key)||{article:p.article,color:p.color,length:b.length,count:0,used:0};
  r.count++;r.used+=b.parts.reduce((n,x)=>n+x.length,0);rows.set(key,r);
 }
 return [...rows.values()].sort((a,b)=>String(a.article).localeCompare(String(b.article))||String(a.color).localeCompare(String(b.color))||a.length-b.length);
}
export function profileOrderHtml(plans,title='Профиль для заказа — всего'){
 const rows=profileSummary(plans),count=rows.reduce((n,r)=>n+r.count,0),length=rows.reduce((n,r)=>n+r.length*r.count,0);
 return '<h3>'+esc(title)+'</h3>'+table(['Артикул','Цвет / код','Длина хлыста, мм','Хлыстов, шт.','Всего, п. м'],rows.map(r=>[r.article,r.color,r.length,r.count,metres(r.length*r.count)]))+'<p><b>Всего: '+count+' хлыстов · '+metres(length)+' п. м</b></p><p>Закупка целыми хлыстами по рассчитанному раскрою. Это количество для заказа поставщику, а не оплачиваемый клиентом метраж.</p>';
}
export function compactCutsHtml(plans,owners={},settings={}){
 const groups=new Map();
 for(const p of plans)for(const b of p.bars||[]){
  // Keep the cut order and grip/trim offsets: equal lengths alone are insufficient.
  const key=JSON.stringify([p.article,p.color,b.id,b.length,b.trim,b.start,b.gripCenter,b.remaining,b.parts.map(x=>[x.length,x.gripAt])]);
  const g=groups.get(key)||{p,b,count:0,owners:new Map()};g.count++;
  for(const x of b.parts){const owner=owners[x.owner]||x.owner||'—';g.owners.set(owner,(g.owners.get(owner)||0)+1);}
  groups.set(key,g);
 }
 return '<section class="cuts"><h2>Сводная карта раскроя профиля</h2><p>Пропил '+esc(settings.kerf)+' мм; торцовка по умолчанию '+esc(settings.trim)+' мм с каждого конца. Одинаковые схемы объединены; размеры и остаток указаны для одного хлыста.</p>'+table(['Профиль / цвет','Хлыст, мм / повторений','Детали по порядку, мм','Торцовка / остаток, мм','Назначение деталей'],[...groups.values()].map(({p,b,count,owners})=>[p.article+' · '+p.color,b.length+' / '+count+' шт.',b.parts.map(x=>x.length).join(' + ')+(b.start!=null?' · начало от торца '+b.start+' мм':''),(b.trim??settings.trim)+' / '+b.remaining,[...owners].map(([name,n])=>name+': '+n+' дет.').join('; ')]))+'</section>';
}
