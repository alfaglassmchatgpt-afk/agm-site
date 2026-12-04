(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AGMQuoteStore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const prefix='agm-quote-v1:', types=['material','mirror','facade','partition','door'];
 const clone=x=>JSON.parse(JSON.stringify(x));
 function groupFacades(items){
  const groups=[], matching=new Map();
  for(const item of items){
   const config=item.config||item.data?.config;
   let group;
   if(item.type==='facade'&&config&&Array.isArray(config.hinges)){
    const {origin,view,backdrop,quantity,...spec}=config;
    if(!Number.isInteger(quantity??1)||(quantity??1)<1||(quantity??1)>999)throw Error("Количество изделий: от 1 до 999");
    spec.hinges=[...spec.hinges].sort((a,b)=>a-b);
    const key=JSON.stringify(Object.keys(spec).sort().map(k=>[k,spec[k]]));
    group=matching.get(key);
    if(!group){group={...item,members:[]};matching.set(key,group);groups.push(group);}
    group.members.push(item);
   }else groups.push({...item,members:[item]});
  }
  for(const group of groups){
   const count=group.members.reduce((n,i)=>n+(i.type==='facade'?(i.config||i.data?.config)?.quantity??1:1),0);group.quantity=count;
   if(count>1){
    group.summary=/количество: \d+\b/i.test(group.summary)?group.summary.replace(/количество: \d+\b/i,'количество: '+count):group.summary+'\nКоличество: '+count+' шт.';
    group.errors=[...new Set(group.members.flatMap(i=>i.errors||[]))];
   }
  }
  return groups;
 }
 function create(storage,notify=()=>{}){
  const key=(type,id)=>prefix+type+':'+encodeURIComponent(id);
  function all(){
   const items=[];
   for(let n=0;n<storage.length;n++){
    const k=storage.key(n);if(!k.startsWith(prefix))continue;
    const value=JSON.parse(storage.getItem(k));
    if(value.version!==1||!types.includes(value.type)||typeof value.id!=='string')throw Error('Не удалось прочитать сохранённый расчёт. Не очищайте данные браузера.');
    if(value.flat && value.type==='material'){
      // Older flat-triplex drafts included manufacturing details in the customer summary.
      const publicText=text=>text.replace(/(Прозрачная EVA-плёнка), \d+ слоя/g,'$1')
        .replace(/(Сетка · (?:Латунь|Медь|Нержавейка)) между [^/\n]+?(?= \/|\n|$)/g,'$1');
      if(typeof value.summary==='string')value.summary=publicText(value.summary);
      if(typeof value.data?.note==='string')value.data.note=publicText(value.data.note);
    }
    items.push(value);
   }
   return items.sort((a,b)=>a.created-b.created||a.id.localeCompare(b.id));
  }
  function put(entry){
   if(!types.includes(entry.type)||!entry.id||typeof entry.summary!=='string'||!Array.isArray(entry.errors))throw Error('Некорректная позиция расчёта.');
   const k=key(entry.type,entry.id),old=storage.getItem(k);
   storage.setItem(k,JSON.stringify({...clone(entry),version:1,created:old?JSON.parse(old).created:Date.now()}));notify();
  }
  function remove(type,id){storage.removeItem(key(type,id));notify();}
  // Only write edited entries. Another page/tab cannot overwrite unrelated positions.
  function sync(entries,previous=[]){
   const before=new Map(previous.map(e=>[e.type+':'+e.id,e]));
   for(const e of entries)if(JSON.stringify(e)!==JSON.stringify(before.get(e.type+':'+e.id)))put(e);
   for(const e of previous)if(!entries.some(x=>x.type===e.type&&x.id===e.id))remove(e.type,e.id);
   return clone(entries);
  }
  function migrate(name,entries){
   const marker='agm-quote-migrated:'+name;if(storage.getItem(marker))return;
   const current=all();for(const entry of entries)if(!current.some(e=>e.type===entry.type&&e.id===entry.id))put(entry);
   storage.setItem(marker,'1');
  }
  function payload(){
   const items=all();if(!items.length)throw Error('Добавьте хотя бы одно изделие.');
   const invalid=items.find(i=>i.errors.length);if(invalid)throw Error(invalid.title+': '+invalid.errors[0]);
   return groupFacades(items).map(({type,title,summary,data})=>{
    const item={type,title,summary};
    if(type==='mirror' && data?.led && data.sketch)item.sketch=clone(data.sketch);
    if(type==='material' && data?.shelf){
     if(data.shelf.productKind==='mirror' && data.sketch)item.sketch=clone(data.sketch);
     item.shelf={productKind:data.shelf.productKind==='mirror'?'mirror':'shelf'};
     for(const key of ['shape','width','height','diameter','topWidth','radii','thickness','quantity'])item.shelf[key]=clone(data.shelf[key]);
    }
    if(type==='partition' && data?.shower){
     item.shower={};
     if(data.sketch)item.sketch=data.sketch;
     if(data.shower.assistance){item.shower={assistance:true};return item;}
     for(const key of ['layout','mode','opening','swing','width','height','depth','door','handle']){
      item.shower[key]=data.shower['ags-'+key];
     }
    }
    return item;
   });
  }
  return {all,put,remove,sync,migrate,payload};
 }
 return {create,prefix,types,groupFacades};
});
