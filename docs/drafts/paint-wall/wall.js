(()=>{
  const wall=document.querySelector('#wall');
  const pic=wall.querySelector('#storePic');
  const choices=wall.querySelectorAll('[data-pic]');
  for(const button of choices)button.addEventListener('click',()=>{
    pic.removeAttribute('srcset');
    pic.src=button.dataset.pic;
    pic.alt=button.dataset.alt;
    for(const choice of choices)choice.setAttribute('aria-pressed',String(choice===button));
  });
  wall.querySelector('#wallOrder').addEventListener('click',()=>{
    document.querySelector('.paint-page #textures button')?.click();
  });
})();
