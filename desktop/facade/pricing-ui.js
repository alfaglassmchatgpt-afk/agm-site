import {profileOrderHtml} from './profile-order.mjs';
import {itemQuantity} from './quantity.mjs';
import {isMirrorConfig,mirrorChoices} from './mirror-mode.mjs';
import {restoreSessionRate,saveSessionRate} from './session-rate.mjs';
import {facadeNumber} from './layout.mjs';
import {edgeTypes,edgeType,syncLinkedFillings} from './filling.mjs';
import {profiles} from './data.js';
import {drillingTypes} from './drilling.mjs';
import {splitFacadeRows,rowsTable,wholeRubles} from './pricing-view.mjs';
import {refreshGlassPrices,fillMissingGlassMappings} from './glass-prices.mjs';
import {estimate} from './estimate.mjs';
const fillingText=(rows,hasGlass,valid)=>!hasGlass?'Стоимость наполнения: 0 ₽':!valid||rows.some(r=>!r.excluded&&r.sum==null)?'Стоимость наполнения: требуется уточнение цены':('Стоимость наполнения: '+(Math.round(rows.reduce((n,r)=>n+(r.excluded?0:r.sum||0),0))).toLocaleString('ru-RU')+' ₽');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

async function askFields(title,fields){
 const d=document.createElement('dialog');d.className='rf-price-dialog';d.innerHTML='<form><h2>'+esc(title)+'</h2>'+fields.map(f=>'<label>'+esc(f.label)+'<input name="'+f.key+'" type="'+(f.type||'text')+'" '+(f.type==='number'?'min="0" step="any"':'')+' value="'+esc(f.value??'')+'" required></label>').join('')+'<button type="submit">Добавить</button><button type="button" data-cancel>Отмена</button></form>';document.body.append(d);d.showModal();
 return new Promise(resolve=>{const finish=value=>{d.close();d.remove();resolve(value);};d.querySelector('[data-cancel]').onclick=()=>finish(null);d.oncancel=e=>{e.preventDefault();finish(null);};d.querySelector('form').onsubmit=e=>{e.preventDefault();finish(Object.fromEntries(new FormData(e.target)));};});
}

