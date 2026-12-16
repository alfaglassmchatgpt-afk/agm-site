import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const root='.local/kf-release/',before=root+'before/',theme='themes/alfa-glass-home-2026/',dir=theme+'agm-aluminium-configurator/';
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r','').trim();
function replace(s,a,b){if(!s.includes(a))throw Error('Missing marker '+a);return s.replace(a,b)}
function write(p,s){const f=root+'publish/wp-content/'+p;fs.mkdirSync(f.slice(0,f.lastIndexOf('/')),{recursive:true});fs.writeFileSync(f,s+'\n')}
const baseline=read(root+'original/index.html');
const clean=s=>s.replace(/<link[^>]+(?:layout\.css|public-header\.css)[^>]*>/g,'');
if(clean(baseline)!==clean(read(before+'index.html')))throw Error('Index mismatch');
for(const f of ['quote.js','client-report.js']){
 const base=execFileSync('git',['show','0cccd8e:src/'+dir+f],{encoding:'utf8'}).replaceAll('\r','').trim();
 if(base!==read(before+f))throw Error('Check live '+f);
 write(dir+f.replace('.js','-kf.js'),read('src/'+dir+f));
}
const ui=replace(read(before+'quote-ui.js'),'client-report.js?v=20261204-mirror-cart','client-report-kf.js?v=20261216');
write(theme+'agm-configurator/quote-ui-kf.js',ui);
write(dir+'public-options.js',read('src/'+dir+'public-options.js'));
let app=replace(read(before+'app.js'),'./quote.js?v=20261204-no-numbers','./quote-kf.js?v=20261216-corners');
app=replace(app,"installPublicHardware} from './public-options.js?v=20261201-selection'","installPublicHardware,concealed} from './public-options.js?v=20261216-corners'");
app=replace(app,"if(p.series==='MF-20'){const x=(s.side==='left'?-1:1)*(w/2-30),y=(i===0?1:-1)*(h/2-12);box(42,18,9,x,y,-d-3,hm);return;}",`if(concealed(s)){
  const sign=s.side==='left'?-1:1,edge=sign*w/2,y=(i?-1:1)*(h/2-12);
  box(48,18,7,edge-sign*28,y,-d-3,hm);
  box(29,12,6,edge-sign*5,y,-d-9,hm);
  const pivot=new T.Mesh(new T.CylinderGeometry(6,6,19,24),hm);
  pivot.position.set(edge-sign*6,y,-d-9);model.add(pivot);return;
 }`);
app=replace(app,"function hingeFields(){if(profiles.find(p=>p.id===s.profile).series==='MF-20')","function hingeFields(){if(concealed(s))");
app=replace(app,'Две скрытые петли: сверху и снизу. Размеры присадки — по чертежу MODUS.','Две скрытые петли в верхнем и нижнем углах. Расположение показано условно на схеме и сзади.');
app=replace(app,"p.series==='MF-20'?s.hinges.map","concealed(s)?s.hinges.map");
app=replace(app,'<circle cx="${hx}" cy="${i?y+h-6:y+6}" r="7" fill="#087ca7"/>','<g transform="translate(${hx} ${i?y+h-6:y+6}) scale(${s.side===\'left\'?1:-1} 1)" fill="#087ca7" stroke="white" stroke-width="1.5"><rect x="-7" y="-6" width="30" height="12" rx="3"/><circle r="4"/></g>');
app=replace(app,'const v=baseValidate(c);',"const v=baseValidate(c);if(concealed(c))v.warnings=v.warnings.filter(t=>!t.startsWith('Петля близко')&&!t.startsWith('Количество и координаты'));");
app=replace(app,"s.hinge=defaultHinge(p);if(p.series==='MF-20')","if(concealed(s)){s.drillingType='auto';s.hinges=[100,s.h-100];}s.hinge=defaultHinge(p);if(p.series==='MF-20')");
app=replace(app,'connectFacadeQuote(project,confirmation,quote)','connectFacadeQuote(project,confirmation,quote,{explicitCart:!publicMirrorMode})');
app=app.replace('из «Моего расчёта»','из корзины');
const version='20261216-fast';
const client='./facade-client.js?v='+version;
const entry='app-kf-fast.js?v=20261216-mirror-fast';
// Start mirror modules alongside the catalogue. Keep them out of the facade path.
app=replace(app,'const catalogue=await fetch',`const mirrorModules=publicMirrorMode?Promise.all([
 import('./mirror-list.js?v=20261204-no-numbers'),
 import('./cozy-scenes.js?v=20261204'),
 import('./mirror-commerce.js?v=20261216-mirror-fast')
]):null;
const catalogue=await fetch`);
app=replace(app,"const {installMirrorList}=await import('./mirror-list.js?v=20261204-no-numbers');","const [{installMirrorList}]=await mirrorModules;");
app=replace(app,'scene.background=studioBackdrop();','if(!publicMirrorMode)scene.background=studioBackdrop();');
app=replace(app,'const env=studioEnvironment(renderer);scene.environment=env.texture;','if(!publicMirrorMode)scene.environment=studioEnvironment(renderer).texture;');

