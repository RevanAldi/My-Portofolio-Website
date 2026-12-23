const motionOk = () => window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

function mobileMenu() {
  const btn = document.querySelector<HTMLButtonElement>('[data-menu]')!;
  const nav = document.querySelector<HTMLElement>('#nav')!;
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
    nav.toggleAttribute('data-open', open);
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.hasAttribute('data-open')) {
      set(false);
      btn.focus();
    }
  });
}

// Semua efek yang mengikuti posisi gulir, dihitung sekali per frame.
function scrollEffects() {
  const progress = document.querySelector<HTMLElement>('[data-progress]')!;
  const heroFade = document.querySelector<HTMLElement>('[data-hero-fade]')!;
  const litBlocks = [...document.querySelectorAll<HTMLElement>('.lit')].map((el) => ({
    el,
    words: [...el.querySelectorAll<HTMLElement>('.lw')],
  }));
  const desktop = window.matchMedia('(min-width: 64rem)');

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    if (!motionOk()) return;

    // Di desktop, teks perkenalan memudar saat beranda ditinggalkan.
    heroFade.style.opacity = desktop.matches ? String(Math.max(0, 1 - y / (vh * 0.45))) : '';

    // Kata menyala dari kiri ke kanan saat paragraf melewati tengah layar.
    for (const { el, words } of litBlocks) {
      const top = el.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - top) / (vh * 0.45)));
      const count = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < count));
    }
  };
  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
}

// Teks, gambar, dan garis muncul saat masuk layar.
function reveal() {
  if (!motionOk() || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('anim');
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  document.querySelectorAll('.reveal, .split, .rule').forEach((el) => {
    // Isi beranda langsung tampil, supaya tidak menunggu digulir di layar yang tinggi.
    if (el.closest('#beranda')) setTimeout(() => el.classList.add('is-in'), 50);
    else io.observe(el);
  });
}

// Menandai menu sesuai bagian yang sedang dibaca. Di ujung halaman selalu bagian terakhir,
// karena footer terlalu pendek untuk mencapai tengah layar.
function scrollSpy() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-spy]')];
  const sections = ['beranda', ...links.map((a) => a.dataset.spy!)]
    .map((id) => document.getElementById(id))
    .filter((el) => el !== null);
  const update = () => {
    const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    const passed = sections.filter((el) => el.getBoundingClientRect().top <= window.innerHeight * 0.45);
    const current = (atEnd ? sections : passed).at(-1)?.id;
    for (const a of links) {
      if (a.dataset.spy === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

export function initInteractions() {
  document.querySelector('[data-year]')!.textContent = String(new Date().getFullYear());
  mobileMenu();
  reveal();
  scrollEffects();
  scrollSpy();
}
