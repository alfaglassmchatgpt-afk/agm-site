import {hangerNote} from './mirror-rules.js';
const $=s=>document.querySelector(s);
export function installMirrorUI(s,update){
 document.body.classList.add('framed-mirror-mode');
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
 $('#facade-name').placeholder='Например: зеркало в прихожей';
 // Public terminology only; the shared project IDs and renderer stay unchanged.
 const walker=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){const n=walker.currentNode;if(n.parentElement.closest('script,style'))continue;n.textContent=n.textContent.replace(/Фасады/g,'Зеркала').replace(/Фасадов/g,'Зеркал').replace(/Фасада/g,'Зеркала').replace(/Фасад/g,'Зеркало').replace(/фасадов/g,'зеркал').replace(/фасада/g,'зеркала').replace(/фасады/g,'зеркала').replace(/фасад/g,'зеркало');}
}
export function refreshMirrorUI(s,project){
 const kit=$('#mirror-wall-kit');if(!kit)return;kit.checked=s.wallMountKit;
 const words=t=>t.replace(/фасадов/g,'зеркал').replace(/фасады/g,'зеркала').replace(/фасадах/g,'зеркалах').replace(/фасада/g,'зеркала').replace(/фасад/g,'зеркало').replace(/Фасад/g,'Зеркало').replace(/Самостоятельный зеркало/g,'Самостоятельное зеркало').replace(/Новый зеркало/g,'Новое зеркало');
 for(const el of document.querySelectorAll('.project-bar,.layout-controls,.layout-add-form,.view-display-options,#confirmation-status')){const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const n=walker.currentNode;n.textContent=words(n.textContent);}}
 const mirrorOption=$('#layout-kind option[value="mirror"]');if(mirrorOption){mirrorOption.disabled=true;mirrorOption.hidden=true;}

 for(const id of ['handle-wrap','mf-handles-wrap','mask-wrap'])$('#'+id).style.setProperty('display','none','important');
 $('#summary-line').textContent=$('#color-name').textContent+' · '+$('#mirrors-toggle .category-title').textContent+' · 2 присадки под навесы';
 $('#kit-summary').textContent='Зеркал в проекте: '+project.items.length+'. Выбрано: '+project.current().name.replace(/^Фасад(?= |$)/,'Зеркало')+'.';
 $('#gesture').textContent=s.view==='drawing'?'Вид сзади · отверстия под навесы показаны условно':'Навесы видны с тыльной стороны · вращайте модель';
 $('#confirmation-status').textContent=$('#confirmation-status').textContent.replace(/фасады/g,'зеркала').replace(/фасадах/g,'зеркалах');
}
