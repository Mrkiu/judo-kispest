const menuButton = document.querySelector('.menu-toggle');
const menu = document.getElementById('navLinks');
function closeMenu() { menu.classList.remove('active'); menuButton.setAttribute('aria-expanded','false'); menuButton.setAttribute('aria-label','Menü megnyitása'); }
menuButton.addEventListener('click', () => { const isOpen = menu.classList.toggle('active'); menuButton.setAttribute('aria-expanded',String(isOpen)); menuButton.setAttribute('aria-label',isOpen?'Menü bezárása':'Menü megnyitása'); });
menu.querySelectorAll('a').forEach(link => link.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(button.dataset.copy);const old=button.innerHTML;button.textContent='Másolva ✓';setTimeout(()=>button.innerHTML=old,1800);}catch(e){button.textContent='Adószám: '+button.dataset.copy;}}));

// Slideshow is the default; optional grid uses the same gallery photos.
(() => {
  const gallery = document.querySelector('.gallery-carousel');
  if (!gallery) return;
  const slides = [...gallery.querySelectorAll('.gallery-slide')];
  const controls = gallery.querySelector('.gallery-controls');
  if (slides.length < 2 || !controls) return;
  const section = gallery.closest('.gallery');
  const viewButtons = [...section.querySelectorAll('[data-gallery-view]')];
  const grid = section.querySelector('.gallery-grid');
  let gridMode = false;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = gallery.querySelector('.gallery-pause');
  let current = 0, timer, paused = motion.matches, hovered = false, visible = true;
  const dots = slides.map((_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `${index + 1}. kép megjelenítése`);
    button.addEventListener('click', () => show(index, true));
    gallery.querySelector('.gallery-dots').append(button);
    return button;
  });
  function schedule() {
    clearTimeout(timer);
    if (!gridMode && !paused && !hovered && visible && !document.hidden && !gallery.contains(document.activeElement)) {
      timer = setTimeout(() => show(current + 1), 6000);
    }
  }
  function show(index, announce = false) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === current);
      slide.setAttribute('aria-hidden', String(i !== current));
    });
    gallery.querySelector('.gallery-caption').textContent = slides[current].dataset.caption || slides[current].alt;
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
    gallery.querySelector('.gallery-count').textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    if (announce) gallery.querySelector('.gallery-status').textContent = `${current + 1}. kép, összesen ${slides.length}`;
    schedule();
  }
  function updatePause() {
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? 'Diavetítés indítása' : 'Diavetítés szüneteltetése');
    schedule();
  }
  gallery.querySelectorAll('.gallery-prev').forEach(button => button.addEventListener('click', () => show(current - 1, true)));
  gallery.querySelectorAll('.gallery-next').forEach(button => button.addEventListener('click', () => show(current + 1, true)));
  pause.addEventListener('click', () => { paused = !paused; updatePause(); });
  gallery.addEventListener('keydown', event => {
    if (gridMode) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1), true);
    }
  });
  gallery.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  gallery.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  gallery.addEventListener('focusin', schedule);
  gallery.addEventListener('focusout', () => setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { paused = motion.matches; updatePause(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting; schedule();
  }).observe(gallery);
  function setView(view) {
    gridMode = view === 'grid';
    gallery.hidden = gridMode;
    grid.hidden = !gridMode;
    viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.galleryView === view)));
    schedule();
  }
  if (grid && viewButtons.length) {
    slides.forEach((slide, index) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'gallery-tile';
      tile.setAttribute('aria-label', `${index + 1}. kép megnyitása diavetítésben: ${slide.alt}`);
      const image = document.createElement('img');
      // Prefer the smaller web-ready copy for grid thumbnails.
      const candidates = slide.getAttribute('srcset');
      image.src = candidates ? candidates.split(',')[0].trim().split(/\s+/)[0] : slide.getAttribute('src');
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.width = 800;
      image.height = 600;
      const caption = document.createElement('span');
      caption.className = 'gallery-tile-caption';
      const number = document.createElement('span');
      number.className = 'gallery-tile-index';
      number.textContent = String(index + 1).padStart(2, '0');
      const title = document.createElement('span');
      title.textContent = slide.dataset.caption || slide.alt;
      caption.append(number, title);
      tile.append(image, caption);
      tile.addEventListener('click', () => {
        show(index, true);
        setView('slideshow');
        gallery.querySelector('.gallery-next').focus({ preventScroll: true });
        gallery.scrollIntoView({ behavior: motion.matches ? 'auto' : 'smooth', block: 'start' });
      });
      grid.append(tile);
    });
    viewButtons.forEach(button => button.addEventListener('click', () => setView(button.dataset.galleryView)));
    section.querySelector('.gallery-views').hidden = false;
  }
  gallery.querySelectorAll('.gallery-side').forEach(button => { button.hidden = false; });
  controls.hidden = false;
  updatePause();
  show(0);
})();