export async function installPricing(project,onMachining){
 let catalog=await window.alfaDesktop.prices();
 const section=document.createElement('section');section.className='rf-pricing';document.querySelector('main').append(section);
 if(!catalog){section.textContent='Прайс не подключён. Добавьте локальный каталог в раздел pricing пользовательских данных РФ.';return {snapshot:()=>null};}
 let saved=JSON.parse(localStorage.getItem('rf-pricing')||'null');
 if(saved?.catalog)catalog=fillMissingGlassMappings(saved.catalog,catalog);
 let settings=saved?.settings||{date:new Date().toLocaleDateString('en-CA'),rate:null,fxExtra:catalog.rules.fxExtra,kerf:4,trim:50,grips:{},stocks:{},extraRows:[]},overrides=saved?.overrides||{},choices=saved?.choices||{};
 const today=()=>new Date().toLocaleDateString('en-CA');let rateDay=today();restoreSessionRate(sessionStorage,rateDay,settings,!!saved?.settings);
 let orderNavigation=null;
 let selected=project.activeId||project.items[0].id;const openBlocks={frame:false,filling:false,settings:false};
 let result=null;const persist=()=>localStorage.setItem('rf-pricing',JSON.stringify({settings,overrides,choices,catalog}));
 const options=(list,value)=>'<option value="">Выберите позицию</option>'+list.map(x=>'<option value="'+esc(x.id||x.code)+'" '+((x.id||x.code)===value?'selected':'')+'>'+esc(x.name)+'</option>').join('');
 const fillingTotal=document.createElement('p');fillingTotal.id='rf-filling-total';fillingTotal.setAttribute('aria-live','polite');document.querySelector('#glass-selected').after(fillingTotal);
 const edgeControl=document.createElement('label');edgeControl.id='rf-edge-control';edgeControl.innerHTML='Обработка кромки<select id="rf-filling-edge"></select><small id="rf-edge-warning" role="alert"></small>';fillingTotal.before(edgeControl);
 const edgeSelect=edgeControl.querySelector('select');
 edgeSelect.onchange=()=>{syncLinkedFillings(project.items,choices,overrides,{id:project.activeId,key:'edge',value:edgeSelect.value});persist();render();};
 const machining=document.querySelector('#hinge').closest('section');machining.querySelector('h2').textContent='Присадки';document.querySelector('#hinge').closest('label').style.setProperty('display','none','important');document.querySelector('#custom-hinge-wrap').style.display='none';
 const drillControl=document.createElement('label');drillControl.innerHTML='Под какую петлю<select id="rf-drilling-type"></select>';machining.querySelector('h2').after(drillControl);
 const hingesPanel=document.createElement('section');hingesPanel.innerHTML='<h2>Петли</h2><label>Комплектация<select id="rf-hinge-product"></select></label><label>Количество петель<input id="rf-hinge-quantity" type="number" min="0" max="100" step="1"></label>';machining.after(hingesPanel);if(isMirrorConfig(project.current().config)){machining.hidden=true;hingesPanel.hidden=true;machining.style.display='none';hingesPanel.style.display='none';}
 function sideControls(){const item=project.current(),c=choices[item.id]||{};
 edgeControl.hidden=item.config.glass==='none';const edge=edgeType(c.edge);
 edgeSelect.innerHTML=(edge===null?'<option value="" disabled>Выберите обработку</option>':'')+edgeTypes.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('');edgeSelect.value=edge??'';
 edgeControl.querySelector('small').textContent=edge===null?'Ранее выбрана другая обработка. Выберите один из четырёх вариантов.':'';
document.querySelector('#rf-drilling-type').innerHTML='<option value="auto">По сохранённой конфигурации</option><option value="none">Без присадок</option>'+drillingTypes.filter(t=>t.id!=='suspension').map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('');document.querySelector('#rf-drilling-type').value=c.drillingType||(item.config.hinges.length?'auto':'none');
 const auto=item.config.hinge==='mf20'?'hinge-7':item.config.hinge==='mzf'?'hinge-23':item.config.hinges.length?'':'none';const chosen=c.hinge??auto;
 document.querySelector('#rf-hinge-product').innerHTML=options([{id:'none',name:'Без петель'},...catalog.items.filter(x=>x.id.startsWith('hinge-')&&/^Петл|^SALICE|^Blum.*петл/i.test(x.name))],chosen);
 document.querySelector('#rf-hinge-quantity').value=chosen==='none'?0:c.hingeQuantity??item.config.hinges.length;document.querySelector('#rf-hinge-quantity').disabled=chosen==='none';}
 document.querySelector('#rf-drilling-type').onchange=e=>{const id=project.activeId;choices[id]||={};choices[id].drillingType=e.target.value;if(choices[id].hinge===undefined&&!project.current().config.hinges.length)choices[id].hinge='none';onMachining(e.target.value);const current=project.current();const peers=current.linkId?project.items.filter(i=>i.linkId===current.linkId):[current];for(const i of peers){choices[i.id]||={};choices[i.id].drillingType=e.target.value;choices[i.id].drillingQuantity=i.config.hinges.length;delete overrides[i.id+':drilling'];}persist();render();};
 document.querySelector('#count').addEventListener('change',()=>{const current=project.current();for(const i of project.items.filter(i=>i.id===current.id||(current.linkId&&i.linkId===current.linkId))){choices[i.id]||={};choices[i.id].drillingQuantity=i.config.hinges.length;}persist();render();});
 document.querySelector('#rf-hinge-product').onchange=e=>{const id=project.activeId;choices[id]||={};choices[id].hinge=e.target.value;if(e.target.value!=='none'&&!(choices[id].hingeQuantity>0))choices[id].hingeQuantity=project.current().config.hinges.length||2;delete overrides[id+':hinges'];persist();render();};
 document.querySelector('#rf-hinge-quantity').onchange=e=>{const n=Number(e.target.value);if(!Number.isInteger(n)||n<0||n>100){sideControls();return;}choices[project.activeId]||={};choices[project.activeId].hingeQuantity=n;persist();render();};
 document.addEventListener('rf-facade-activated',()=>sideControls());
 function facadeBlocks(){
  const i=project.items.find(i=>i.id===selected);if(!i)return '';const c=choices[i.id]||{},parts=splitFacadeRows(result,project.items,selected);
  const selector=(label,key,list,value)=>'<label>'+label+'<select data-choice="'+key+'">'+options(list,value)+'</select></label>';
  const sizeControls=[['sizeMarkup','Применять наценки'],['smallAreaFactor','Материал ×2 при площади менее 0,3 м²'],['sizeWide','Ширина более 1000 мм'],['sizeLong','Высота более 2500 мм']].map(([key,label])=>'<label class="rf-size-option"><input data-choice="'+key+'" type="checkbox" '+(c[key]!==false?'checked':'')+'> '+label+'</label>').join('');
  const fill=i.config.glass!=='none'?sizeControls:'<p>Без наполнения.</p>';
  const facadeRows=[...parts.frame,...parts.filling],subtotal=facadeRows.reduce((n,r)=>n+(r.sum||0),0),complete=!!result&&facadeRows.every(r=>r.excluded||r.sum!=null);
  const hardware=parts.frame.filter(r=>r.id.startsWith('profile:')||/:(corner|seal|hinges|wall-kit)$/.test(r.id));const hardwareText=hardware.some(r=>!r.excluded&&r.sum==null)?'Комплектующие фасада: требуется уточнение цены':'Ориентировочная стоимость комплектующих фасада: '+(Math.round(hardware.reduce((n,r)=>n+(r.excluded?0:r.sum||0),0))).toLocaleString('ru-RU')+' ₽';
  return '<div data-facade="'+esc(i.id)+'"><details data-price-block="frame" '+(openBlocks.frame?'open':'')+'><summary>РАМА</summary><div class="rf-price-selectors"></div>'+rowsTable(parts.frame)+'<p class="rf-hardware-total">'+esc(hardwareText)+'</p><small>Профиль, уголки с винтами, уплотнитель и выбранные петли. Без наполнения и работ.</small></details><details data-price-block="filling" '+(openBlocks.filling?'open':'')+'><summary>НАПОЛНЕНИЕ</summary><div class="rf-price-selectors">'+fill+'</div>'+rowsTable(parts.filling)+'<p class="rf-filling-subtotal">'+esc(fillingText(parts.filling,i.config.glass!=="none",!!result))+'</p></details><p class="rf-facade-total">'+(complete?'Стоимость выбранного фасада: ':'Известные позиции выбранного фасада: ')+(Math.round(subtotal)).toLocaleString('ru-RU')+' ₽</p></div>';
 }
 const missingRate=()=>!Number.isFinite(settings.rate)||settings.rate<=0;
 function focusRate(){const input=document.querySelector('#rf-usd-rate');if(!input)return;input.scrollIntoView({behavior:'smooth',block:'center'});input.focus({preventScroll:true});input.select();}
 let rendering=false;
 let signature='',timer,waiting=false;
 const projectKey=()=>JSON.stringify([project.activeId,project.items]);
 function render(){if(rendering)return;rendering=true;try{
  if(rateDay!==today()){rateDay=today();settings.rate=null;saveSessionRate(sessionStorage,rateDay,settings.date,null);}
  if(orderNavigation)selected=project.activeId;
  if(!project.items.some(i=>i.id===selected))selected=project.activeId||project.items[0].id;
  for(const i of project.items){const c=choices[i.id]=isMirrorConfig(i.config)?mirrorChoices(choices[i.id]):choices[i.id]||{};delete c.glass;
   if(c.glassFor!==undefined&&c.glassFor!==i.config.glass){delete c.glass;for(const name of ['glass','film','cutting','edge','bond'])delete overrides[i.id+':'+name];}
   if(c.hingeFor!==undefined&&c.hingeFor!==i.config.hinge){delete c.specialDrilling;delete overrides[i.id+':drilling'];}
   if(!isMirrorConfig(i.config)&&c.adviceCount!==i.config.hinges.length){if(c.adviceCount!==undefined){c.drillingQuantity=i.config.hinges.length;if(!i.config.hingeCountManual&&c.hinge&&c.hinge!=='none')c.hingeQuantity=i.config.hinges.length;}c.adviceCount=i.config.hinges.length;}
   c.glassFor=i.config.glass;c.hingeFor=i.config.hinge;
  }
  syncLinkedFillings(project.items,choices,overrides);
  for(const i of project.items)choices[i.id].edge??='blunted';
  sideControls();
  let error='';try{result=estimate(project.items,catalog,settings,overrides,choices);}catch(e){result=null;error=e.message;}
  const currentFill=splitFacadeRows(result,project.items,project.activeId).filling;fillingTotal.textContent=fillingText(currentFill,project.current().config.glass!=='none',!!result);
  section.innerHTML='<h2>Стоимость заказа и раскрой</h2><p>Прайс '+esc(catalog.revision)+' · цены с НДС. Курс ЦБ вводится на дату покупки; надбавка и скидки применяются автоматически.</p><div class="rf-price-settings"><label>Дата покупки<input data-setting="date" type="date" value="'+esc(settings.date)+'"></label><div class="rf-rate-field"><div class="rf-rate-heading"><label for="rf-usd-rate">Курс ЦБ</label><span class="rf-rate-info" tabindex="0" aria-label="Примечание о курсе">i<span id="rf-rate-help" role="tooltip">Введите курс доллара на дату покупки. Без надбавки 6% — она учтётся автоматически.</span></span><a href="https://www.cbr.ru/currency_base/daily/" data-cbr aria-label="Узнать курс на сайте ЦБ РФ">ЦБ ↗</a></div><input id="rf-usd-rate" aria-describedby="rf-rate-help" aria-invalid="'+missingRate()+'" data-setting="rate" type="number" min="0.01" step="0.0001" value="'+(settings.rate||'')+'"></div><label>Пропил, мм<input data-setting="kerf" type="number" min="0" value="'+settings.kerf+'"></label><label>Торцовка с каждого конца, мм<input data-setting="trim" type="number" min="0" value="'+settings.trim+'"></label><button data-action="refresh">Пересчитать</button><button data-action="glass-refresh">Обновить прайс стекла / зеркал</button><button data-action="catalog">Открыть локальные прайсы</button></div><p>Пропил и торцовка перенесены из прежней ведомости; проверьте производственные нормы. Для хлыстов 2850 мм торцовка по умолчанию 0.</p>'+
  '<div class="rf-facade-heading"><button data-action="previous" aria-label="Предыдущий фасад">←</button><select data-facade-select aria-label="Фасад для расчёта">'+(orderNavigation?orderNavigation.items():project.items).map(i=>'<option value="'+esc(i.id)+'" '+(i.id===selected?'selected':'')+'>'+esc(orderNavigation?i.name:'Фасад '+facadeNumber(i))+'</option>').join('')+'</select><button data-action="next" aria-label="Следующий фасад">→</button></div>'+facadeBlocks()+
  (error?'<p role="alert">'+esc(error)+'</p>':'')+(result?'<p>'+result.warnings.map(esc).join('<br>')+'</p><h3>'+(result.complete?(isMirrorConfig(project.current().config)?'Итого по текущему зеркалу: ':'Итого по заказу: ')+wholeRubles(result.total).toLocaleString('ru-RU')+' ₽':'Расчёт не завершён. Сумма известных строк: '+wholeRubles(result.known).toLocaleString('ru-RU')+' ₽')+'</h3><p>Ручные цены сохраняются только в этом заказе. После изменения размеров цена за единицу сохраняется, сумма пересчитывается.</p>'+profileOrderHtml(result.plans,isMirrorConfig(project.current().config)?'Профиль для текущего зеркала с учётом количества':'Профиль для заказа — всего')+'<details><summary>Технические настройки профиля — хлысты и схема распила</summary>'+result.plans.map(p=>'<fieldset data-group="'+esc(p.key)+'"><legend>'+esc(p.article+' · '+p.color)+'</legend><button data-stock>Добавить закупочную длину</button>'+(!p.complete?'<p>'+esc(p.error)+'</p>':'<p>'+p.bars.map(b=>esc(b.length+' мм: '+b.parts.map(x=>x.length+' мм ('+x.owner+')').join(', ')+'; остаток '+b.remaining+' мм'+(b.start!=null?'; начало детали от торца '+b.start+' мм':''))).join('<br>')+'</p>')+(p.single?catalog.items.filter(x=>x.article===p.article&&x.color===p.color&&x.length).map(x=>'<label>Центр заводского хвата '+x.length+' мм от начала хлыста<input data-grip="'+esc(x.id)+'" type="number" min="0" value="'+(settings.grips?.[x.id]??'')+'"></label>').join(''):'')+'</fieldset>').join('')+'</details>':'')+(result?rowsTable(result.rows.filter(r=>r.id.startsWith('extra:'))):'')+'<button data-action="extra">Добавить комплектующую / работу</button>';
  if(isMirrorConfig(project.current().config)){section.querySelector('[data-price-block=frame] summary').textContent='РАМА';for(const o of section.querySelectorAll('[data-facade-select] option'))o.textContent=o.textContent.replace('Фасад ','Зеркало ');section.querySelector('.rf-hardware-total').textContent=section.querySelector('.rf-hardware-total').textContent.replace('фасада','рамы');section.querySelector('.rf-facade-total').textContent=section.querySelector('.rf-facade-total').textContent.replaceAll('фасада','зеркала');}
  if(isMirrorConfig(project.current().config)&&orderNavigation?.summary){const order=orderNavigation.summary(result,choices,overrides),quantity=itemQuantity(project.current().config),money=value=>value==null?'Расчёт не завершён':Math.round(value).toLocaleString('ru-RU')+' ₽';const total=section.querySelector('.rf-facade-total');total.outerHTML='<div class="rf-mirror-totals"><p>Количество выбранного зеркала: <strong data-selected-count>'+quantity+' шт.</strong></p><div class="rf-current-price"><p>Стоимость выбранного зеркала <small>(за '+quantity+' шт.)</small>: <strong data-selected-price>'+money(result?.complete?result.total:null)+'</strong></p><button type="button" data-action="mirror-add" '+(order.added?'disabled':'')+'>'+(order.added?'Добавлено':'Добавить')+'</button></div><p>Всего количество добавленных в расчёт зеркал: <strong data-order-count>'+order.quantity+' шт.</strong></p><p>Итого стоимость добавленных зеркал: <strong data-order-price>'+money(order.total)+'</strong></p></div>';section.querySelector('h3')?.remove();}
  const rateField=section.querySelector('.rf-rate-field');
  document.querySelector('.desktop-client-meta .rf-rate-field')?.remove();
  document.querySelector('.desktop-client-meta').append(rateField);
  rateField.onchange=e=>{settings.rate=Number(e.target.value);rateDay=today();saveSessionRate(sessionStorage,rateDay,settings.date,settings.rate);persist();render();};
  rateField.onclick=async e=>{if(!e.target.closest('[data-cbr]'))return;e.preventDefault();try{await window.alfaDesktop.cbr();}catch(err){alert('Не удалось открыть сайт ЦБ РФ: '+err.message);}};
  const settingsControls=section.querySelector('.rf-price-settings'),settingsNote=settingsControls.nextElementSibling;
  const settingsPanel=document.createElement('details');settingsPanel.className='rf-settings-panel';settingsPanel.dataset.priceBlock='settings';settingsPanel.open=!!openBlocks.settings;settingsPanel.innerHTML='<summary>Настройки расчёта и прайсы</summary>';settingsPanel.append(settingsControls,settingsNote);section.append(settingsPanel);
 }finally{rendering=false;signature=projectKey();waiting=false;}}
 section.addEventListener('toggle',e=>{if(e.target.dataset.priceBlock)openBlocks[e.target.dataset.priceBlock]=e.target.open;},true);
 section.onchange=e=>{const t=e.target;if(t.hasAttribute('data-facade-select')){if(orderNavigation){orderNavigation.open(t.value);render();return;}selected=t.value;render();return;}if(t.dataset.setting){if(t.dataset.setting==='date'&&t.value!==settings.date){settings.rate=null;saveSessionRate(sessionStorage,today(),t.value,null);}settings[t.dataset.setting]=t.type==='number'?Number(t.value):t.value;}
  if(t.dataset.choice){if(t.type==='number'&&!t.checkValidity()){t.reportValidity();return;}const id=t.closest('[data-facade]').dataset.facade;choices[id]||={};if(t.dataset.choice==='smallAreaFactor'||t.dataset.choice.startsWith('size'))delete overrides[id+':glass'];if(t.dataset.choice==='drillingType')delete overrides[id+':drilling'];choices[id][t.dataset.choice]=t.type==='checkbox'?t.checked:t.type==='number'?(t.value===''?undefined:Number(t.value)):t.value;if(['glass','edge'].includes(t.dataset.choice))syncLinkedFillings(project.items,choices,overrides,{id,key:t.dataset.choice,value:t.value});}
  if(t.hasAttribute('data-price')){const id=t.closest('[data-row]').dataset.row;overrides[id]={...overrides[id],price:t.value===''?null:wholeRubles(Number(t.value))};}
  if(t.hasAttribute('data-exclude')){const id=t.closest('[data-row]').dataset.row;overrides[id]={...overrides[id],excluded:t.checked};}
  if(t.dataset.grip){settings.grips||={};settings.grips[t.dataset.grip]=t.value===''?undefined:Number(t.value);}
  persist();render();};
 section.onclick=async e=>{if(e.target.closest('[data-cbr]')){e.preventDefault();try{await window.alfaDesktop.cbr();}catch(err){alert('Не удалось открыть сайт ЦБ РФ: '+err.message);}return;}const t=e.target.closest('button');if(!t)return;if(t.dataset.action==='refresh'&&missingRate()){render();focusRate();return;}
  if(t.dataset.action==='mirror-add'){orderNavigation?.addCurrent();return;}
  if(t.dataset.action==='previous'||t.dataset.action==='next'){const items=orderNavigation?orderNavigation.items():project.items;const index=items.findIndex(i=>i.id===selected);const id=items[(index+(t.dataset.action==='next'?1:items.length-1))%items.length].id;if(orderNavigation)orderNavigation.open(id);else selected=id;render();return;}
  if(t.hasAttribute('data-reset'))delete overrides[t.closest('[data-row]').dataset.row];
  if(t.dataset.action==='glass-refresh'){try{const latest=await window.alfaDesktop.prices();catalog=refreshGlassPrices(catalog,latest);}catch(e){alert(e.message);return;}}
  if(t.dataset.action==='catalog')await window.alfaDesktop.priceFolder();
  if(t.dataset.action==='extra'){const v=await askFields('Комплектующая / работа',[{key:'name',label:'Название'},{key:'quantity',label:'Количество',type:'number',value:1},{key:'unit',label:'Единица',value:'шт.'},{key:'price',label:'Конечная цена за единицу, ₽',type:'number',value:0}]);if(!v)return;const quantity=Number(v.quantity),price=Number(v.price);if(!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(price)||price<0)return;settings.extraRows.push({id:'extra:'+crypto.randomUUID(),name:v.name,quantity,price,unit:v.unit});}
  if(t.hasAttribute('data-stock')){const key=t.closest('[data-group]').dataset.group,[article,color]=key.split('|'),single=result.plans.find(x=>x.key===key)?.single;
   const v=await askFields('Закупочная длина '+article,[{key:'length',label:'Длина доступного хлыста, мм',type:'number'},{key:'usd',label:'Цена хлыста USD до скидки',type:'number'},...(single?[{key:'gripCenter',label:'Центр заводского хвата от начала хлыста, мм',type:'number'}]:[])]);if(!v)return;const length=Number(v.length),usd=Number(v.usd);if(!Number.isFinite(length)||length<=0||!Number.isFinite(usd)||usd<=0)return;settings.stocks[key]||=catalog.items.filter(x=>x.article===article&&x.color===color&&x.length);settings.stocks[key].push({id:crypto.randomUUID(),article,color,length,usd,gripCenter:single?Number(v.gripCenter):undefined});}
  persist();render();};
 function refreshChanged(){
  if(section.contains(document.activeElement)||document.activeElement?.id==='rf-usd-rate'){waiting=true;return}
  waiting=false;
  if(rateDay!==today()||projectKey()!==signature)render();
 }
 function schedule(){clearTimeout(timer);timer=setTimeout(refreshChanged,100)}
 for(const name of ['agm-model-updated','rf-facade-activated','rf-order-day-changed'])document.addEventListener(name,schedule);
 document.addEventListener('focusout',()=>{if(waiting)schedule()});
 document.querySelector('#facade-name').addEventListener('input',schedule);
 window.addEventListener('focus',schedule);
 render();if(missingRate())requestAnimationFrame(focusRate);
 return {resetOrder(){choices={};overrides={};settings.extraRows=[];persist();},setOrderNavigation(value){orderNavigation=value;render();},refresh(){render();},restoreFacade(id,savedChoices,savedOverrides){if(savedChoices){choices[id]=structuredClone(savedChoices);for(const key of Object.keys(overrides))if(key.startsWith(id+':')||key.startsWith('profile:'))delete overrides[key];Object.assign(overrides,structuredClone(savedOverrides||{}));persist();render();}},show(){if(missingRate())focusRate();else section.scrollIntoView({behavior:'smooth'});},resetFacade(id){delete choices[id];for(const key of Object.keys(overrides))if(key.startsWith(id+':'))delete overrides[key];persist();render();},snapshot(){render();return {enabled:true,settings:structuredClone(settings),overrides:structuredClone(overrides),choices:structuredClone(choices),catalog:structuredClone(catalog),result};}};
}
