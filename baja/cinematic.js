const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const targets = document.querySelectorAll('.section-header,.overview-grid,.about-baja-grid,.about-us-grid,.powertrain-panel,.system-card,.still-card,.contact-card');
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
  }), { threshold: .08 });
  targets.forEach(el => { el.dataset.reveal = ''; observer.observe(el); });
}
let pending = false;
function updateScroll() {
  const y = scrollY;
  if (!reduced.matches && matchMedia('(min-width: 761px)').matches) document.querySelector('.cinematic-hero')?.style.setProperty('--hero-shift', Math.min(y * .17, 100) + 'px');
  const max = document.documentElement.scrollHeight - innerHeight;
  document.querySelector('#scroll-progress')?.style.setProperty('--progress', (max ? y/max*100 : 0)+'%');
  pending = false;
}
addEventListener('scroll', () => { if (!pending) { pending=true; requestAnimationFrame(updateScroll); } }, {passive:true});
updateScroll();
const figures = [...document.querySelectorAll('.achievement-photo,.still-card')].filter(f => f.querySelector('img'));
if (figures.length) {
  const dialog = document.createElement('dialog');
  dialog.className='lightbox';
  dialog.setAttribute('aria-label','Vehicle image gallery');
  dialog.innerHTML='<img alt=""><div class="lightbox-controls"><button type="button" data-prev>← Previous</button><span aria-live="polite"></span><button type="button" data-next>Next →</button><button type="button" data-close>Close ×</button></div>';
  document.body.append(dialog);
  let index=0, opener;
  function show(i) {
    index=(i+figures.length)%figures.length;
    const source=figures[index].querySelector('img');
    const img=dialog.querySelector('img'); img.src=source.currentSrc||source.src; img.alt=source.alt;
    dialog.querySelector('[aria-live]').textContent=(index+1)+' / '+figures.length;
  }
  figures.forEach((figure,i) => {
    const img=figure.querySelector('img');
    const button=document.createElement('button'); button.type='button'; button.className='gallery-open'; button.setAttribute('aria-label','Enlarge '+img.alt);
    img.replaceWith(button); button.append(img);
    button.addEventListener('click',()=>{opener=button;show(i);dialog.showModal();});
  });
  dialog.querySelector('[data-prev]').onclick=()=>show(index-1);
  dialog.querySelector('[data-next]').onclick=()=>show(index+1);
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>opener?.focus());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1);});
}



const journey=document.querySelector('.journey');
if(journey){
  const stage=journey.querySelector('.journey-sticky');
  const viewport=journey.querySelector('.journey-window');
  const track=journey.querySelector('.journey-track');
  const cards=[...track.querySelectorAll('article')];
  const counter=journey.querySelector('.journey-controls span');
  const prev=journey.querySelector('[data-journey-prev]');
  const next=journey.querySelector('[data-journey-next]');
  let current=0, linked=false, pending=false;
  function measure(){
    journey.style.setProperty('--journey-stage-height',stage.offsetHeight+'px');
  }
  function update(){
    pending=false;
    let progress=0;
    if(linked){
      const top=parseFloat(getComputedStyle(stage).top)||0;
      const range=Math.max(1,journey.offsetHeight-stage.offsetHeight);
      progress=Math.max(0,Math.min(1,(top-journey.getBoundingClientRect().top)/range));
      const distance=Math.max(0,track.scrollWidth-viewport.clientWidth);
      journey.style.setProperty('--journey-x',(-distance*progress)+'px');
    }else{
      progress=viewport.scrollLeft/Math.max(1,viewport.scrollWidth-viewport.clientWidth);
    }
    current=Math.round(progress*(cards.length-1));
    counter.textContent=String(current+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
    journey.style.setProperty('--journey-progress',(progress*100)+'%');
    prev.disabled=current===0;
    next.disabled=current===cards.length-1;
    cards.forEach((card,i)=>card.classList.toggle('is-current-slide',i===current));
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
  function configure(){
    linked=!reduced.matches && 'ResizeObserver' in window;
    journey.classList.toggle('is-scroll-linked',linked);
    journey.style.removeProperty('--journey-x');
    if(linked)viewport.scrollLeft=0;
    measure();update();
  }
  function go(delta){
    const target=Math.max(0,Math.min(cards.length-1,current+delta));
    const ratio=target/Math.max(1,cards.length-1);
    if(linked){
      const top=parseFloat(getComputedStyle(stage).top)||0;
      const range=journey.offsetHeight-stage.offsetHeight;
      window.scrollTo({top:scrollY+journey.getBoundingClientRect().top-top+range*ratio,behavior:'smooth'});
    }else{
      viewport.scrollTo({left:(viewport.scrollWidth-viewport.clientWidth)*ratio,behavior:reduced.matches?'instant':'smooth'});
    }
  }
  prev.onclick=()=>go(-1);next.onclick=()=>go(1);
  addEventListener('scroll',schedule,{passive:true});
  viewport.addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{measure();schedule()});
  reduced.addEventListener('change',configure);
  if('ResizeObserver' in window){const sizeObserver=new ResizeObserver(()=>{measure();schedule()});sizeObserver.observe(stage)}
  configure();
}
const navLinks=[...document.querySelectorAll('.primary-nav .nav-link')];
const navSections=navLinks.map(link=>document.getElementById(link.hash.slice(1)));
const header=document.querySelector('.site-header');
function updateNavigation(){
  const marker=innerHeight*.38;
  let active=-1;
  navSections.forEach((section,i)=>{if(section && section.getBoundingClientRect().top<=marker)active=i});
  navLinks.forEach((link,i)=>{
    link.classList.toggle('is-current',i===active);
    if(i===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
  });
  header?.classList.toggle('is-scrolled',scrollY>40);
}
let navPending=false;
addEventListener('scroll',()=>{if(!navPending){navPending=true;requestAnimationFrame(()=>{updateNavigation();navPending=false})}},{passive:true});
addEventListener('resize',updateNavigation);
updateNavigation();
if('IntersectionObserver' in window && !reduced.matches){
  const footer=document.querySelector('.site-footer');
  if(footer){footer.dataset.reveal='';const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){footer.classList.add('revealed');observer.disconnect()}}));observer.observe(footer)}
}

