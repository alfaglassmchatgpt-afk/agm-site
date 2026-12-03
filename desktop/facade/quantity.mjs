export function itemQuantity(c){const n=c.quantity??1;if(!Number.isInteger(n)||n<1||n>999)throw Error('Количество изделий: целое число от 1 до 999');return n;}
export function installQuantity({project,state,update}){
 const row=document.querySelector('#width').closest('.row');row.classList.add('rf-dimensions');row.closest('section').querySelector('h2').textContent='Размеры и Кол-во';
 const label=document.createElement('label');label.textContent='Кол-во, шт.';const input=document.createElement('input');Object.assign(input,{id:'rf-quantity',type:'number',min:'1',max:'999',step:'1'});label.append(input);row.append(label);
 project.defaults.quantity=1;const sync=()=>{input.value=project.current().config.quantity??1;};sync();document.addEventListener('rf-facade-activated',sync);
 input.onchange=()=>{try{const n=Number(input.value);itemQuantity({quantity:n});input.setCustomValidity('');state.quantity=n;update();}catch(e){input.setCustomValidity(e.message);input.reportValidity();}};
}
