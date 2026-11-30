// Desktop-only rules. No manufacturing dimensions or hardware prices are inferred.
export const mirrorMode='framed-mirror';
export const mirrorProfiles=['01','02'];
export const wallKit=[{name:'Дюбель',quantity:2,unit:'шт.'},{name:'Костыль',quantity:2,unit:'шт.'},{name:'Саморез',quantity:2,unit:'шт.'}];
export const isMirrorConfig=c=>c?.productKind===mirrorMode;
export function mirrorMaterials(catalog){return catalog.filter(m=>m.mirror===true&&m.id!=='zerkalo-gezella__standard');}
export function mirrorDefaults(base,catalog){
 const mirrors=mirrorMaterials(catalog),glass=mirrors.find(m=>m.id==='zerkalo-serebro__standard')||mirrors[0];
 if(!glass)throw Error('В каталоге нет зеркал для рамы.');
 return {...structuredClone(base),productKind:mirrorMode,profile:'01',glass:glass.id,glassOpaque:true,hinge:'none',hinges:[],customHinge:'',handle:false,mask:false,sealColor:'Прозрачный',sealExtra:0,wallMountKit:true};
}
export function mirrorChoices(choice={}){return {edge:'polished',...choice,hinge:'none',hingeQuantity:0,drillingType:'suspension',drillingQuantity:2};}
export function mirrorErrors(c,catalog){
 if(!isMirrorConfig(c))return [];
 const errors=[];
 if(!mirrorProfiles.includes(c.profile))errors.push('Для зеркала в раме доступны только MZ 01 и MZ 02.');
 if(!mirrorMaterials(catalog).some(m=>m.id===c.glass))errors.push('Выберите зеркало для наполнения рамы.');
 if(c.hinge!=='none'||c.hinges?.length||c.handle)errors.push('В режиме зеркала не используются дверные петли и ручки.');
 if(typeof c.wallMountKit!=='boolean')errors.push('Укажите комплектацию крепления на стену.');
 return errors;
}
export const hangerNote='Две присадки под навесы на тыльной стороне профиля, на 1/3 высоты от верха. Отверстия показаны условно; форма выреза зависит от профиля.';
export function hangerSvg(c,x,y,w,h,inset=0){return isMirrorConfig(c)?[x+inset,x+w-inset].map(cx=>'<circle data-mirror-hanger="true" cx="'+cx+'" cy="'+(y+h/3)+'" r="4" fill="#101820" stroke="#fff" stroke-width="1"><title>'+hangerNote+'</title></circle>').join(''):'';}
export function hangerMeshes(T,model,c,p){
 if(!isMirrorConfig(c)||c.view==='profile')return;
 for(const sign of [-1,1]){const dot=new T.Mesh(new T.CircleGeometry(Math.min(5,p.b/3),24),new T.MeshBasicMaterial({color:'#101820',side:T.FrontSide}));dot.rotation.y=Math.PI;dot.position.set(sign*(c.w/2-p.b/2),c.h/6,-p.d-.25);dot.name='Условное отверстие под навес';model.add(dot);}
}
export function wallKitRow(c,unitPrice=200){
 if(!isMirrorConfig(c)||!c.wallMountKit)return null;
 const price=Number.isFinite(unitPrice)&&unitPrice>=0?unitPrice:null;
 return {name:'Комплект крепления на стену',quantity:1,unit:'компл.',price,note:wallKit.map(x=>x.name+' — '+x.quantity+' '+x.unit).join('; ')};
}
