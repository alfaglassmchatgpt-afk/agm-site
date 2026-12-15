const fs=require('fs'),p='src/themes/alfa-glass-home-2026/',folder='agm-paint-20261215',dest='.local/paint-20261215/package/'+folder+'/';
const h=fs.readFileSync('docs/drafts/paint-moru.html','utf8');
fs.mkdirSync(dest,{recursive:true});
for(const image of ['cabinet','hero','kitchen','textures'])fs.copyFileSync('docs/drafts/paint/'+image+'.webp',dest+image+'.webp');
let css=h.split('<style>')[1].split('</style>')[0].replace(/\.hero\b/g,'.paint-hero').replace('paint/textures.webp','textures.webp')
.replace(/([^{}]+)\{([^{}]*)\}/g,(_,sel,props)=>{
 const parts=sel.split(',').map(x=>x.trim()).filter(x=>!(/^(header|\.links|\.dark|html|#theme|\*)/.test(x)));
 if(!parts.length)return '';
 return parts.map(x=>x==='body'?'#main.paint-page':'#main.paint-page '+x).join(',')+'{'+props+'}\n'
}).replace(/@media\(max-width:950px\)\{\}/,'');
css+='#main.paint-page h1{font-weight:700;text-transform:none}#main.paint-page p{margin:1em 0}#main.paint-page .gallery p{margin:8px 0}#main.paint-page details{line-height:1.55}';css+='#main.paint-page{--mute:var(--muted);--paper:var(--surface);padding-bottom:50px}#main.paint-page a:not(.cta){text-decoration:underline}#main.paint-page .paint-hero{grid-template-columns:45% 55%}#main.paint-page .scene img{height:100%}#main.paint-page .row input{min-width:0}#main.paint-page .tile{width:100%}@media(max-width:990px){#main.paint-page .paint-hero{grid-template-columns:1fr}}';
let content=h.match(/<main>[\s\S]*?<\/main>/)[0].replace('<main>','<main id="main" class="paint-page">').replace('class="hero"','class="paint-hero"').replaceAll('src="paint/','src="__PAINT__/').replace('<section id="samples"','<div id="about-processing"></div><section id="samples"').replace('<section id="order"','<div id="request-preparation"></div><section id="order"').replace('</main>','<p><a href="/materialy/?group=okrashennoe-steklo">Готовое окрашенное стекло →</a></p></main>').replace('href="https://alfaglass.ru/obrabotka-stekla-i-zerkal/"','href="/obrabotka-stekla-i-zerkal/#paint"').replace('href="https://alfaglass.ru/#request"','href="/#request"');
css+='\n#main.paint-page section+div+section{margin-top:48px}\n';
let js=h.split('<script>')[1].split('</script>')[0].replace(/function theme\(dark\)[\s\S]*?document.querySelectorAll\('\[data-choice/,"document.querySelectorAll('[data-choice").replace('document.documentElement.style',"document.querySelector('.paint-page').style");
for(const [f,v] of Object.entries({'paint.css':css,'paint.js':"(()=>{\n'use strict';"+js+"})();\n",'paint.html':content+'\n'}))fs.writeFileSync(dest+f,v);
const wall='docs/drafts/paint-wall/';
const gallery=fs.readFileSync(wall+'wall.html','utf8');
if(!content.includes('<div id="request-preparation">'))throw Error('Missing order section');
fs.writeFileSync(dest+'paint.html',content.replace('<div id="request-preparation">',gallery+'<div id="request-preparation">')+'\n');
for(const asset of ['wall.css','wall.js'])fs.copyFileSync(wall+asset,dest+asset);
// Project photographs are stored separately outside the public repository.
