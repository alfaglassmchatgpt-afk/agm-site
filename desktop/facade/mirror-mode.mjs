import {isMirrorConfig,wallKit} from '../../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/mirror-rules.js';
export * from '../../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/mirror-rules.js';
export function wallKitRow(c,unitPrice=250){
 if(!isMirrorConfig(c)||!c.wallMountKit)return null;
 const price=Number.isFinite(unitPrice)&&unitPrice>=0?unitPrice:null;
 return {name:'Комплект крепления на стену',quantity:1,unit:'компл.',price,note:wallKit.map(x=>x.name+' — '+x.quantity+' '+x.unit).join('; ')};
}
