export function install({project,validate,glasses,colors,profiles,assemblyLabel,quote,facadeEntry,activate,confirmation}){
 const $=s=>document.querySelector(s);
 const custom=$('#custom-hinge-wrap');
 if(custom){
  const label=custom.querySelector('label'),row=document.createElement('div');
  row.className='kf-model-row';
  label.htmlFor='custom-hinge';
  const input=label.querySelector('input');
  label.after(row);
  row.append(input);

  const info=document.createElement('button'),tip=document.createElement('div');
  info.type='button';
  info.textContent='i';
  info.setAttribute('aria-label','Стоимость присадки');
  tip.id='kf-model-price';
  tip.setAttribute('role','tooltip');
  tip.textContent='Предварительно — 420 ₽ за одну присадку. Окончательную стоимость присадок определим после получения схемы петли.';
  info.setAttribute('aria-describedby',tip.id);
  row.append(info);
  row.after(tip);
  const show=visible=>{tip.hidden=!visible;info.setAttribute('aria-expanded',String(visible))};
  show(false);
  let pinned=false;
  const close=()=>{pinned=false;show(false)};
  info.onpointerenter=e=>{if(e.pointerType==='mouse')show(true)};
  info.onpointerleave=()=>{if(!pinned&&!info.matches(':focus-visible'))show(false)};
  info.onfocus=()=>show(true);
  info.onblur=close;
  info.onclick=()=>{pinned=!pinned;show(pinned)};
  info.onkeydown=e=>{if(e.key==='Escape')close()};
  document.addEventListener('pointerdown',e=>{if(!row.contains(e.target))close()});
  $('#drilling-type')?.addEventListener('change',close);
 }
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
 const notice='Стоимость ориентировочная и зависит от курса доллара на день покупки. Отправьте заявку из корзины менеджеру, чтобы получить подтверждённую стоимость.';
 const box=document.createElement('div');
 box.id='client-price';
 box.innerHTML=`<style>
 #custom-hinge-wrap .kf-model-row{display:grid;grid-template-columns:minmax(0,1fr) 22px;gap:9px;align-items:center;width:100%;min-width:0}
 #custom-hinge-wrap #custom-hinge{margin:0;min-width:0;width:100%;box-sizing:border-box}
 #custom-hinge-wrap .kf-model-row button{position:static;transform:none;box-sizing:border-box;display:inline-grid;place-items:center;flex:0 0 22px;width:22px;height:22px;min-height:0;min-width:0;padding:0;margin:0;border:1px solid currentColor;border-radius:50%;background:var(--soft);color:var(--ink);font:bold 15px/1 Georgia,serif;cursor:pointer}
 #kf-model-price{margin:6px 0;padding:9px 11px;background:var(--soft);color:var(--ink);border-radius:8px;font-size:13px;line-height:1.45;overflow-wrap:anywhere}
 #kf-model-price[hidden]{display:none}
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
 #client-price [data-cart]{background:#006b78;color:white;border-radius:9px;min-height:40px;padding:8px 18px}
 #client-price [data-cart]:disabled{background:var(--soft);color:var(--ink)}
 #client-price [data-cart-note]{margin-top:5px}
 #client-price button:hover{border-color:var(--blue)}
 #client-price summary{cursor:pointer;color:var(--blue);font-weight:600}
 #client-price details{font-size:13px}
 #client-price [data-title]{font-size:16px;font-weight:700}
 #client-price [data-list]{padding:6px 0;white-space:pre-line}
 #client-price [data-note]{margin-top:5px;font-size:14px;flex-basis:100%} #client-price .cp-info{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px}
 @media(max-width:650px){#client-price{padding:10px}#client-price .cp-main>div:first-child{flex-basis:100%}#client-price b{font-size:18px}#client-price .cp-total{margin-left:auto}}
 #cp-return{display:none}
 @media(max-width:900px){
  #client-price .cp-actions{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
  #client-price button{font-size:12px;padding:4px;line-height:1.15}
  #client-price .cp-actions [data-all],#client-price .cp-actions button:last-child{grid-column:1/-1}
  #cp-return:not([hidden]){display:block;position:fixed;bottom:15px;left:10px;z-index:20;background:var(--card);border:1px solid var(--blue);color:var(--blue);font-size:13px;font-weight:bold;padding:11px 12px;border-radius:20px;box-shadow:0 3px 10px #0002;max-width:45vw}
 }
 </style>
 <div class="cp-main"><div><div data-title></div><small data-fill></small></div>
 <div><small>За 1 шт.</small><b data-unit></b></div>
 <div class="cp-total"><small data-count></small><b data-total aria-live="polite"></b></div><button data-cart>В корзину</button><button data-next hidden>Следующий фасад</button></div><small data-cart-note role="status"></small>
 <div class="cp-actions"><button data-go="#width">Размеры</button><button data-go="#profile-series">Профиль</button><button data-go="#colors">Цвет</button><button data-go="#glass-categories">Выбрать стекло</button><button data-go="#drilling-type">Присадки</button><button data-go="#supplied-hinge">Петли</button><button data-all>Весь проект в корзину</button><button data-open>Корзина</button></div>
 <div class="cp-info"><details><summary>Что входит в стоимость</summary><div data-list></div>Включены сборка и упаковка. Для фасадов со стеклом учтена резка. Самовывоз со склада ООО «АГМ» в Видном.</details>
 <small data-note>${notice}</small></div>`;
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
 for(const btn of box.querySelectorAll('[data-go]'))btn.onclick=()=>{
  const node=$(btn.dataset.go);
  (node.closest('section')||node).scrollIntoView({block:'center'});
  const target=node.matches('input,select,button')?node:node.querySelector('button');
  target?.focus({preventScroll:true});
 };
 const add=$('[data-cart]'),all=$('[data-all]'),open=$('[data-open]'),note=$('[data-cart-note]');
 const next=$('[data-next]');
 next.onclick=()=>{
  const item=project.add('new');
  item.layout={x:0,y:0};
  project.items=[item];
  project.removals=[];
  activate(item.id);
  document.dispatchEvent(new Event('rf-facade-activated'));
  $('#width').focus({preventScroll:true});
  $('#width').select();
 };
 const rail=$('#rf-view-add'),send=$('#send-project'),drawer=$('#quote-drawer');
 $('#confirm-project').hidden=true;
 $('#confirmation-status').hidden=true;
 $('.next-note').hidden=true;
 send.onclick=()=>add.click();
 if(rail)rail.onclick=()=>add.click();
 open.onclick=()=>quote.open();
 const cartNote=document.createElement('p');
 cartNote.textContent=notice;
 cartNote.style.fontSize='14px';
 const cartTotal=document.createElement('strong');
 cartTotal.setAttribute('aria-live','polite');
 cartTotal.style.cssText='display:block;border-top:2px solid var(--line);padding:14px 0 0;font-size:19px';
 const list=drawer.querySelector('.quote-top').nextElementSibling;
 let units=null;
 function showRowPrices(){
  const groups=window.AGMQuoteStore.groupFacades(quote.store.all());
  list.querySelectorAll('.quote-item').forEach((row,index)=>{
   const item=groups[index];
   if(item?.type!=='facade'||item.data.config.productKind==='framed-mirror')return;
   let line=row.querySelector('.kf-line-price');
   if(!line){
    line=document.createElement('div');
    line.className='kf-line-price';
    line.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:4px 12px;flex-wrap:wrap;background:var(--soft);color:var(--ink);border-radius:8px;padding:9px 12px;margin:9px 0;font-size:14px';
    row.querySelector('details').before(line);
   }
   const unit=units?.get(item.id);
   if(!unit){line.textContent=units?'Стоимость уточнит менеджер':'Рассчитываем стоимость…';return}
   const sum=document.createElement('strong');
   sum.style.fontSize='17px';
   sum.textContent=money(unit*item.quantity);
   line.replaceChildren(item.quantity+' шт. × '+money(unit),sum);
  });
 }
 // Opening the drawer rebuilds the list even when the quote has not changed.
 new MutationObserver(showRowPrices).observe(list,{childList:true});
 drawer.querySelector('.quote-actions').before(cartTotal,cartNote);
 drawer.setAttribute('aria-label','Корзина');
 drawer.querySelector('h2').textContent='Корзина';
 const entries=()=>quote.store.all().filter(e=>e.type==='facade'&&e.data.config.productKind!=='framed-mirror');
 const selected=()=>project.items.filter(i=>i===project.current()||i.pairId&&i.pairId===project.current().pairId);
 const qty=i=>i.config.quantity||1;
 function cartState(){
  const cart=entries(),group=selected();
  const matches=i=>cart.some(e=>e.id===i.id&&e.title===i.name&&!e.errors.length&&confirmation.fingerprint([i])===confirmation.fingerprint([e.data]));
  const invalid=i=>validate(i.config).errors.length>0;
  const valid=!group.some(invalid),saved=valid&&group.every(matches);
  const editing=group.some(i=>cart.some(e=>e.id===i.id));
  const label=saved?'В корзине ✓':editing?'Обновить в корзине':group.length>1?'Пару в корзину':'В корзину';
  for(const btn of [add,send,rail].filter(Boolean)){
   btn.disabled=!valid||saved;
   btn.textContent=btn===send&&!saved&&!editing?'Добавить в корзину':btn===rail&&editing&&!saved?'Обновить':label;
  }
  next.hidden=!saved||project.items.length!==1;
  add.hidden=!next.hidden;
  all.hidden=project.items.length===group.length;
  all.disabled=project.items.some(invalid)||project.items.every(matches);
  note.textContent=!valid?'Проверьте параметры фасада.':!next.hidden?'Фасад в корзине. Можно настроить следующий отдельно.':saved?'Добавлено. Для следующей позиции нажмите «+ Ещё фасад».':editing?'В корзине сохранён предыдущий вариант. Обновите его после изменений.':'';
  const count=cart.reduce((n,e)=>n+qty(e.data),0);
  open.textContent=$('#quote-launcher').textContent='Корзина · '+count;
  cartTotal.textContent=count?'Фасады · '+count+' шт. · …':'';
  cartNote.hidden=!count;
  return cart;
 }
 function put(items){
  try{
   for(const item of items){
    const entry=facadeEntry(item,true);
    if(entry.errors.length)throw Error(entry.errors.join(' '));
    entry.editUrl=location.pathname+'?quote-edit='+encodeURIComponent(item.id);
    quote.store.put(entry);
   }
   refresh();
  }catch(error){refresh();note.textContent='Ошибка корзины. '+error.message}
 }
 add.onclick=()=>put(selected());
 all.onclick=()=>put(project.items);
 document.addEventListener('agm:quote-editors-refresh',()=>queueMicrotask(refresh));
 if(new URLSearchParams(location.search).has('quote-edit')){
  const url=new URL(location.href);url.searchParams.delete('quote-edit');history.replaceState(null,'',url);
 }
  // Share simultaneous cart and editor requests for the same configuration.
  const pendingPrices=new Map();
  const priceRows=async items=>{
    const rows=items.map(({config:x})=>Object.fromEntries(['w','h','profile','color','glass','hinge','hinges','side','handle','drillingType','suppliedHinge','suppliedHingeCount','gripAt','sealColor'].map(k=>[k,x[k]])));
    const body=JSON.stringify(rows);
    if(!pendingPrices.has(body)){
     const request=fetch('/preview-price',{method:'POST',headers:{'Content-Type':'application/json'},body})
      .then(res=>{if(!res.ok)throw Error();return res.json()})
      .finally(()=>pendingPrices.delete(body));
     pendingPrices.set(body,request);
    }
    return pendingPrices.get(body);
  };
 quote.getFacadeEstimate=async entries=>{
  let prices=[];
  try{prices=await priceRows(entries.map(e=>e.data))}catch{}
  return {notice,units:new Map(entries.map((e,j)=>[e.id,prices[j]]))};
 };
 let timer,version=0;
 function refresh(){
  clearTimeout(timer);
  const ver=++version,items=project.items,active=project.current(),c=active.config;
  const count=items.reduce((a,i)=>a+(i.config.quantity||1),0);
  out('title',assemblyLabel(profiles.find(p=>p.id===c.profile))+' · '+colors[c.color][0]+' · '+c.w+' × '+c.h+' мм');
  let filling='Только рамка, без стекла';
  if(c.glass!=='none'){
    filling=glasses[c.glass][0]+' · Притупление кромки';
    if(!['10','12'].includes(c.profile)){
      const seal=c.sealColor||(['25','26'].includes(c.color)?'Чёрный':'Прозрачный');
      filling+=' · Уплотнитель '+seal.toLowerCase();
    }
  }
  out('fill',filling+' · Присадки: '+c.hinges.length+' · Петли: '+(c.suppliedHingeCount||0));
  out('count','Ориентировочно · '+count+' шт.');
  box.querySelector('[data-go="#glass-categories"]').textContent=c.glass==='none'?'Выбрать стекло':'Изменить стекло';
  out('unit','…');out('total','…');out('list','');
  const cart=cartState();
  units=null;
  showRowPrices();
  const stop=msg=>{out('unit','—');out('total',msg)};
  timer=setTimeout(async()=>{
   if(cart.length)quote.getFacadeEstimate(cart).then(estimate=>{
    if(ver!==version)return;
    units=estimate.units;
    showRowPrices();
    const prices=cart.map(e=>units.get(e.id));
    const total=prices.every(Boolean)?money(cart.reduce((n,e,j)=>n+prices[j]*qty(e.data),0)):'По запросу';
    cartTotal.textContent='Итого по фасадам · '+total;
    open.textContent+=' · '+total;
   }).catch(()=>{if(ver===version)cartTotal.textContent='Стоимость фасадов по запросу'});
   if(items.some(i=>validate(i.config).errors.length))return stop('Проверьте параметры');
   try{
    const prices=await priceRows(items);if(ver!==version)return;
    const one=prices[items.indexOf(active)];
    out('unit',one?money(one):'По запросу');
    out('list',items.map((i,j)=>i.name+' · '+(i.config.quantity||1)+' шт. · '+(prices[j]?money(prices[j]*(i.config.quantity||1)):'Стоимость уточнит менеджер')).join('\n'));
    out('total',prices.every(Boolean)?money(items.reduce((a,i,j)=>a+prices[j]*(i.config.quantity||1),0)):'По запросу');
   }catch{if(ver===version)stop('Цена по запросу')}
  },120);
 }
 document.addEventListener('agm-model-updated',refresh);
 $('#facade-name').addEventListener('input',refresh);
 refresh();
}
