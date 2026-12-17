import assert from 'node:assert/strict';
import {FacadeProject,renameLinked,numberFacades} from '../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/project.js';
import {addChecked,setFacadeNumber} from '../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/layout.mjs';
for(const direction of ['below','above','left','right']){
 const p=new FacadeProject({side:'left',w:350,h:800});
 const add=kind=>addChecked(p,p.add.bind(p),kind,direction);
 const names=()=>p.items.map(i=>i.name);
 add('mirror');
 assert.deepEqual(names(),['Фасад 1','Фасад 2']);
 assert.deepEqual(p.items.map(i=>i.config.side),['left','right']);
 addChecked(p,p.add.bind(p),'copy','right');
 assert.deepEqual(names(),[1,2,3,4].map(n=>'Фасад '+n));
 p.remove();p.undoRemove();
 setFacadeNumber(p,p.current(),8);
 p.update(p.current().config);
 assert.equal(p.current().name,'Фасад 8');
 renameLinked(p,p.current(),'Кухня');
 assert.ok(names().every(n=>n==='Кухня'));
}
const single=new FacadeProject({w:350,h:800});
assert.equal(single.add('copy').name,'Фасад 2');
const saved=[{id:'facade-7',name:'Правая створка Фасад 1',baseName:'Фасад 1',linkId:'a',config:{}},
 {id:'facade-8',name:'Зеркало 8',config:{productKind:'framed-mirror'}}];
numberFacades(saved);
assert.deepEqual(saved.map(i=>i.name),['Фасад 7','Зеркало 8']);
console.log('OK');
