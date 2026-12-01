import {workspaceMode} from './workspace-mode.mjs';
import {estimate} from './estimate.mjs';
export const mirrorOrderKey='rf-mirror-order';
const copy=v=>structuredClone(v);
export function installMirrorOrder({project,state,activate,update,validate,pricing}){
 if(workspaceMode(localStorage)!=='framed-mirror')return null;
 let order=JSON.parse(localStorage.getItem(mirrorOrderKey)||'[]');
 if(!Array.isArray(order))throw Error('Не удалось прочитать список зеркал. Исходные данные сохранены.');
 const clean=item=>{const result=copy(item);delete result.linkId;delete result.baseName;result.pairId=null;result.layout={x:0,y:0};return result;};
 const save=()=>localStorage.setItem(mirrorOrderKey,JSON.stringify(order));
 const panel=document.createElement('section');panel.className='desktop-components rf-mirror-order';panel.innerHTML='<h2>Мой расчёт</h2><p>Сохранённые зеркала — отдельные изделия. Добавьте текущее зеркало кнопкой «Добавить в Мой расчёт».</p><div data-order-list></div><strong data-order-total></strong>';document.querySelector('.rf-pricing').before(panel);
 function render(){const list=panel.querySelector('[data-order-list]');list.replaceChildren();for(const entry of order){const line=document.createElement('p');line.textContent=entry.item.name+' · '+entry.item.config.w+' × '+entry.item.config.h+' мм · '+(entry.result.complete?Math.round(entry.result.total).toLocaleString('ru-RU')+' ₽':'Расчёт требует уточнения');list.append(line);}panel.querySelector('[data-order-total]').textContent=order.length?'Изделий: '+order.length+' · '+(order.every(e=>e.result.complete)?'Итого: '+Math.round(order.reduce((n,e)=>n+e.result.total,0)).toLocaleString('ru-RU')+' ₽':'Есть незавершённые расчёты'):'Пока нет сохранённых зеркал';}
 function snapshotItem(item){const p=pricing.snapshot();if(!p?.enabled)throw Error('Сначала подключите прайс.');return {item:clean(item),result:copy(estimate([item],p.catalog,p.settings,p.overrides,p.choices))};}
 // Preserve earlier multi-item mirror projects; they become independent saved products.
 if(project.items.length>1){for(const item of project.items.filter(i=>i.id!==project.activeId)){if(!order.some(e=>e.item.id===item.id))order.push(snapshotItem(item));}save();project.items=[clean(project.current())];Object.assign(state,project.current().config);update();}
 project.nextId=Math.max(project.nextId,...order.map(e=>Math.max(Number(e.item.id.replace('facade-',''))||0,Number(e.item.number)||0)+1).filter(Number.isFinite));
 function fresh(advance=false){const current=project.current(),old=current.id;let number=current.number??Number(old.replace('facade-','')),id=old;if(advance){project.nextId=Math.max(project.nextId,...order.map(e=>Number(e.item.number)||Number(e.item.id.replace('facade-',''))).map(n=>n+1));number=project.nextId++;id='facade-'+number;}project.items=[{id,number,name:'Зеркало '+number,pairId:null,layout:{x:0,y:0},config:copy(project.defaults)}];project.activeId=id;project.removals=[];activate(id);pricing.resetFacade?.(old);document.dispatchEvent(new Event('rf-facade-activated'));render();}
 function commit(){project.update(state);const errors=validate(state).errors;if(errors.length)throw Error(errors.join('\n'));if(order.length>=200)throw Error('В расчёте уже 200 зеркал. Сохраните отдельный заказ.');const entry=snapshotItem(project.current());const number=i=>i.number??Number(i.id.replace('facade-',''));if(order.some(e=>number(e.item)===number(entry.item)))throw Error('Этот номер зеркала уже есть в расчёте. Укажите другой номер.');if(!entry.result.complete)throw Error('Завершите расчёт текущего зеркала: проверьте курс, цены и комплектующие.');const next=[...order,entry];localStorage.setItem(mirrorOrderKey,JSON.stringify(next));order=next;fresh(true);}
 const dialog=document.createElement('dialog');dialog.className='rf-price-dialog';dialog.id='rf-add-mirror-dialog';dialog.innerHTML='<h2>Добавить в Мой расчёт?</h2><p>«Да» — сохранить текущее зеркало и начать новое. «Нет» — сбросить только текущее зеркало. Добавленные изделия сохранятся.</p><p role="alert"></p><button type="button" data-answer="yes">Да</button><button type="button" data-answer="no">Нет</button>';document.body.append(dialog);
 const error=document.createElement('p');error.id='rf-mirror-order-error';error.setAttribute('role','alert');document.querySelector('.project-bar').after(error);
 const closeLegacy=()=>{const legacy=document.querySelector('#add-dialog');if(legacy?.open)legacy.close();};
 const ask=()=>{closeLegacy();error.textContent='';dialog.querySelector('[role=alert]').textContent='';if(!dialog.open)dialog.showModal();};
 dialog.querySelector('[data-answer=yes]').onclick=()=>{try{commit();dialog.close();}catch(e){dialog.querySelector('[role=alert]').textContent=e.message;}};
 dialog.querySelector('[data-answer=no]').onclick=()=>{try{fresh();dialog.close();}catch(e){dialog.querySelector('[role=alert]').textContent=e.message;}};
 const add=()=>{closeLegacy();error.textContent='';try{commit();}catch(e){error.textContent=e.message;}};
 // One action per click; stop the legacy facade placement dialog from also opening.
 const bind=(id,action)=>{const button=document.querySelector('#'+id);button.onclick=null;button.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();action();},true);};
 const addButton=document.querySelector('#add-facade');addButton.textContent='Добавить в Мой расчёт';bind('add-facade',add);
 for(const id of ['add-new','add-copy','add-mirror'])bind(id,add);
 const reset=document.querySelector('#desktop-reset-facade');reset.title='Начать новую конфигурацию зеркала';bind('desktop-reset-facade',ask);
 bind('desktop-new',ask);
 document.querySelector('#project-note').textContent='Одно зеркало — одно изделие. Добавленные зеркала находятся в «Моём расчёте».';
 render();
 return {snapshot:()=>copy(order),report(data){if(!order.length)throw Error('Сначала добавьте зеркало в «Мой расчёт».');return {...data,items:order.map(e=>copy(e.item)),mirrorOrder:copy(order)};}};
}
