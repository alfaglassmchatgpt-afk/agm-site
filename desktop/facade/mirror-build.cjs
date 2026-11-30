// Desktop-only extension of the shared renderer; production website is untouched.
exports.extend=function(app){
 const replace=(a,b)=>{if(!app.includes(a))throw Error('Mirror build hook missing: '+a);app=app.replace(a,b);};
 app="import {mirrorDefaults,mirrorMaterials,isMirrorConfig,hangerMeshes,hangerSvg} from './mirror-mode.mjs';\nimport {workspaceMode} from './workspace-mode.mjs';\nconst framedMirror=workspaceMode(localStorage)==='framed-mirror';\n"+app;
 replace('const defaults=structuredClone(s)',"if(framedMirror)Object.assign(s,mirrorDefaults(s,catalogue.items));\nconst defaults=structuredClone(s)");
 replace("function selectProfile(id){", "function selectProfile(id){if(framedMirror&&!['01','02'].includes(id))return;");
 replace('profiles.filter(v=>v.series===p.series&&',"profiles.filter(v=>(!framedMirror||['01','02'].includes(v.id))&&v.series===p.series&&");
 replace('const hm=new T.MeshStandardMaterial', 'hangerMeshes(T,model,s,p);\n const hm=new T.MeshStandardMaterial');
 replace('${stripes}<path', '${stripes}${hangerSvg(s,x,y,w,h)}<path');
 replace("s.glass=b.dataset.glass;", "if(framedMirror&&!mirrorMaterials(catalogue.items).some(m=>m.id===b.dataset.glass))return;s.glass=b.dataset.glass;");
 replace('saveProject();}',"if(framedMirror){$('#summary-line').textContent=colors[s.color][0]+' · '+glasses[s.glass][0]+' · 2 присадки под навесы';$('#gesture').textContent=s.view==='drawing'?'Вид сзади · отверстия под навесы показаны условно':'Навесы видны с тыльной стороны · вращайте модель';}saveProject();}");
 return app;
};
