import {hangerSvg} from './mirror-rules.js';
import {gripPosition} from './grip-position.js';
import {reedSlugs} from './glass-groups.js';
import {colors} from './data.js';
export function sketch(c,p,g){
 const scale=Math.min(205/c.w,208/c.h),w=c.w*scale,h=c.h*scale,x=(320-w)/2,y=(278-h)/2;
 const pins=hangerSvg(c,x,y,w,h)+c.hinges.map((v,i)=>'<circle r="3.6" fill="#147097" cx="'+(c.side==='left'?x+5:x+w-5)+'" cy="'+(p.series==='MF-20'?(i?y+h-5:y+5):y+v*scale)+'"/>').join('');
 const ribs=reedSlugs.includes(g?.slug)?'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#reed-'+c.reed+')"/>':'';
 const pattern='<defs><pattern id="reed-'+c.reed+'" width="6" height="6" patternUnits="userSpaceOnUse"><path d="'+(c.reed==='horizontal'?'M0 1H6':'M1 0V6')+'" stroke="#586970" opacity=".45"/></pattern></defs>';
 const handleHeight=(c.handle?Math.min(250,c.h-80):p.gripLength||c.h)*scale;
 const handleY=p.gripLength?y+(c.h-gripPosition(p,c))*scale:139;
 const handleX=c.side==='left'?x+w:x;
 const handle=(c.handle||p.baseId)?'<line x1="'+handleX+'" x2="'+handleX+'" y1="'+(handleY-handleHeight/2)+'" y2="'+(handleY+handleHeight/2)+'" stroke="#5c5147" stroke-width="5"/>':'';
 return '<svg role="img" aria-label="Эскиз фасада '+c.w+' на '+c.h+' мм" viewBox="0 0 320 278">'+pattern+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(g?.color||'white')+'" stroke="'+colors[c.color][1]+'" stroke-width="5"/>'+ribs+pins+handle+'<path fill="none" stroke="#57727e" d="M'+x+' '+(y-7)+'v-5h'+w+'v5 M'+(x-7)+' '+y+'h-5v'+h+'h5"/><text x="160" y="'+(y-17)+'">'+c.w+' мм</text><text transform="translate('+(x-18)+' 139) rotate(-90)">'+c.h+' мм</text></svg>';
}
