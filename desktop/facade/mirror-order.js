import {itemQuantity} from './quantity.mjs';
import {workspaceMode} from './workspace-mode.mjs';
import {estimate} from './estimate.mjs';
export const mirrorOrderKey='rf-mirror-order';
const copy=v=>structuredClone(v);
export function installMirrorOrder({project,state,activate,update,validate,pricing,resetClient}){
 if(workspaceMode(localStorage)!=='framed-mirror')return null;
 let order=JSON.parse(localStorage.getItem(mirrorOrderKey)||'[]');
 if(!Array.isArray(order))throw Error('Не удалось прочитать список зеркал. Исходные данные сохранены.');
 const clean=item=>{const result=copy(item);delete result.linkId;delete result.baseName;result.pairId=null;result.layout={x:0,y:0};return result;};
 const save=()=>localStorage.setItem(mirrorOrderKey,JSON.stringify(order));
 const panel=document.createElement('section');panel.className='desktop-components rf-mirror-order';panel.innerHTML='<h2>Мой расчёт</h2><p>Сохранённые зеркала — отдельные изделия. Добавьте текущее зеркало кнопкой «Добавить в Мой расчёт».</p><div data-order-list></div><strong data-order-total></strong>';document.querySelector('.project-bar').after(panel);
 function render(){
  const list=panel.querySelector('[data-order-list]');list.replaceChildren();
  const current=project.current();
  for(const entry of order){const line=document.createElement('div');line.className='rf-order-row';
   const title=document.createElement('span');title.textContent=entry.item.name+' · '+entry.item.config.w+' × '+entry.item.config.h+' мм · '+itemQuantity(entry.item.config)+' шт.';
   const status=document.createElement('span');status.textContent=entry.item.id===current.id?'Редактируется':entry.result.complete?Math.round(entry.result.total).toLocaleString('ru-RU')+' ₽':'Не завершён';
   const button=document.createElement('button');button.type='button';button.textContent='Открыть';button.dataset.openMirror=entry.item.id;button.disabled=entry.item.id===current.id;button.onclick=()=>{try{openItem(entry.item.id);}catch(e){error.textContent=e.message;error.scrollIntoView({block:'nearest'});}};
   line.append(title,status,button,deleteButton(entry.item.id));list.append(line);
  }
  if(!order.some(e=>e.item.id===current.id)){const line=document.createElement('div');line.className='rf-order-row';const title=document.createElement('span');title.textContent=current.name+' · Текущая конфигурация (ещё не добавлена)';line.append(title,deleteButton(current.id));list.append(line);}
  panel.querySelector('[data-order-total]').textContent=order.length?'В расчёте: '+order.length+' · '+(order.every(e=>e.result.complete)?'Итого: '+Math.round(order.reduce((n,e)=>n+e.result.total,0)).toLocaleString('ru-RU')+' ₽':'Есть незавершённые расчёты'):'Пока нет добавленных зеркал';
 }
 function deleteButton(id){const button=document.createElement('button');button.type='button';button.textContent='Удалить';button.dataset.deleteMirror=id;button.onclick=()=>{try{const next=order.filter(e=>e.item.id!==id);localStorage.setItem(mirrorOrderKey,JSON.stringify(next));order=next;if(project.activeId===id)fresh(true);else pricing.resetFacade?.(id);render();pricing.refresh?.();error.textContent='Зеркало удалено.';}catch(e){error.textContent=e.message;}};return button;}
 function snapshotItem(item){const p=pricing.snapshot();let result;try{result=p?.enabled?estimate([item],p.catalog,p.settings,p.overrides,p.choices):null;}catch{result=null;}return {item:clean(item),result:copy(result||{rows:[],plans:[],complete:false,total:null}),choices:copy(p?.choices?.[item.id]||{}),overrides:copy(Object.fromEntries(Object.entries(p?.overrides||{}).filter(([key])=>key.startsWith(item.id+':')||key.startsWith('profile:'))))};}
 function storeCurrent(){project.update(state);const entry=snapshotItem(project.current());if(order.some(e=>e.item.id!==entry.item.id&&(e.item.number??e.item.id)===(entry.item.number??entry.item.id)))throw Error('Этот номер зеркала уже есть в расчёте. Укажите другой номер.');const next=order.filter(e=>e.item.id!==entry.item.id);if(next.length>=200)throw Error('В расчёте уже 200 зеркал.');const index=order.findIndex(e=>e.item.id===entry.item.id);if(index<0)next.push(entry);else next.splice(index,0,entry);localStorage.setItem(mirrorOrderKey,JSON.stringify(next));order=next;}
 function openItem(id){if(id===project.activeId)return;project.update(state);const current=project.current();if(order.some(e=>e.item.id===current.id)||JSON.stringify(current.config)!==JSON.stringify(project.defaults)||current.name!=='Зеркало '+current.number)storeCurrent();const entry=order.find(e=>e.item.id===id);if(!entry)return;project.items=[clean(entry.item)];project.activeId=id;activate(id);pricing.restoreFacade?.(id,entry.choices,entry.overrides);document.dispatchEvent(new Event('rf-facade-activated'));error.textContent='Открыто: '+entry.item.name;render();}
 // Preserve earlier multi-item mirror projects; they become independent saved products.
 if(project.items.length>1){for(const item of project.items.filter(i=>i.id!==project.activeId)){if(!order.some(e=>e.item.id===item.id))order.push(snapshotItem(item));}save();project.items=[clean(project.current())];Object.assign(state,project.current().config);update();}
 project.nextId=Math.max(project.nextId,...order.map(e=>Math.max(Number(e.item.id.replace('facade-',''))||0,Number(e.item.number)||0)+1).filter(Number.isFinite));
 function fresh(advance=false){const current=project.current(),old=current.id;let number=current.number??Number(old.replace('facade-','')),id=old;if(advance){number=Math.max(1,...order.map(e=>Math.max(Number(e.item.number)||0,Number(e.item.id.replace('facade-',''))||0)+1));id='facade-'+number;project.nextId=number+1;}project.items=[{id,number,name:'Зеркало '+number,pairId:null,layout:{x:0,y:0},config:copy(project.defaults)}];project.activeId=id;project.removals=[];activate(id);if(!order.some(e=>e.item.id===old))pricing.resetFacade?.(old);document.dispatchEvent(new Event('rf-facade-activated'));render();}
 function commit(){storeCurrent();fresh(true);error.textContent='Зеркало добавлено в «Мой расчёт». Можно открыть его в списке выше.';}
 const dialog=document.createElement('dialog');dialog.className='rf-reset-dialog';dialog.id='rf-add-mirror-dialog';dialog.innerHTML='<header>Начать сначала</header><div class="rf-reset-body"><p>Все текущие и добавленные зеркала будут удалены?</p><p role="alert"></p></div><footer><button type="button" data-answer="yes">Да</button><button type="button" data-answer="cancel" autofocus>Отмена</button></footer>';document.body.append(dialog);
 const error=document.createElement('p');error.id='rf-mirror-order-error';error.setAttribute('role','alert');document.querySelector('.project-bar').after(error);
 const closeLegacy=()=>{const legacy=document.querySelector('#add-dialog');if(legacy?.open)legacy.close();};
 const ask=()=>{closeLegacy();error.textContent='';dialog.querySelector('[role=alert]').textContent='';if(!dialog.open)dialog.showModal();};
 dialog.querySelector('[data-answer=yes]').onclick=()=>{try{localStorage.setItem(mirrorOrderKey,'[]');order=[];pricing.resetOrder?.();resetClient();fresh(true);pricing.refresh?.();dialog.close();error.textContent='Расчёт зеркал очищен.';}catch(e){dialog.querySelector('[role=alert]').textContent=e.message;}};
 dialog.querySelector('[data-answer=cancel]').onclick=()=>dialog.close();
 const add=()=>{closeLegacy();error.textContent='';try{commit();}catch(e){error.textContent=e.message;error.scrollIntoView({block:'nearest'});}};
 // One action per click; stop the legacy facade placement dialog from also opening.
 const bind=(id,action)=>{const button=document.querySelector('#'+id);button.onclick=null;button.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();action();},true);};
 const addButton=document.querySelector('#add-facade');addButton.textContent='Добавить в Мой расчёт';bind('add-facade',add);
 for(const id of ['add-new','add-copy','add-mirror'])bind(id,add);
 const reset=document.querySelector('#desktop-reset-facade');reset.title='Начать новую конфигурацию зеркала';bind('desktop-reset-facade',ask);

 document.querySelector('#project-note').textContent='Одно зеркало — одно изделие. Добавленные зеркала находятся в «Моём расчёте».';
 pricing.setOrderNavigation?.({items:()=>{const items=order.map(e=>e.item);if(!items.some(i=>i.id===project.activeId))items.push(project.current());return items;},open:id=>{try{openItem(id);}catch(e){error.textContent=e.message;}}});
 render();
 return {snapshot:()=>copy(order),report(data){if(!order.length)throw Error('Сначала добавьте зеркало в «Мой расчёт».');return {...data,items:order.map(e=>copy(e.item)),mirrorOrder:copy(order)};}};
}
