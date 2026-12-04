import {hangerNote} from './mirror-rules.js';
const $=s=>document.querySelector(s);
let updateMirror;

export function installMirrorUI(s,update){
 updateMirror=update;
 document.body.classList.add('framed-mirror-mode');
 const centeredText=document.createElement('style');centeredText.textContent=".framed-mirror-mode main,.framed-mirror-mode main :is(section,.intro,.project-bar,.mirror-order-copy,.summary,.next-note,.hint,.model-note,.hud,.pill,h1,h2,h3,p,label,strong,small,button,input,select,a){text-align:center}";document.head.append(centeredText);
 $('#width').closest('section').classList.add('mirror-size-fields');
 const sizeStyle=document.createElement('style');sizeStyle.textContent=".framed-mirror-mode .settings .mirror-size-fields h2{text-align:center;color:var(--blue)}.framed-mirror-mode .settings .mirror-size-fields label{text-align:center;color:var(--ink);font-weight:700;font-size:13px}.framed-mirror-mode .settings .mirror-size-fields input{font-size:19px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums;border:2px solid var(--blue);background:var(--card);color:var(--ink);padding:10px 4px;box-shadow:0 2px 6px #087ca710;appearance:textfield;-moz-appearance:textfield}.framed-mirror-mode .mirror-size-fields input::-webkit-inner-spin-button,.framed-mirror-mode .mirror-size-fields input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}.framed-mirror-mode .mirror-size-fields p{text-align:center}";document.head.append(sizeStyle);
 const numberStyle=document.createElement('style');numberStyle.textContent='.framed-mirror-mode .view-display-options label:has(#layout-numbers),.framed-mirror-mode .facade-number-field{display:none}';document.head.append(numberStyle);
 const nav=document.createElement('nav');nav.className='mirror-return-links';nav.setAttribute('aria-label','Навигация конфигуратора зеркал');
 let returnTo='/';try{const key='agm-mirror-return-page';const ref=document.referrer?new URL(document.referrer):null;const eligible=u=>u.origin===location.origin&&!u.pathname.startsWith('/wp-admin')&&u.pathname!==location.pathname&&!u.pathname.includes('agm-aluminium-configurator');if(ref&&eligible(ref))sessionStorage.setItem(key,ref.pathname+ref.search+ref.hash);const saved=sessionStorage.getItem(key);if(saved){const url=new URL(saved,location.origin);if(eligible(url))returnTo=url.pathname+url.search+url.hash;}}catch{}
 const back=document.createElement('a');back.href=returnTo;back.textContent='← Назад';const mirrors=document.createElement('a');mirrors.href='/aluminium/zerkala/';mirrors.textContent='Зеркала в раме';nav.append(back,mirrors);$('.intro').prepend(nav);
 const style=document.createElement('style');style.textContent='.framed-mirror-mode main>.intro .mirror-return-links{align-self:flex-start;display:flex;flex-wrap:wrap;gap:12px 24px;text-align:left;font-size:13px}.mirror-return-links a{color:var(--blue);text-decoration:none}.mirror-return-links a:hover{text-decoration:underline}.mirror-return-links a:focus-visible{outline:2px solid currentColor;outline-offset:4px}';document.head.append(style);
 $('.next-note strong').textContent='Дальше — в «Корзину»';
 document.title='Конфигуратор зеркал в раме — АльфаГласс М';
 $('.brand').href='/aluminium/zerkala/';$('.brand small').textContent='ЗЕРКАЛА В АЛЮМИНИЕВОЙ РАМЕ';
 $('.intro h1').textContent='Конфигуратор зеркал';
 $('.intro .eyebrow').textContent='РАМА. ЗЕРКАЛО. ВАШИ РАЗМЕРЫ.';
 $('.intro h1 + p').textContent='Прямоугольные зеркала · MODUS MZ 01 / MZ 02 · зеркало 4 мм';
 $('#width').closest('section').querySelector('h2').textContent='Размеры зеркала с рамой';
 $('#glass-categories').closest('section').querySelector('h2').textContent='Зеркало';
 $('#hinge').closest('section').hidden=true;
 const panel=document.createElement('section');panel.id='mirror-mount-panel';
 panel.innerHTML='<h2>Обработка и крепление</h2><p>Резка, полированная кромка и защитная плёнка 80 мкм. Рама включает уплотнитель, уголки и винты.</p><p class="hint"></p><label class="check"><input id="mirror-wall-kit" type="checkbox">Комплект крепления на стену</label><p class="hint">2 дюбеля и 2 Г-образных шурупа-костыля.</p>';
 panel.querySelector('.hint').textContent=hangerNote;$('.settings').append(panel);
 $('#mirror-wall-kit').onchange=e=>{s.wallMountKit=e.target.checked;update();};
 $('#drawing').setAttribute('aria-label','Зеркало в раме, вид сзади с условными отверстиями под навесы');
 $('.model-note').textContent='Визуализация предварительная. Отверстия под навесы показаны условно с тыльной стороны.';
 $('footer span').textContent='3D-подбор зеркал в алюминиевой раме';
 for(const el of document.querySelectorAll('#glass-categories > *')){if(!['mirrors-toggle','mirrors-materials'].includes(el.id))el.style.setProperty('display','none','important');}
 for(const id of ['profile-series','handle-wrap','mf-handles-wrap','mask-wrap','sample-cabinet','kitchen-cabinet','add-mirror'])$('#'+id).style.setProperty('display','none','important');
 $('#add-mirror').parentElement.hidden=true;
 $('#manager-login')?.remove();
 const nameInput=$('#facade-name');nameInput.closest('label').firstChild.textContent='Назначение зеркала';nameInput.placeholder='Например: в прихожую';nameInput.setAttribute('list','mirror-purpose-hints');const hints=document.createElement('datalist');hints.id='mirror-purpose-hints';for(const text of ['в прихожую','в коридор','в ванную','в гардероб','в зал','в офис'])hints.append(new Option(text,text));document.body.append(hints);
 // Public terminology only; the shared project IDs and renderer stay unchanged.
 const walker=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){const n=walker.currentNode;if(n.parentElement.closest('script,style'))continue;n.textContent=n.textContent.replace(/Фасады/g,'Зеркала').replace(/Фасадов/g,'Зеркал').replace(/Фасада/g,'Зеркала').replace(/Фасад/g,'Зеркало').replace(/фасадов/g,'зеркал').replace(/фасада/g,'зеркала').replace(/фасады/g,'зеркала').replace(/фасад/g,'зеркало');}
}
export function refreshMirrorUI(s,project){
 const kit=$('#mirror-wall-kit');if(!kit)return;kit.checked=s.wallMountKit;
 const input=$('#facade-name');const current=project.current();const generated=!current.name||/^(?:Фасад|Зеркало) \d+$/.test(current.name)||current.name==='Без названия';if(document.activeElement!==input)input.value=generated?'':current.name;
 input.oninput=()=>{const item=project.current();item.name=input.value.trim()||'Зеркало '+(item.number||item.id.replace('facade-',''));updateMirror();};
 const words=t=>t.replace(/фасадов/g,'зеркал').replace(/фасады/g,'зеркала').replace(/фасадах/g,'зеркалах').replace(/фасада/g,'зеркала').replace(/фасад/g,'зеркало').replace(/Фасад/g,'Зеркало').replace(/Самостоятельный зеркало/g,'Самостоятельное зеркало').replace(/Новый зеркало/g,'Новое зеркало');
 for(const el of document.querySelectorAll('.project-bar,.layout-controls,.layout-add-form,.view-display-options,#confirmation-status')){const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const n=walker.currentNode;n.textContent=words(n.textContent);}}
 $('#add-facade').textContent='Добавить в Корзину';$('#send-project').disabled=false;$('#send-project').textContent='Добавить в Корзину';$('#project-note').textContent='';
 const mirrorOption=$('#layout-kind option[value="mirror"]');if(mirrorOption){mirrorOption.disabled=true;mirrorOption.hidden=true;}

 for(const id of ['handle-wrap','mf-handles-wrap','mask-wrap'])$('#'+id).style.setProperty('display','none','important');
 $('#summary-line').textContent=$('#color-name').textContent+' · '+$('#mirrors-toggle .category-title').textContent+' · 2 присадки под навесы';
 $('#kit-summary').textContent='Количество: '+(s.quantity||1)+' шт.';
 $('#gesture').textContent=s.view==='drawing'?'Вид сзади · отверстия под навесы показаны условно':'Навесы видны с тыльной стороны · вращайте модель';
 $('#confirmation-status').textContent='Добавьте выбранное зеркало в «Корзину». Количество задаётся в поле «Кол-во, шт.».';
}
