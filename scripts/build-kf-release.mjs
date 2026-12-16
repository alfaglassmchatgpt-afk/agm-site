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
let app=replace(read(before+'app.js'),'./quote.js?v=20261204-no-numbers','./quote-kf.js?v=20261216');
app=replace(app,'connectFacadeQuote(project,confirmation,quote)','connectFacadeQuote(project,confirmation,quote,{explicitCart:!publicMirrorMode})');
app=app.replace('из «Моего расчёта»','из корзины');
app+="\nif(!publicMirrorMode){const {install}=await import('./facade-client.js?v=20261216-cart');install({project,validate,glasses,colors,profiles,assemblyLabel,quote,facadeEntry,activate,confirmation})}";
write(dir+'app-kf.js',app);
write(dir+'facade-client.js',replace(read('docs/drafts/facade-client/client.js'),'/preview-price','/wp-json/agm-facades/v1/price'));
const index=replace(replace(baseline,'app.js?v=20261207-mirror-prices','app-kf.js?v=20261216-cart'),'quote-ui.js?v=20261207-submit','quote-ui-kf.js?v=20261216');
write(dir+'index.html',replace(index,'Добавить в мой расчёт','Добавить в корзину'));
write('mu-plugins/agm-facade-retail.php',read(root+'agm-facade-retail.php'));
write('mu-plugins/agm-facade-pricing.php',read('src/mu-plugins/agm-facade-pricing.php'));
