import * as T from './vendor/three.module.js';
import {workspaceMode} from './workspace-mode.mjs';
// Illustrative interior geometry, shown only in reflection; no change to product dimensions.
export function installCozyScenes({renderer,scene,reflectionGroup,selectScene,light,fill}){
 if(workspaceMode(localStorage)!=='framed-mirror')return;
 const palettes=[{name:'Солнечная гостиная',wall:'#e9d8bd',floor:'#aa7950',fabric:'#c79365',sky:'#fff4d5'}, {name:'Вечер у камина',wall:'#b8997c',floor:'#74513d',fabric:'#a16e51',sky:'#d5b39a'}, {name:'Спокойная спальня',wall:'#e2d4bd',floor:'#ad8e6c',fabric:'#ded0b3',sky:'#f5e8cb'}];
 const bar=document.createElement('div');bar.className='environment-panel cozy-scenes';bar.innerHTML='<span>Тёплая среда</span><div class="environment-buttons"></div>';document.querySelector('.environment-panel').after(bar);
 let environment;
 function choose(index){
  selectScene('projection');
  reflectionGroup.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});reflectionGroup.clear();
  const p=palettes[index];const room=reflectionGroup;room.scale.setScalar(.4);room.position.set(-450,0,0);
  const box=(w,h,d,x,y,z,color)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y,z);room.add(mesh);return mesh;};
  const sphere=(r,x,y,z,color)=>{const mesh=new T.Mesh(new T.SphereGeometry(r,20,12),new T.MeshStandardMaterial({color,roughness:.8}));mesh.position.set(x,y,z);room.add(mesh);return mesh;};
  // Enclosing warm plaster room: camera and mirror remain in its centre.
  box(12000,7000,40,0,600,4800,p.wall);box(40,7000,11000,-6000,600,0,p.wall);box(40,7000,11000,6000,600,0,p.wall);
  box(12000,40,11000,0,-1500,0,p.floor);box(12000,40,11000,0,4100,0,'#f3e7d5');
  // Broad daylight opening and linen curtains, not studio stripes.
  box(2100,2300,35,-2500,750,4760,'#ae8662');
  const window=box(1950,2150,40,-2500,750,4720,p.sky);window.material=new T.MeshBasicMaterial({color:p.sky});
  box(40,2150,55,-2500,750,4680,'#d7c5a5');box(1950,40,55,-2500,600,4680,'#d7c5a5');
  box(330,2600,100,-3700,600,4570,'#dfcdb0');box(330,2600,100,-1300,600,4570,'#dfcdb0');
  // Woven rug and low furniture ground the reflection.
  box(3500,20,2600,700,-1455,2600,'#d0b894');
  if(index===2){
   box(2400,1200,160,900,-500,4400,'#9b795e');box(2300,370,2300,900,-1210,3200,'#82624b');box(2250,180,2200,900,-940,3180,p.fabric);
   for(const x of [300,1400]){const pillow=box(850,160,550,x,-770,3950,'#f4e9d5');pillow.rotation.x=.12;}
   box(2250,50,850,900,-825,2450,'#bba387');
  }else{
   box(2900,650,300,800,-700,4230,p.fabric);box(2900,300,1000,800,-1120,3820,p.fabric);
   for(const x of [-700,2300])box(230,600,1100,x,-850,3800,p.fabric);
   for(const x of [0,950,1800]){const cushion=box(650,430,200,x,-620,3980,index===1?'#bd986d':'#e5ccb0');cushion.rotation.z=x===0?.12:-.08;}
   box(1600,90,850,600,-1020,2200,'#805b3d');for(const x of [-50,1250])for(const z of [1900,2500])box(55,430,55,x,-1260,z,'#664830');
   box(350,55,260,850,-945,2150,'#e1cfb1');sphere(110,200,-865,2200,'#9a7354');
  }
  // Framed art, a plant and a shaded lamp provide recognisable soft shapes.
  box(1300,1400,60,1300,1500,4750,'#876648');box(1160,1260,65,1300,1500,4700,'#c7ae8b');
  const art=sphere(380,1300,1560,4660,index===1?'#89654c':'#d7bf9c');art.scale.z=.06;
  box(650,430,650,3800,-1250,3700,'#a98060');box(55,1700,55,3800,-250,3700,'#796344');
  for(let i=0;i<9;i++){const leaf=sphere(240,3800+Math.sin(i*2.4)*360,-200+i*140,3700+Math.cos(i*2.4)*220,'#778064');leaf.scale.set(1,.48,.7);leaf.rotation.z=i*.6;}
  box(70,1700,70,-1000,-600,3200,'#876743');const shade=new T.Mesh(new T.ConeGeometry(350,480,32,1,true),new T.MeshBasicMaterial({color:'#f8dfae',side:T.DoubleSide}));shade.position.set(-1000,350,3200);room.add(shade);
  if(index===1){box(1250,1500,200,300,800,4650,'#bca489');box(850,800,230,300,650,4500,'#49362d');for(let i=0;i<5;i++){const flame=sphere(90,30+i*130,460,4360,'#f3af52');flame.scale.y=1.5+(i%2);flame.material=new T.MeshBasicMaterial({color:i%2?'#ffd18a':'#d58236'});}}
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const ctx=canvas.getContext('2d');const grad=ctx.createRadialGradient(210,160,30,256,256,380);grad.addColorStop(0,index===1?'#dac0a0':'#f3e6cf');grad.addColorStop(1,index===1?'#92745d':'#bda58b');ctx.fillStyle=grad;ctx.fillRect(0,0,512,512);const background=new T.CanvasTexture(canvas);background.colorSpace=T.SRGBColorSpace;scene.background?.dispose?.();scene.background=background;
  light.color.set('#fff0d6');fill.color.set('#ffe3b9');
  // Match metal highlights to the selected room as well as the planar mirror.
  const environmentScene=new T.Scene();environmentScene.background=new T.Color(p.wall);const environmentRoom=room.clone(true);environmentRoom.visible=true;environmentScene.add(environmentRoom,light.clone(),fill.clone(),new T.HemisphereLight('#fff1db','#8c755f',.8));const target=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType});const cube=new T.CubeCamera(1,18000,target);cube.update(renderer,environmentScene);const pmrem=new T.PMREMGenerator(renderer);const next=pmrem.fromCubemap(target.texture);scene.environment=next.texture;environment?.dispose();environment=next;pmrem.dispose();target.dispose();
  bar.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',i===index);b.setAttribute('aria-pressed',String(i===index));});
 }
 palettes.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.textContent=p.name;b.onclick=()=>choose(i);bar.lastElementChild.append(b);});
 choose(0);
}
