// Public mirror list: order entries and unfinished drafts, one item in the scene.
export function installMirrorList({project,quote,activate,newMirror}){
 const key='agm-public-mirror-list-drafts-v1';
 const drafts=new Map(JSON.parse(localStorage.getItem(key)||'[]').map(i=>[i.id,i]));
 const section=document.createElement('section');section.className='mirror-order-list';
 section.setAttribute('aria-label','Зеркала в расчёте');
 const heading=document.createElement('h2');heading.textContent='Мой расчёт — зеркала';
 const rows=document.createElement('div');section.append(heading,rows);
 document.querySelector('.project-bar').before(section);
 const style=document.createElement('style');style.textContent='.mirror-order-list{padding:14px 18px;border-bottom:1px solid var(--line,#ccd5da)}.mirror-order-list h2{font-size:16px;margin:0 0 10px}.mirror-order-row{display:flex;align-items:center;gap:12px;padding:8px 0;border-top:1px solid var(--line,#ccd5da)}.mirror-order-row[aria-current=true]{border-left:3px solid var(--blue,#007eaf);padding-left:10px}.mirror-order-copy{flex:1;min-width:0}.mirror-order-copy strong,.mirror-order-copy small{display:block;overflow-wrap:anywhere}.mirror-order-copy small{font-size:12px;opacity:.8;margin-top:3px}.mirror-order-actions{display:flex;gap:10px;flex-shrink:0}.mirror-order-actions button{padding:7px 10px;font-size:12px}@media(max-width:600px){.mirror-order-row{flex-wrap:wrap}.mirror-order-actions{width:100%}}';document.head.append(style);
 const saved=()=>quote.store.all().filter(e=>e.type==='facade'&&e.data?.config?.productKind==='framed-mirror');
 const persist=()=>localStorage.setItem(key,JSON.stringify([...drafts.values()]));
 function remember(){
  const item=project.current(),entry=saved().find(e=>e.data.id===item.id);
  if(!entry||JSON.stringify(entry.data)!==JSON.stringify(item))drafts.set(item.id,structuredClone(item));
  else drafts.delete(item.id);
  persist();
 }
 function render(){
  const entries=saved(),items=new Map(entries.map(e=>[e.data.id,{item:e.data,status:'В моём расчёте'}]));
  for(const item of drafts.values())items.set(item.id,{item,status:items.has(item.id)?'Изменения не добавлены':'Рассчитывается'});
  const active=project.current();if(!items.has(active.id))items.set(active.id,{item:active,status:'Рассчитывается'});
  rows.replaceChildren();
  for(const {item,status} of items.values()){
   const row=document.createElement('div');row.className='mirror-order-row';row.setAttribute('aria-current',String(item.id===active.id));
   const copy=document.createElement('div');copy.className='mirror-order-copy';
   const title=document.createElement('strong');title.textContent=(item.name||('Зеркало '+(item.number||item.id))).replace(/^Фасад /,'Зеркало ');
   const detail=document.createElement('small');detail.textContent=item.config.w+' × '+item.config.h+' мм · '+(item.config.quantity||1)+' шт. · '+status;
   copy.append(title,detail);const actions=document.createElement('div');actions.className='mirror-order-actions';
   const open=document.createElement('button');open.type='button';open.textContent=item.id===active.id?'Открыто':'Открыть';open.disabled=item.id===active.id;
   open.onclick=()=>{remember();project.items=[structuredClone(item)];project.activeId=item.id;project.removals=[];activate(item.id);};
   const remove=document.createElement('button');remove.type='button';remove.textContent='Удалить';
   remove.onclick=()=>{drafts.delete(item.id);persist();quote.store.remove('facade','framed-mirror:'+item.id);if(project.activeId===item.id)newMirror();else refresh();};
   actions.append(open,remove);row.append(copy,actions);rows.append(row);
  }
 }
 function refresh(){
  const entries=saved(),item=project.current();
  if(!entries.some(e=>e.data.id===item.id)){
   const number=1+Math.max(0,...entries.map(e=>Number(e.data.number)||Number(e.data.id.replace('facade-',''))||0));
   if(item.number!==number){
    item.number=number;
    if(!item.name||/^(?:Фасад|Зеркало) \d+$/.test(item.name))item.name='Зеркало '+number;
    activate(item.id);return;
   }
  }
  remember();render();
 }
 document.addEventListener('agm-model-updated',refresh);
 document.addEventListener('agm:quote-change',render);
 document.addEventListener('agm-mirror-added',()=>{drafts.delete(project.activeId);persist();render();});
 project.nextId=Math.max(project.nextId,...[...drafts.values()].map(i=>(Number(i.id.replace('facade-',''))||0)+1));
 refresh();
}