app=replace(app,'for(const [x,w,color] of','if(!publicMirrorMode)for(const [x,w,color] of');
// Load the panel stylesheet before layout and only import room scenes for mirrors.
const panelStart=app.indexOf("if(!window.alfaDesktop){const sheet=document.createElement('link')");
const panelEnd=app.indexOf('if(publicMirrorMode){const {installMirrorCommerce}',panelStart);
if(panelStart<0||panelEnd<0)throw Error('Check panel startup');
app=app.slice(0,panelStart)+`
import {installPublicPanels} from './model-panels.js?v=20261207-cart';
if(!window.alfaDesktop){
 if(publicMirrorMode){
  const [,{installCozyScenes}]=await mirrorModules;
  installCozyScenes({renderer,scene,reflectionGroup:coatingLights,light,fill,selectScene:kind=>{
   if(showPhotobox||showSampleCabinet)selectScene(kind);
   else invalidate();
  }});
 }
 installPublicPanels({state:s,update});fit();
}
`+app.slice(panelEnd);
app=replace(app,'const {installMirrorCommerce}=await import("./mirror-commerce.js?v=20261207-submit");','const [,,{installMirrorCommerce}]=await mirrorModules;');
write(dir+'mirror-commerce.js',read('src/'+dir+'mirror-commerce.js'));
app+="\nif(!publicMirrorMode){const {install}=await import('"+client+"');install({project,validate,glasses,colors,profiles,assemblyLabel,quote,facadeEntry,activate,confirmation})}";
app=replace(app,'renderer.setAnimationLoop(()=>{orbit.update();',`
let pendingFrame=0;
function invalidate(){
 if(!pendingFrame)pendingFrame=requestAnimationFrame(drawFrame);
}
function drawFrame(){
 pendingFrame=0;
 if(s.view==='drawing'||(publicMirrorMode&&!scene.environment))return;
 orbit.update();`);
app=replace(app,'renderer.render(scene,camera);});',`renderer.render(scene,camera);}
{
 orbit.addEventListener('change',invalidate);
 renderer.domElement.addEventListener('webglcontextrestored',invalidate);
 window.addEventListener('pageshow',invalidate);
 const previous=T.DefaultLoadingManager.onLoad;
 T.DefaultLoadingManager.onLoad=()=>{previous?.();invalidate()};
}`);
app=replace(app,'function build(){','function build(){invalidate();');
app=replace(app,'function fit(){','function fit(){invalidate();');
app=replace(app,'productGroup?.quaternion.copy(productRotation);','productGroup?.quaternion.copy(productRotation);invalidate();');
app=replace(app,'innerWidth>900?2:Math.min(devicePixelRatio,1.5)','Math.min(devicePixelRatio||1,innerWidth>900?2:1.5)');
app+="\ndocument.documentElement.classList.add('kf-ready');";
write(dir+'app-kf-fast.js',app);
write(dir+'facade-client.js',replace(read('docs/drafts/facade-client/client.js'),'/preview-price','/wp-json/agm-facades/v1/price'));
let index=replace(replace(baseline,'app.js?v=20261207-mirror-prices',entry),'quote-ui.js?v=20261207-submit','quote-ui-kf.js?v=20261216');
index=replace(index,'</script><style>',`</script>
<link rel="stylesheet" href="model-panels.css?v=20261204">
<link rel="modulepreload" href="${entry}">
<link rel="modulepreload" href="./vendor/three.module.js">
<link rel="modulepreload" href="${client}">
<link rel="preload" as="fetch" crossorigin href="./glass-catalog.json?v=20261207-mirrors">
<style>
.preview-card>.toolbar,.preview-card>.environment-panel{display:none!important}
html:not(.kf-ready) :is(.workspace,.project-bar,#quote-launcher){visibility:hidden!important;pointer-events:none}
.kf-ready #kf-loading{display:none}
#kf-loading{text-align:center;padding:24px;color:var(--ink)}
#kf-loading a{color:inherit}
</style><style>`);
index=replace(index,'<section class="project-bar"',`<div id="kf-loading" role="status">Загружаем конфигуратор…</div>
<script>setTimeout(()=>{if(!document.documentElement.classList.contains('kf-ready')){
 const msg=document.getElementById('kf-loading'),retry=document.createElement('a');
 retry.href=location.href;retry.textContent='Обновить страницу';
 msg.replaceChildren('Загрузка занимает больше времени, чем обычно. ',retry);
}},12000)</script><section class="project-bar"`);
write(dir+'index.html',replace(index,'Добавить в мой расчёт','Добавить в корзину'));
write('mu-plugins/agm-facade-retail.php',read(root+'agm-facade-retail.php'));
write('mu-plugins/agm-facade-pricing.php',read('src/mu-plugins/agm-facade-pricing.php'));
