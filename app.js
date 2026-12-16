const nav=document.getElementById('mainNav');
const menuToggle=document.getElementById('menuToggle');

menuToggle.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded',String(open));
  menuToggle.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');
  menuToggle.textContent=open?'×':'☰';
});

nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded','false');
  menuToggle.setAttribute('aria-label','Ouvrir le menu');
  menuToggle.textContent='☰';
}));

document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded','false');
    menuToggle.setAttribute('aria-label','Ouvrir le menu');
    menuToggle.textContent='☰';
  }
});

document.getElementById('year').textContent=new Date().getFullYear();
