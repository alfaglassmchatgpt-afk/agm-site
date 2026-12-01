// Archive each workspace before switching; write the archive first so failure cannot destroy it.
const common=['rf-mirror-order','agm-facade-editor-v1','alfa-desktop-meta','rf-pricing','rf-layout-numbers','rf-layout-links'];
const activeKey='rf-workspace-mode';
const allowed=new Set(['facades','framed-mirror']);
export function workspaceMode(storage){const mode=storage.getItem(activeKey);return allowed.has(mode)?mode:'facades';}
const keys=storage=>Object.keys(storage).filter(k=>common.includes(k)||k.startsWith('agm-quote-v1:'));
export function switchWorkspace(storage,next){
 if(!allowed.has(next))throw Error('Неизвестный режим расчёта.');
 const current=workspaceMode(storage);if(next===current)return false;
 const snapshot=Object.fromEntries(keys(storage).map(k=>[k,storage.getItem(k)]));
 const incoming=JSON.parse(storage.getItem('rf-workspace:'+next)||'{}');
 if(!incoming||Array.isArray(incoming)||typeof incoming!=='object'||Object.entries(incoming).some(([k,v])=>!(common.includes(k)||k.startsWith('agm-quote-v1:'))||typeof v!=='string'))throw Error('Повреждён черновик рабочего режима.');
 storage.setItem('rf-workspace:'+current,JSON.stringify(snapshot));
 try{for(const k of keys(storage))storage.removeItem(k);for(const [k,v] of Object.entries(incoming))storage.setItem(k,v);storage.setItem(activeKey,next);}
 catch(error){for(const k of keys(storage))storage.removeItem(k);for(const [k,v] of Object.entries(snapshot))storage.setItem(k,v);storage.setItem(activeKey,current);throw error;}
 return true;
}
