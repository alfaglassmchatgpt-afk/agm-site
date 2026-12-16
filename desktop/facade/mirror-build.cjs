// Desktop-only extension of the shared renderer; production website is untouched.
exports.extend=function(app){
 app=app.replaceAll('\r\n','\n');
 const replace=(a,b)=>{if(!app.includes(a))throw Error('Mirror build hook missing: '+a);app=app.replace(a,b);};
 app="import {mirrorDefaults,mirrorMaterials,isMirrorConfig,hangerMeshes,hangerSvg} from './mirror-mode.mjs';\nimport {workspaceMode} from './workspace-mode.mjs';\nconst framedMirror=workspaceMode(localStorage)==='framed-mirror';\n"+app;
 replace('const defaults=structuredClone(s)',"if(framedMirror)Object.assign(s,mirrorDefaults(s,catalogue.items));\nconst defaults=structuredClone(s)");
 replace("function selectProfile(id){", "function selectProfile(id){if(framedMirror&&!['01','02'].includes(id))return;");
 replace('profiles.filter(v=>(!publicMirrorMode||',"profiles.filter(v=>(!framedMirror||['01','02'].includes(v.id))&&(!publicMirrorMode||");
 replace("s.glass=b.dataset.glass;", "if(framedMirror&&!mirrorMaterials(catalogue.items).some(m=>m.id===b.dataset.glass))return;s.glass=b.dataset.glass;");
 replace('saveProject();}',"if(framedMirror){$('#summary-line').textContent=colors[s.color][0]+' · '+glasses[s.glass][0]+' · 2 присадки под навесы';$('#gesture').textContent=s.view==='drawing'?'Вид сзади · отверстия под навесы показаны условно':'Навесы видны с тыльной стороны · вращайте модель';}saveProject();if(framedMirror)document.dispatchEvent(new Event('rf-mirror-updated'));}");
 // The desktop mirror creates its own environment and lighting in cozy-scenes.js.
 replace('scene.background=studioBackdrop();','if(!framedMirror)scene.background=studioBackdrop();');
 replace('const env=studioEnvironment(renderer);scene.environment=env.texture;','if(!framedMirror)scene.environment=studioEnvironment(renderer).texture;');
 replace('for(const [x,w,color] of','if(!framedMirror)for(const [x,w,color] of');
 replace('innerWidth>900?2:Math.min(devicePixelRatio,1.5)','Math.min(devicePixelRatio||1,innerWidth>900?2:1.5)');
 replace('function fit(){','function fit(){invalidate();');
 replace('productGroup?.quaternion.copy(productRotation);','productGroup?.quaternion.copy(productRotation);invalidate();');
 replace('build();drawing();','requestBuild();if(s.view==="drawing")drawing();');
 replace('\n build();\n}', '\n requestBuild();\n}');
 replace('renderer.setAnimationLoop(()=>{orbit.update();',`
let pendingFrame=0,needsBuild=false;
function invalidate(){
 if(!pendingFrame)pendingFrame=requestAnimationFrame(drawFrame);
}
function requestBuild(){needsBuild=true;invalidate()}
function drawFrame(){
 pendingFrame=0;
 if(s.view==='drawing'||(framedMirror&&!scene.environment))return;
 if(needsBuild){
  needsBuild=false;
  if(![s.w,s.h].every(n=>Number.isInteger(n)&&n>=200&&n<=6000))return;
  build();
 }
 orbit.update();`);
 replace('renderer.render(scene,camera);});',`renderer.render(scene,camera);}
orbit.addEventListener('change',invalidate);
surface.addEventListener('webglcontextrestored',requestBuild);
window.addEventListener('pageshow',invalidate);
const previousLoad=T.DefaultLoadingManager.onLoad;
T.DefaultLoadingManager.onLoad=()=>{previousLoad?.();invalidate()};`);
 return app;
};
