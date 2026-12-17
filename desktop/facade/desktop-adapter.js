import {syncFacadeSeal} from './filling.mjs';
import {installQuantity} from './quantity.mjs';
import {installMirrorOrder,mirrorOrderKey} from './mirror-order.js';
import {applyHingeAdvice,hingeAdvice} from './hinge-advice.mjs';
import {installMirrorUI} from './mirror-ui.js';
import {switchWorkspace} from './workspace-mode.mjs';
import {drillingTypes} from './drilling.mjs';
import {hingeOptions} from './data.js';
import {installPricing} from './pricing-ui.js';
export async function installDesktop({project,state,activate,update,validate,facadeEntry,controls,catalogue}){
 const retired=['tonirovannoe-steklo-blue__standard','flutelite-s__standard','krepi__bronze','flutes-moru-bronze__standard','flutes-moru-grey__standard','raywall__standard','zerkalo-gezella__standard','moru-dark-grey__standard','moru-dark-grey-mat__standard','steklo-lacobel__standard','steklo-matelak__standard','tonirovannoe-v-masse-steklo-moru__standard'];
 for(const id of retired)document.querySelectorAll('[data-glass="'+id+'"]').forEach(button=>button.remove());
 const extras={sealColor:state.productKind==='framed-mirror'?'Прозрачный':'Уточнить',sealExtra:0,extraWork:''};Object.assign(project.defaults,extras);for(const item of project.items){item.config={...extras,...item.config};syncFacadeSeal(item.config);}syncFacadeSeal(project.defaults);Object.assign(state,project.current().config);
 document.addEventListener('click',e=>{const a=e.target.closest('a');if(a){e.preventDefault();if(/modus|pdf/i.test(a.href))window.alfaDesktop.catalog();}});
 const api=window.alfaDesktop,$=s=>document.querySelector(s),status=t=>$('#desktop-status').textContent=t;
 const metadata=document.createElement('div');metadata.className='desktop-client-meta';metadata.innerHTML='<label>Имя/Заказчик<input id="desktop-customer" maxlength="180"></label><label>Моб. тел<input id="desktop-phone" type="tel" maxlength="40"></label><label>Источник заказа<input id="desktop-source" maxlength="180"></label><label>Дата заказа<input id="desktop-order-date" type="date" readonly></label><details class="desktop-meta-comment"><summary>Комментарий к проекту</summary><label>Комментарий<input id="desktop-comment" maxlength="1000"></label></details>';
 const intro=$('main>.intro');intro.after(metadata);metadata.after(metadata.querySelector('.desktop-meta-comment'));
 const header=$('body>header');header.classList.add('desktop-intro-header');
 const title=intro.querySelector('h1');title.textContent='Конфигуратор фасадов';
 const brand=header.querySelector('.brand'),pill=header.querySelector('.pill'),theme=$('#theme');
 brand.querySelector('small')?.remove();pill.textContent='Рабочее место менеджера';
 header.replaceChildren(brand,title,pill,theme);intro.replaceChildren(header);
 $('#desktop-catalog')?.remove();document.querySelectorAll('a[href*="fasadnye-profili"]').forEach(a=>a.remove());
 let meta=JSON.parse(localStorage.getItem('alfa-desktop-meta')||'{}');
 function syncOrderDate(){const today=new Date();const date=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');if(meta.orderDate!==date){meta.orderDate=date;document.dispatchEvent(new Event('rf-order-day-changed'));localStorage.setItem('alfa-desktop-meta',JSON.stringify(meta));}if($('#desktop-order-date').value!==date)$('#desktop-order-date').value=date;}
 syncOrderDate();setInterval(syncOrderDate,1000);window.addEventListener('focus',syncOrderDate);document.addEventListener('visibilitychange',syncOrderDate);
 for(const [id,key] of [['customer','customer'],['phone','phone'],['source','source'],['order-date','orderDate'],['comment','comment']])$('#desktop-'+id).value=meta[key]||'';
 localStorage.setItem('alfa-desktop-meta',JSON.stringify(meta));
 metadata.oninput=()=>{meta={...meta,customer:$('#desktop-customer').value,phone:$('#desktop-phone').value,source:$('#desktop-source').value,comment:$('#desktop-comment').value};localStorage.setItem('alfa-desktop-meta',JSON.stringify(meta));};
 $('#desktop-comment').oninput=metadata.oninput;
 const components=document.createElement('section');components.className='desktop-components';components.innerHTML='<h2>Уплотнитель</h2><label>Цвет уплотнителя<select id="seal-color"><option>Уточнить</option><option>Чёрный</option><option>Серый</option><option>Прозрачный</option></select></label>';
 $('aside').append(components);
 document.addEventListener('rf-facade-activated',()=>sync());
 if(state.productKind!=='framed-mirror')$('#seal-color').options[0].label='Авто по цвету профиля';
 function sync(){const c=project.current().config;$('#seal-color').value=c.sealColor||'Уточнить';}
 document.addEventListener('rf-before-update',()=>{
  syncFacadeSeal(state);
  $('#seal-color').value=state.sealColor;
 });
 components.oninput=()=>{const value=$('#seal-color').value;Object.assign(state,{sealColor:value,sealAuto:value==='Уточнить'});update();};
 $('#facade-select').addEventListener('change',sync);for(const id of ['add-new','add-copy','add-mirror','remove-facade','undo-remove'])$('#'+id).addEventListener('click',sync);sync();
 const oldPricing=JSON.parse(localStorage.getItem('rf-pricing')||'null'),oldChoices=oldPricing?.choices||{};for(const item of project.items){if(item.config.gripAt==null&&Number.isInteger(oldChoices[item.id]?.gripAt))item.config.gripAt=oldChoices[item.id].gripAt;if(oldChoices[item.id])delete oldChoices[item.id].gripAt;}if(oldPricing)localStorage.setItem('rf-pricing',JSON.stringify(oldPricing));Object.assign(state,project.current().config);controls();update();
 let drilling='auto';
 const adviceBox=document.createElement('div');adviceBox.className='rf-hinge-advice-box';adviceBox.innerHTML='<label><input id="rf-hinge-auto" type="checkbox"> Рекомендовать количество петель</label><label>Полная масса фасада, кг (если известна)<input id="rf-hinge-weight" type="number" min="0" step="0.1"></label><small id="rf-hinge-advice" role="status"></small>';$('#count').closest('label').parentElement.after(adviceBox);
 function adviceSync(){drilling=state.hingeAdviceDrilling||'auto';adviceBox.hidden=state.productKind==='framed-mirror';$('#rf-hinge-auto').checked=!state.hingeCountManual;if(document.activeElement!==$('#rf-hinge-weight'))$('#rf-hinge-weight').value=state.hingeFullWeight||'';$('#rf-hinge-advice').textContent=hingeAdvice(state,drilling).text;}
 document.addEventListener('rf-before-update',()=>{drilling=state.hingeAdviceDrilling||'auto';if(applyHingeAdvice(state,drilling))controls();adviceSync();});
 $('#count').addEventListener('change',()=>{state.hingeCountManual=true;},true);
 $('#rf-hinge-auto').onchange=e=>{state.hingeCountManual=!e.target.checked;update();};
 $('#rf-hinge-weight').onchange=e=>{state.hingeFullWeight=Math.max(0,Number(e.target.value)||0);update();};
 document.addEventListener('rf-facade-activated',adviceSync);
 const pricing=await installPricing(project,type=>{state.hingeAdviceDrilling=type;if(type==='auto'){update();return;}if(type==='none'){state.hinge='none';state.hinges=[];}else{if(!state.hinges.length)state.hinges=[100,state.h-100];const desired=type==='mf20'?'mf20':type==='cup35'?'cup':type==='blum'?'blum':'custom';state.hinge=hingeOptions(state).includes(desired)?desired:'custom';state.customHinge=drillingTypes.find(x=>x.id===type)?.name||'';}controls();update();});$('#desktop-pricing').onclick=()=>pricing.show?.();
 adviceSync();
 const clearMirror=document.querySelector('[data-glass="zerkalo-osvetlyonnoe__standard"]');
 if(clearMirror)clearMirror.parentElement.prepend(clearMirror);
 installMirrorUI({project,state,update,catalogue});
 installQuantity({project,state,update});
 const reset=document.createElement('button');reset.id='desktop-reset-facade';reset.type='button';reset.textContent='Начать сначала';reset.title='Сбросить настройки и имя выбранного фасада';$('#add-facade').before(reset);
 const startOver=()=>{if(!confirm('Начать сначала? Все фасады, имена, связи и настройки текущего расчёта будут сброшены. Курс и дата покупки в текущей сессии сохранятся. Сохранённые файлы проектов и прайсы останутся.'))return;for(const key of Object.keys(localStorage))if(key.startsWith('agm-quote-v1:')||['agm-facade-editor-v1','alfa-desktop-meta','rf-pricing','rf-layout-numbers','rf-layout-links'].includes(key))localStorage.removeItem(key);location.reload();};
 reset.title='Вернуть весь конфигуратор в стартовое состояние';reset.onclick=startOver;

 const resetClient=()=>{meta={};for(const id of ['customer','phone','source','comment'])$('#desktop-'+id).value='';syncOrderDate();};
 const mirrorOrder=installMirrorOrder({project,state,activate,update,validate,pricing,resetClient});
 const payload=()=>{syncOrderDate();return ({format:'alfaglass-facade-project',schemaVersion:1,appVersion:'0.1.78',catalogRevision:'MODUS-63-72',pricing:pricing.snapshot(),mirrorOrder:mirrorOrder?.snapshot(),meta,items:structuredClone(project.items),activeId:project.activeId,nextId:project.nextId});};
 async function run(fn){try{status('');await fn();}catch(e){status(e.message);}}
 $('#desktop-save').onclick=()=>run(async()=>{project.update(state);const r=await api.save(payload());status(r?'Проект сохранён: '+r:'Сохранение отменено.');});
 $('#export').onclick=$('#desktop-save').onclick;
 $('#desktop-open').onclick=()=>run(async()=>{if(!confirm('Открыть другой проект? Сохраните текущий в файл перед заменой.'))return;const data=await api.open();if(!data)return;for(const i of data.items){if(!i.config||!i.id)throw Error('Повреждённый проект');}switchWorkspace(localStorage,data.items[0]?.config.productKind==='framed-mirror'?'framed-mirror':'facades');localStorage.removeItem('agm-facade-editor-v1');for(const key of Object.keys(localStorage))if(key.startsWith('agm-quote-v1:'))localStorage.removeItem(key);localStorage.setItem('agm-facade-editor-v1',JSON.stringify({...data,signature:null}));localStorage.setItem(mirrorOrderKey,JSON.stringify(data.mirrorOrder||[]));localStorage.setItem('alfa-desktop-meta',JSON.stringify(data.meta||{}));if(data.pricing?.enabled)localStorage.setItem('rf-pricing',JSON.stringify(data.pricing));else localStorage.removeItem('rf-pricing');location.reload();});
 const newDialog=document.createElement('dialog');newDialog.id='desktop-new-dialog';newDialog.className='rf-price-dialog';newDialog.innerHTML='<h2>Сохранить проект?</h2><p>После закрытия текущего проекта начнётся новый расчёт с пустыми контактными данными.</p><p role="alert"></p><button type="button" data-save-project>Да</button><button type="button" data-discard-project>Нет</button>';document.body.append(newDialog);
 const clearProject=()=>{for(const key of Object.keys(localStorage))if(key.startsWith('agm-quote-v1:')||['agm-facade-editor-v1','alfa-desktop-meta','rf-pricing','rf-layout-numbers','rf-layout-links',mirrorOrderKey].includes(key))localStorage.removeItem(key);location.reload();};
 $('#desktop-new').onclick=()=>{newDialog.querySelector('[role=alert]').textContent='';if(!newDialog.open)newDialog.showModal();};
 newDialog.querySelector('[data-discard-project]').onclick=clearProject;
 newDialog.querySelector('[data-save-project]').onclick=async()=>{const buttons=[...newDialog.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);try{project.update(state);const saved=await api.save(payload());if(saved)clearProject();else newDialog.close();}catch(e){newDialog.querySelector('[role=alert]').textContent=e.message;}finally{buttons.forEach(b=>b.disabled=false);}};
 async function report(kind){if(mirrorOrder){await api.report(mirrorOrder.report(payload()),kind);status('Документ по сохранённым зеркалам открыт.');return;}project.update(state);const errors=project.items.flatMap(i=>validate(i.config).errors.map(e=>i.name+': '+e));if(errors.length)throw Error(errors.join('\n'));await api.report(payload(),kind);status('Документ открыт. Доступны печать и сохранение PDF.');}
 $('#desktop-client').onclick=()=>run(()=>report('client'));$('#desktop-production').onclick=()=>run(()=>report('production'));$('#send-project').onclick=$('#desktop-client').onclick;
 $('#desktop-update').onclick=()=>api.updates();
 status('Офлайн-версия 0.1.78 · проекты сохраняются на вашем компьютере · расчёт по локальным прайсам');
}
