const assert=require('node:assert/strict');
(async()=>{const {FacadeProject,renameLinked}=await import('./bundle/agm-aluminium-configurator/project.js');const {addChecked,overlaps,placements}=await import('./layout.mjs');const {validateProject}=require('./domain.cjs');const defaults={w:350,h:600,side:'left',profile:'01',glass:'none',hinges:[]};const p=new FacadeProject(defaults);p.items[0].layout={x:0,y:0};p.current().name='Кухня';const add=(kind,dir)=>addChecked(p,p.add.bind(p),kind,dir);add('mirror','right');assert.deepEqual(p.items.map(i=>i.name),['Кухня','Кухня']);const sourcePair=p.items[0].pairId;add('copy','below');assert.equal(p.items.length,4);assert.equal(new Set(p.items.map(i=>i.linkId)).size,1);assert.notEqual(p.items[2].pairId,sourcePair);assert.equal(p.items[2].pairId,p.items[3].pairId);assert.equal(overlaps(p.items).length,0);p.update({...p.current().config,w:400,h:700});assert(p.items.every(i=>i.config.w===400&&i.config.h===700));assert.equal(overlaps(p.items).length,0);renameLinked(p,p.current(),'Шкаф');assert(p.items.every(i=>i.name==='Шкаф'));const data={format:'alfaglass-facade-project',schemaVersion:1,items:p.items,nextId:p.nextId};const restored=validateProject(JSON.parse(JSON.stringify(data)));assert.equal(new Set(restored.items.map(i=>i.linkId)).size,1);const before=JSON.stringify(p.items),next=p.nextId;assert.throws(()=>add('copy','below'),/2 фасадов/);assert.equal(JSON.stringify(p.items),before);assert.equal(p.nextId,next);
for(const direction of ['left','right','above']){const q=new FacadeProject(defaults);q.items[0].layout={x:0,y:0};q.current().name='Кухня';addChecked(q,q.add.bind(q),'mirror','right');addChecked(q,q.add.bind(q),'copy',direction);assert.equal(q.items.length,4);assert.equal(overlaps(q.items).length,0);}
const orphan=new FacadeProject(defaults);orphan.items[0].layout={x:0,y:0};orphan.current().name='Кухня';addChecked(orphan,orphan.add.bind(orphan),'mirror','right');orphan.remove();const original=orphan.current();const independent=addChecked(orphan,orphan.add.bind(orphan),'copy','right');assert.equal(independent.name,'Кухня');assert.equal(independent.pairId,null);assert(!independent.linkId);orphan.update({...independent.config,w:420});assert.equal(original.config.w,350);assert.equal(independent.config.w,420);orphan.undoRemove();assert.equal(orphan.items.length,3);assert(original.pairId);assert(!independent.linkId);console.log('PASS linked names, whole-pair copies in four directions, synchronized sizing, save, rollback');})();

(async()=>{const {FacadeProject}=await import('./bundle/agm-aluminium-configurator/project.js');const {addChecked,placements}=await import('./layout.mjs');for(const direction of ['right','left','above','below']){const p=new FacadeProject({w:350,h:600,side:'left',profile:'01',glass:'none',hinges:[]});p.items[0].layout={x:0,y:0};addChecked(p,p.add.bind(p),'mirror','right');addChecked(p,p.add.bind(p),'copy',direction);const r=[...placements(p.items).values()];if(direction==='right'){assert.deepEqual(r.map(x=>x.x),[0,353,706,1059]);addChecked(p,p.add.bind(p),'copy','right');assert.deepEqual([...placements(p.items).values()].map(x=>x.x),[0,353,706,1059,1412,1765]);}if(direction==='left')assert.deepEqual(r.map(x=>x.x),[0,353,-353,-706]);if(direction==='above'||direction==='below'){assert.equal(Math.abs(r[2].y),603);assert.equal(r[2].y,r[3].y);assert.equal(Math.abs(r[2].x-r[3].x),353);}}console.log('PASS exact 3 mm spacing for pair copies and repeated right copies');})();

(async()=>{
 const {FacadeProject,numberFacades}=await import('./bundle/agm-aluminium-configurator/project.js');
 const {render}=await import('./bundle/agm-aluminium-configurator/desktop-reports.mjs');
 const {addChecked,setFacadeNumber}=await import('./layout.mjs');
 for(const direction of ['below','above','left','right']){
  const p=new FacadeProject({profile:'01',w:350,h:600,color:'00',glass:'none',hinge:'none',hinges:[],side:'left',reed:'vertical'});
  addChecked(p,p.add.bind(p),'mirror',direction);
  assert.deepEqual(p.items.map(i=>i.name),['Фасад 1','Фасад 2']);
  setFacadeNumber(p,p.current(),9);
  p.current().name='Правая створка Фасад 1';
  numberFacades(p.items);
  assert.equal(p.current().name,'Фасад 9');
  for(const kind of ['client','production']){
   const html=render({items:p.items,meta:{}},kind);
   assert.ok(html.includes('Фасад 1')&&html.includes('Фасад 9'));
   assert.doesNotMatch(html,/(левая|правая) створка/i);
  }
 }
 console.log('PASS numbered panels and reports');
})();
