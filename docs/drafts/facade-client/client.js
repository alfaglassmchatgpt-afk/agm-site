export function install({project,validate,glasses,colors,profiles,assemblyLabel}){
 const $=s=>document.querySelector(s);
 const phone=$('.public-header-phone');
 if(phone?.textContent.includes('__HEADER'))phone.replaceWith('Предпросмотр');
 const company=document.createElement('label');
 company.id='facade-company';
 company.innerHTML='<span>Название компании</span><input type="text" maxlength="180" autocomplete="off" placeholder="Необязательно">';
 $('.public-config-header .intro').append(company);
 const field=company.querySelector('input');
 const companyKey='agm.facade.company';
 try{field.value=sessionStorage.getItem(companyKey)??''}catch{}
 field.addEventListener('input',()=>{
  try{
   if(field.value.trim())sessionStorage.setItem(companyKey,field.value);
   else sessionStorage.removeItem(companyKey);
  }catch{field.placeholder='Хранение в браузере отключено'}
 });
 const box=document.createElement('div');
 box.id='client-price';
 box.innerHTML=`<style>
 #facade-company{display:flex;align-items:center;justify-content:center;gap:10px;margin:10px auto 0;color:var(--ink);font-size:13px;font-weight:600}
 #facade-company input{width:240px;min-width:0;margin:0;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font-size:15px}
 #facade-company input:focus{outline:2px solid var(--blue);outline-offset:1px}
 @media(max-width:1100px){#facade-company{flex-direction:column;gap:5px}#facade-company input{width:min(100%,340px);font-size:16px}}
 #client-price{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 16px;margin:0 0 10px;color:var(--ink);line-height:1.45}
 #client-price .cp-main{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
 #client-price .cp-main>div:first-child{flex:1 1 200px}
 #client-price small{display:block;font-size:12px;color:var(--ink)}
 #client-price b{font-size:21px;letter-spacing:-.4px}
 #client-price .cp-total{background:var(--soft);border-radius:10px;padding:6px 16px;color:var(--blue)}
 #client-price .cp-actions{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
 #client-price button{font-size:13px;font-weight:600;min-height:32px;padding:6px 10px;color:var(--blue);background:var(--card);border:1px solid var(--line)}
 #client-price button:hover{border-color:var(--blue)}
 #client-price summary{cursor:pointer;color:var(--blue);font-weight:600}
 #client-price details{font-size:13px}
 #client-price [data-title]{font-size:16px;font-weight:700}
 #client-price [data-list]{padding:6px 0;white-space:pre-line}
 #client-price [data-note]{margin-top:5px} #client-price .cp-info{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px}
 @media(max-width:650px){#client-price{padding:10px}#client-price .cp-main>div:first-child{flex-basis:100%}#client-price b{font-size:18px}#client-price .cp-total{margin-left:auto}}
 #cp-return{display:none}
 @media(max-width:900px){
  #client-price .cp-actions{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
  #client-price button{font-size:12px;padding:4px;line-height:1.15}
  #client-price .cp-actions button:last-child{grid-column:1/-1}
  #cp-return:not([hidden]){display:block;position:fixed;bottom:15px;left:10px;z-index:20;background:var(--card);border:1px solid var(--blue);color:var(--blue);font-size:13px;font-weight:bold;padding:11px 12px;border-radius:20px;box-shadow:0 3px 10px #0002;max-width:45vw}
 }
 </style>
 <div class="cp-main"><div><div data-title></div><small data-fill></small></div>
 <div><small>За 1 шт.</small><b data-unit></b></div>
 <div class="cp-total"><small data-count></small><b data-total aria-live="polite"></b></div></div>
 <div class="cp-actions"><button data-go="#width">Размеры</button><button data-go="#profile-series">Профиль</button><button data-go="#colors">Цвет</button><button data-go="#glass-categories">Выбрать стекло</button><button data-go="#drilling-type">Присадки</button><button data-go="#supplied-hinge">Петли</button><button data-go="#confirm-project">К оформлению ↓</button></div>
 <div class="cp-info"><details><summary>Что входит в стоимость</summary><div data-list></div>Включены сборка и упаковка. Для фасадов со стеклом учтена резка. Самовывоз со склада ООО «АГМ» в Видном.</details>
 <small data-note>Цена предварительная и зависит от курса доллара на день покупки.</small></div>`;
 $('.preview-card').before(box);
 const back=document.createElement('button');
 back.id='cp-return';back.hidden=true;back.type='button';
 back.onclick=()=>box.scrollIntoView({block:'center'});
 document.body.append(back);
 new IntersectionObserver(([entry])=>{back.hidden=entry.isIntersecting}).observe(box);
 const out=(key,v)=>{
  if(key==='total')back.textContent='Итого '+v+' ↑';
  return box.querySelector('[data-'+key+']').textContent=v;};
 const money=n=>n.toLocaleString('ru-RU')+' ₽';
 $('#add-facade').textContent='+ Ещё фасад';
 if($('#rf-view-add'))$('#rf-view-add').textContent='Ещё фасад';
 for(const btn of box.querySelectorAll('button'))btn.onclick=()=>{
  const node=$(btn.dataset.go);
  (node.closest('section')||node).scrollIntoView({block:'center'});
  const target=node.matches('input,select,button')?node:node.querySelector('button');
  target?.focus({preventScroll:true});
 };
 let timer,version=0;
 function refresh(){
  clearTimeout(timer);
  const ver=++version,items=project.items,active=project.current(),c=active.config;
  const count=items.reduce((a,i)=>a+(i.config.quantity||1),0);
  out('title',assemblyLabel(profiles.find(p=>p.id===c.profile))+' · '+colors[c.color][0]+' · '+c.w+' × '+c.h+' мм');
  out('fill',(c.glass==='none'?'Только рамка, без стекла':glasses[c.glass][0])+' · Присадки: '+c.hinges.length+' · Петли: '+(c.suppliedHingeCount||0));
  out('count','Весь проект · '+count+' шт.');
  box.querySelector('[data-go="#glass-categories"]').textContent=c.glass==='none'?'Выбрать стекло':'Изменить стекло';
  out('unit','…');out('total','…');out('list','');
  const stop=msg=>{out('unit','—');out('total',msg)};
  if(items.some(i=>validate(i.config).errors.length))return stop('Проверьте параметры');
  const rows=items.map(({config:x})=>Object.fromEntries(['w','h','profile','color','glass','hinge','hinges','side','handle','drillingType','suppliedHinge','suppliedHingeCount','gripAt','sealColor'].map(k=>[k,x[k]])));
  timer=setTimeout(async()=>{
   try{
    const res=await fetch('/preview-price',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows)});
    if(!res.ok)throw Error();
    const prices=await res.json();if(ver!==version)return;
    const one=prices[items.indexOf(active)];
    out('unit',one?money(one):'По запросу');
    out('list',items.map((i,j)=>i.name+' · '+(i.config.quantity||1)+' шт. · '+(prices[j]?money(prices[j]*(i.config.quantity||1)):'Стоимость уточнит менеджер')).join('\n'));
    out('total',prices.every(Boolean)?money(items.reduce((a,i,j)=>a+prices[j]*(i.config.quantity||1),0)):'По запросу');
   }catch{if(ver===version)stop('Цена по запросу')}
  },220);
 }
 document.addEventListener('agm-model-updated',refresh);
 $('#facade-name').addEventListener('change',refresh);
 refresh();
}
