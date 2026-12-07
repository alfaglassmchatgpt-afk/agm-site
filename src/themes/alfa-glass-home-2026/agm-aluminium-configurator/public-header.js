/* Shared public header; leave the desktop manager interface unchanged. */
(() => {
 const script=document.currentScript;
 if(window.alfaDesktop)return;
 const header=document.querySelector('body>header'),intro=document.querySelector('main>.intro');
 if(!header||!intro)return;
 const mirror=location.pathname.replace(/\/$/,'')==='/konfigurator-zerkal'||new URLSearchParams(location.search).get('mode')==='framed-mirror';
 const brand=header.querySelector('.brand'),theme=document.getElementById('theme');
 if(!brand||!theme)return;
 const row=document.createElement('div');row.className='public-header-row';
 const actions=document.createElement('div');actions.className='public-header-actions';
 const phone=document.createElement('a');phone.className='public-header-phone';phone.href='tel:'+script.dataset.phone;phone.textContent=script.dataset.phoneLabel;actions.append(phone,theme);
 const nav=document.createElement('nav');nav.className='public-header-nav';nav.setAttribute('aria-label','Разделы конфигуратора');
 const back=document.createElement('div');back.className='public-header-back';
 function link(text,url){const a=document.createElement('a');a.textContent=text;a.href=url;return a;}
 back.append(link(mirror?'← К зеркалам в раме':'← К фасадам',mirror?'/aluminium/zerkala/':'/aluminium/fasady/'));
 nav.append(back,link(mirror?'Фасады →':'Зеркала в раме →',mirror?new URL('index.html',script.src).href:'/konfigurator-zerkal/'));
 const catalog=intro.querySelector('.catalog');if(catalog)nav.append(catalog);
 intro.querySelector('h1').textContent=mirror?'Конфигуратор зеркал':'Конфигуратор фасадов';
 row.append(brand,intro,actions);header.replaceChildren(row,nav);header.classList.add('public-config-header');
 // Mirror initialization adds its safe return link asynchronously. Keep that navigation visible.
 if(mirror){const observer=new MutationObserver(()=>{const links=intro.querySelector('.mirror-return-links');if(links){back.replaceChildren(...links.children);links.remove();observer.disconnect();}});observer.observe(intro,{childList:true,subtree:true});}
})();
