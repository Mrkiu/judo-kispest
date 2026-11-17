const menuButton = document.querySelector('.menu-toggle');
const menu = document.getElementById('navLinks');
function closeMenu() { menu.classList.remove('active'); menuButton.setAttribute('aria-expanded','false'); menuButton.setAttribute('aria-label','Menü megnyitása'); }
menuButton.addEventListener('click', () => { const isOpen = menu.classList.toggle('active'); menuButton.setAttribute('aria-expanded',String(isOpen)); menuButton.setAttribute('aria-label',isOpen?'Menü bezárása':'Menü megnyitása'); });
menu.querySelectorAll('a').forEach(link => link.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(button.dataset.copy);const old=button.innerHTML;button.textContent='Másolva ✓';setTimeout(()=>button.innerHTML=old,1800);}catch(e){button.textContent='Adószám: '+button.dataset.copy;}}));

// Hero slideshow: add .hero-slide images in index.html to extend it.
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const slides = [...hero.querySelectorAll('.hero-slide')];
  const controls = hero.querySelector('.hero-controls');
  if (slides.length < 2 || !controls) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = hero.querySelector('.hero-pause');
  let current = 0, timer, paused = motion.matches, hovered = false, visible = true;
  const dots = slides.map((_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `${index + 1}. kép megjelenítése`);
    button.addEventListener('click', () => show(index, true));
    hero.querySelector('.hero-dots').append(button);
    return button;
  });
  function schedule() {
    clearTimeout(timer);
    if (!paused && !hovered && visible && !document.hidden && !hero.contains(document.activeElement)) {
      timer = setTimeout(() => show(current + 1), 6000);
    }
  }
  function show(index, announce = false) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
    hero.querySelector('.hero-count').textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    if (announce) hero.querySelector('.hero-status').textContent = `${current + 1}. kép, összesen ${slides.length}`;
    schedule();
  }
  function updatePause() {
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? 'Diavetítés indítása' : 'Diavetítés szüneteltetése');
    schedule();
  }
  hero.querySelector('.hero-prev').addEventListener('click', () => show(current - 1, true));
  hero.querySelector('.hero-next').addEventListener('click', () => show(current + 1, true));
  pause.addEventListener('click', () => { paused = !paused; updatePause(); });
  controls.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1), true);
    }
  });
  hero.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  hero.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  hero.addEventListener('focusin', schedule);
  hero.addEventListener('focusout', () => setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { paused = motion.matches; updatePause(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting; schedule();
  }).observe(hero);
  controls.hidden = false;
  updatePause();
  show(0);
})();
