import {workspaceMode,switchWorkspace} from './workspace-mode.mjs';
import {hangerNote} from './mirror-mode.mjs';
export function installMirrorUI({project,state,update,catalogue}){
 const mode=workspaceMode(localStorage),mirror=mode==='framed-mirror';
 const label=document.createElement('label');label.className='rf-workspace-selector';label.textContent='Режим расчёта ';
 const select=document.createElement('select');select.id='rf-workspace-mode';
 for(const [value,text] of [['facades','Фасады'],['framed-mirror','Зеркала в раме']]){const o=new Option(text,value);select.add(o);}select.value=mode;label.append(select);
 document.querySelector('.desktop-client-meta').before(label);
 select.onchange=()=>{try{project.update(state);update();switchWorkspace(localStorage,select.value);location.reload();}catch(e){select.value=mode;alert(e.message);}};
 if(!mirror)return;
 document.body.classList.add('rf-mirror-mode');document.querySelector('.desktop-tools strong').firstChild.textContent='Зеркала в раме';document.querySelector('.model-note').textContent='Сечения по каталогу. Отверстия под навесы показаны условно.';document.querySelector('#drawing').setAttribute('aria-label','Зеркало в раме: вид сзади с условными отверстиями под навесы');document.querySelector('h1').textContent='Конфигуратор зеркал в раме';
 document.querySelector('#add-facade').textContent='Добавить зеркало';
 document.querySelector('#add-title').textContent='Добавить зеркало';
 document.querySelector('#sample-cabinet').hidden=true;document.querySelector('#kitchen-cabinet').hidden=true;
 const allowed=document.querySelectorAll('[data-glass]');
 // Metadata comes from the same public catalogue as the shared renderer.
 {const ids=new Set(catalogue.items.filter(m=>m.mirror&&m.id!=='zerkalo-gezella__standard').map(m=>m.id));for(const b of allowed)if(!ids.has(b.dataset.glass))b.remove();for(const list of document.querySelectorAll('[id$="-materials"]'))if(!list.querySelector('[data-glass]'))document.querySelector('#'+list.id.replace('-materials','-toggle'))?.setAttribute('hidden','');}
 const section=document.createElement('section');section.className='rf-mirror-mounts';section.innerHTML='<h2>Крепление зеркала</h2><p>'+hangerNote+'</p><label><input id="rf-wall-kit" type="checkbox"> Комплект крепления на стену</label><small>Дюбель — 2 шт.; костыль — 2 шт.; саморез — 2 шт. Комплект — 200 ₽. Цену можно изменить в расчёте.</small>';
 document.querySelector('.desktop-components').after(section);
 const checkbox=section.querySelector('input');const sync=()=>{checkbox.checked=!!project.current().config.wallMountKit;};sync();document.addEventListener('rf-facade-activated',sync);
 checkbox.onchange=()=>{state.wallMountKit=checkbox.checked;update();};
}
