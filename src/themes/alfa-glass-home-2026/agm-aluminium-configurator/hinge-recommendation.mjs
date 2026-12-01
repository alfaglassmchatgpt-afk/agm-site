// Advisory Blum chart for ordinary side hinges, door width up to 600 mm.
// https://ea.blum.com/en/number-of-hinges/
export function hingeAdvice(c,drilling='auto'){
 if(c.productKind==='framed-mirror'||!c.hinges.length||drilling==='none')return {count:null,text:'Без автоматического подбора.'};
 if(c.hinge==='mf20'||drilling==='mf20')return {count:2,text:'MF 20: две петли, сверху и снизу.'};
 if((drilling==='auto'&&c.hinge==='custom')||['aero','salice','secret','aventos','suspension','custom'].includes(drilling))return {count:null,text:'Специальный механизм: количество уточняется по его документации.'};
 const weight=Number(c.hingeFullWeight)||0;
 if(!(c.h>0)||!(c.w>0)||c.w>600||c.h>2500||weight>22)return {count:null,text:'Размер или масса вне таблицы. Количество петель определяет менеджер.'};
 const table=[[750,6,2],[1500,12,3],[2100,17,4],[2500,22,5]];
 const count=table.find(([h,kg])=>c.h<=h&&weight<=kg)[2];
 return {count,text:`Рекомендация Blum: ${count} петли/петель. ${weight?'Учтена указанная полная масса.':'Подбор по высоте; полная масса не указана.'} Проверьте допустимую нагрузку выбранной петли и профиля.`};
}
export function applyHingeAdvice(c,drilling){
 const advice=hingeAdvice(c,drilling);
 if(c.hingeCountManual||advice.count==null||advice.count===c.hinges.length)return false;
 c.hinges=Array.from({length:advice.count},(_,i)=>Math.round(100+i*(c.h-200)/(advice.count-1)));
 return true;
}
