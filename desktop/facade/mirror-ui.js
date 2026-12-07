import {profiles,colors,orderProfileLabel} from './data.js';
import {workspaceMode,switchWorkspace} from './workspace-mode.mjs';
import {hangerNote} from './mirror-mode.mjs';
export function installMirrorUI({project,state,update,catalogue}){
 const mode=workspaceMode(localStorage),mirror=mode==='framed-mirror';
 const label=document.createElement('label');label.className='rf-workspace-selector';label.textContent='СЧИТАЕМ: ';
 const select=document.createElement('select');select.id='rf-workspace-mode';
 for(const [value,text] of [['facades','Фасады'],['framed-mirror','Зеркала в раме']]){const o=new Option(text,value);select.add(o);}select.value=mode;label.append(select);
 document.querySelector('.desktop-client-meta').before(label);
 select.onchange=()=>{try{project.update(state);update();switchWorkspace(localStorage,select.value);location.reload();}catch(e){select.value=mode;alert(e.message);}};
 if(!mirror)return;
 const facts=document.querySelector('.facts');facts.classList.add('rf-mirror-facts');facts.innerHTML='<div><small>Профиль</small><strong id="fact-profile"></strong></div><div><small>Цвет профиля</small><strong id="fact-color"></strong></div><div><small>Наполнение</small><strong id="fact-glass"></strong></div><div><small>Размер, Ш × В</small><strong id="fact-limit"></strong></div>';
 const summary=()=>{const p=profiles.find(p=>p.id===state.profile);document.querySelector('#fact-profile').textContent='MODUS '+orderProfileLabel(p,state.handle);document.querySelector('#fact-color').textContent=colors[state.color][0];document.querySelector('#fact-glass').textContent=catalogue.items.find(m=>m.id===state.glass)?.title||'Без наполнения';document.querySelector('#fact-limit').textContent=state.w+' × '+state.h+' мм';};document.addEventListener('rf-mirror-updated',summary);summary();
 for(const [id,key,max] of [['width','w',2000],['height','h',3200]]){const input=document.querySelector('#'+id);input.min='200';input.max=String(max);input.step='1';const original=input.oninput;input.oninput=e=>{const n=Number(input.value);if(Number.isInteger(n)&&n>=200&&n<=max){input.setCustomValidity('');original(e);}else input.setCustomValidity('Введите целое число от 200 до '+max+' мм');};input.onchange=()=>{if(!input.checkValidity()){input.value=String(state[key]);input.setCustomValidity('');}};}
 document.querySelector('#profile-details').addEventListener('click',()=>{for(const paragraph of document.querySelectorAll('#detail-body p'))if(paragraph.textContent.includes('Рекомендуемые максимальные размеры'))paragraph.textContent=paragraph.textContent.split('Минимальный размер')[0];});
 document.body.classList.add('rf-mirror-mode');document.querySelector('.desktop-tools strong').firstChild.textContent='Зеркала в раме';document.querySelector('.model-note').textContent='Сечения по каталогу. Отверстия под навесы показаны условно.';document.querySelector('#drawing').setAttribute('aria-label','Зеркало в раме: вид сзади с условными отверстиями под навесы');document.querySelector('h1').textContent='Конфигуратор зеркал в раме';
 document.querySelector('#add-facade').textContent='Добавить зеркало';
 document.querySelector('#add-title').textContent='Добавить зеркало';
 document.querySelector('#sample-cabinet').hidden=true;document.querySelector('#kitchen-cabinet').hidden=true;
 const allowed=document.querySelectorAll('[data-glass]');
 // Metadata comes from the same public catalogue as the shared renderer.
 {const ids=new Set(catalogue.items.filter(m=>m.mirror&&m.id!=='zerkalo-gezella__standard').map(m=>m.id));for(const b of allowed)if(!ids.has(b.dataset.glass))b.remove();for(const list of document.querySelectorAll('[id$="-materials"]'))if(!list.querySelector('[data-glass]'))document.querySelector('#'+list.id.replace('-materials','-toggle'))?.setAttribute('hidden','');}
 const section=document.createElement('section');section.className='rf-mirror-mounts';section.innerHTML='<h2>Крепление зеркала</h2><p>'+hangerNote+'</p><label><input id="rf-wall-kit" type="checkbox"> Комплект крепления на стену</label><small>Дюбель — 2 шт.; Г-образный шуруп-костыль — 2 шт. Комплект — 250 ₽. Цену можно изменить в расчёте.</small>';
 document.querySelector('.desktop-components').after(section);
 const checkbox=section.querySelector('input');const sync=()=>{checkbox.checked=!!project.current().config.wallMountKit;};sync();document.addEventListener('rf-facade-activated',sync);
 checkbox.onchange=()=>{state.wallMountKit=checkbox.checked;update();};
}
