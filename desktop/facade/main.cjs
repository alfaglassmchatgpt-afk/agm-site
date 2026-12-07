const {app,BrowserWindow,Menu,MenuItem,dialog,ipcMain,protocol,net,shell,session}=require('electron');
const fs=require('node:fs/promises'),path=require('node:path'),{pathToFileURL}=require('node:url'),{validateProject,MAX}=require('./domain.cjs');
const bundle=path.join(__dirname,'bundle');let main,reportModule;const reports=new Map();
protocol.registerSchemesAsPrivileged([{scheme:'alfa',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
app.setPath('userData',!app.isPackaged&&process.env.RF_AGM_TEST_DATA?path.resolve(process.env.RF_AGM_TEST_DATA):path.join(app.getPath('appData'),'ALFAGLASS Facades'));
app.setName('РФ АГМ');
const linuxSource = () => path.join(app.getPath('userData'), 'shared-source.json');
async function linuxPrices(select = false) {
 if(process.platform !== 'linux') return;
 let root;
 if(!select) { try { root=JSON.parse(await fs.readFile(linuxSource(),'utf8')).root; } catch(error) { if(error.code!=='ENOENT') throw error; } }
 if(!root) {
  const choice=await dialog.showOpenDialog(main,{title:'Выберите общую папку РФ с прайсами (Program / Resources или release.json)',properties:['openDirectory']});
  if(choice.canceled) return false;
  root=choice.filePaths[0];
 }
 await require('./linux-prices.cjs').syncSharedPrices(root,app.getPath('userData'));
 await fs.writeFile(linuxSource(),JSON.stringify({root}));
 return true;
}
const entry='alfa://app/agm-aluminium-configurator/index.html';
function options(){return {width:1450,height:950,backgroundColor:'#102c3b',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}};}
function protect(w){w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('alfa://app/'))e.preventDefault();});}
function trusted(e){if(e.sender!==main.webContents||e.senderFrame!==main.webContents.mainFrame||!e.senderFrame.url.startsWith(entry))throw Error('Недопустимый вызов');}
async function checked(data){validateProject(data);await reportModule.check(data);return data;}
async function documentWindow(html,title){const id=crypto.randomUUID();reports.set(id,html);const w=new BrowserWindow({...options(),title,backgroundColor:'#ffffff',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});protect(w);w.on('closed',()=>reports.delete(id));await w.loadURL('alfa://app/report/'+id);return w;}
app.whenReady().then(async()=>{
 reportModule=await import(pathToFileURL(path.join(bundle,'agm-aluminium-configurator/desktop-reports.mjs')).href);
 protocol.handle('alfa',async req=>{try{const u=new URL(req.url);if(u.host!=='app')return new Response('',{status:403});if(u.pathname.startsWith('/report/'))return new Response(reports.get(u.pathname.slice(8))||'',{headers:{'content-type':'text/html;charset=utf-8','Content-Security-Policy':"default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'"}});const file=path.resolve(bundle,'.'+decodeURIComponent(u.pathname));if(!file.startsWith(bundle+path.sep))return new Response('',{status:403});const bytes=await fs.readFile(file);const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf'};const h=new Headers({'content-type':mime[path.extname(file)]||'application/octet-stream'});h.set('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'");return new Response(bytes,{status:200,headers:h});}catch{return new Response('Файл не найден',{status:404});}});
 session.defaultSession.setPermissionRequestHandler((w,p,cb)=>cb(false));session.defaultSession.webRequest.onBeforeRequest((d,cb)=>cb({cancel:!d.url.startsWith('alfa://app/')&&!d.url.startsWith('devtools:')&&!d.url.startsWith('data:')&&!d.url.startsWith('blob:')}));
 main=new BrowserWindow(options());protect(main);
 Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'Файл',submenu:[{label:'Сохранить документ в PDF',click:async()=>{const w=BrowserWindow.getFocusedWindow();if(!w||w===main){dialog.showMessageBox(main,{message:'Сначала откройте документ «Для клиента» или «Для производства».'});return;}const r=await dialog.showSaveDialog(w,{defaultPath:'ALFAGLASS.pdf',filters:[{name:'PDF',extensions:['pdf']}]});if(!r.canceled){const bytes=await w.webContents.printToPDF({printBackground:true,preferCSSPageSize:true});await fs.writeFile(r.filePath,bytes);}}},{label:'Печать документа',accelerator:'CmdOrCtrl+P',click:()=>{const w=BrowserWindow.getFocusedWindow();if(w&&w!==main)w.webContents.print({printBackground:true});}},{type:'separator'},{role:'quit',label:'Выход'}]},{label:'Вид',submenu:[{role:'resetZoom',label:'Масштаб 100%'},{role:'zoomIn',label:'Увеличить'},{role:'zoomOut',label:'Уменьшить'}]}]));
 ipcMain.handle('project:save',async(e,data)=>{trusted(e);validateProject(data);const r=await dialog.showSaveDialog(main,{defaultPath:'Фасады.alfa-facades',filters:[{name:'Проект ALFAGLASS',extensions:['alfa-facades']}]});if(r.canceled)return null;const tmp=r.filePath+'.tmp';await fs.writeFile(tmp,JSON.stringify(data,null,2),'utf8');await fs.rename(tmp,r.filePath);return path.basename(r.filePath);});
 ipcMain.handle('project:open',async e=>{trusted(e);const r=await dialog.showOpenDialog(main,{properties:['openFile'],filters:[{name:'Проект ALFAGLASS',extensions:['alfa-facades']}]});if(r.canceled)return null;const p=r.filePaths[0];if((await fs.stat(p)).size>MAX)throw Error('Слишком большой файл');const d=validateProject(JSON.parse(await fs.readFile(p,'utf8')));return d;});
 ipcMain.handle('project:report',async(e,data,kind)=>{trusted(e);if(!['client','production'].includes(kind))throw Error('Неизвестный документ');await checked(data);await documentWindow(reportModule.render(data,kind),kind==='client'?'Для клиента':'Для производства');return true;});
 ipcMain.handle('pricing:load',async e=>{trusted(e);try{const folder=path.join(app.getPath('userData'),'pricing');const d=JSON.parse(await fs.readFile(path.join(folder,'catalog.json'),'utf8'));const latest=path.join(app.getPath('appData'),'ALFAGLASS Prices/price-revisions/current.json');try{d.glass=JSON.parse(await fs.readFile(latest,'utf8'));}catch{}if(d.schemaVersion!==1||!Array.isArray(d.items)||!d.rules||!d.glass?.items)throw Error('Некорректный локальный прайс');return d;}catch(e){if(e.code==='ENOENT')return null;throw e;}});
 ipcMain.handle('pricing:folder',async e=>{trusted(e);const folder=path.join(app.getPath('userData'),'pricing');await fs.mkdir(folder,{recursive:true});return shell.openPath(folder);});
 ipcMain.handle('currency:cbr',async e=>{trusted(e);return shell.openExternal('https://www.cbr.ru/currency_base/daily/');});
 ipcMain.handle('catalog:open',async e=>{trusted(e);const target=path.join(app.getPath('userData'),'MODUS-facades.pdf');await fs.copyFile(path.join(bundle,'modus.pdf'),target);return shell.openPath(target);});
 ipcMain.handle('updates:info',async e=>{trusted(e);return dialog.showMessageBox(main,{type:'info',title:'Обновления',message:'РФ АГМ '+app.getVersion(),detail:'Новая версия устанавливается поверх текущей тем же установщиком. Проекты в файлах и локальный черновик сохраняются. Автоматический канал обновлений ещё не подключён. Прайс и нормы каталога имеют отдельные версии; закупочные прайсы хранятся только локально. Курс на дату покупки задаётся менеджером.'});});
 if(process.platform==='linux') {
  Menu.getApplicationMenu().items[0].submenu.append(new MenuItem({label:'Общая папка прайсов…',click:async()=>{
   try { if(await linuxPrices(true)) await dialog.showMessageBox(main,{message:'Прайсы подключены',detail:'Для открытого проекта нажмите «Обновить прайс стекла / зеркал». Сохранённые расчёты автоматически не пересчитываются.'}); }
   catch(error) { await dialog.showMessageBox(main,{type:'error',message:'Не удалось подключить прайсы',detail:error.message}); }
  }}));
  try { await linuxPrices(); } catch(error) { await dialog.showMessageBox(main,{type:'warning',message:'Общая папка прайсов недоступна',detail:'Будет использована последняя локальная копия. Подключение можно изменить в меню «Файл → Общая папка прайсов».\n'+error.message}); }
 }
 await main.loadURL(entry);
});
app.on('window-all-closed',()=>app.quit());
