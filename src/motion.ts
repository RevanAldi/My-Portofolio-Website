import { animate, hover, inView, press, scroll } from 'framer-motion/dom';
import { initExperience } from './experience';
import { initSkillStage } from './skill-stage';

const spring = { type: 'spring', stiffness: 320, damping: 26 } as const;
const gentle = { type: 'spring', stiffness: 90, damping: 18 } as const;

const paused = false;

/**
 * Gerak berbasis Framer Motion.
 * Efek muncul saat digulir tetap ada di interactions.ts dan styles.css.
 */
export function initMotion() {
  const ok = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  // Fungsi dasar jalan untuk semua orang. Gerak hanya ditambahkan bila diizinkan.
  navbar();
  copyEmail();
  backdrop(ok);
  initExperience(ok);
  initSkillStage(ok, () => paused);

  if (!ok) return;
  buttonFeedback();
  drawThread();
  tiltCards();
  projectStack();
  footerLetters();
}

// Gulir ke bawah: navbar mengecil dan melayang. Gulir ke atas: kembali penuh.
function navbar() {
  const header = document.querySelector<HTMLElement>('[data-header]')!;
  const menu = document.querySelector<HTMLElement>('[data-menu]')!;
  let last = window.scrollY;
  const update = () => {
    const y = Math.max(0, window.scrollY);
    const open = menu.getAttribute('aria-expanded') === 'true';
    header.toggleAttribute('data-top', y < 80 && !open);
    if (open || y < 80) header.removeAttribute('data-compact');
    else if (Math.abs(y - last) > 4) header.toggleAttribute('data-compact', y > last);
    last = y;
  };
  window.addEventListener('scroll', update, { passive: true });
  menu.addEventListener('click', update);
  update();
}

// Benda 3D di latar dimuat setelah halaman selesai, supaya beranda tetap cepat terbuka.
function backdrop(ok: boolean) {
  const load = async () => {
    try {
      const { initProps } = await import('./props');
      initProps(ok, () => paused);
    } catch (error) {
      console.warn('Benda latar 3D tidak tersedia.', error);
    }
  };
  // Beri waktu animasi pembuka beranda selesai lebih dulu.
  const later = () => setTimeout(load, 900);
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later, { once: true });
}

// Tombol naik sedikit saat disentuh dan menekan saat diklik.
function buttonFeedback() {
  const targets = '[data-hero-fade] a, [data-hero-fade] button:not(:disabled), [data-copy], footer a[href^="mailto"]';
  hover(targets, (el) => {
    animate(el, { y: -2 }, spring);
    return () => animate(el, { y: 0 }, spring);
  });
  press(targets, (el) => {
    animate(el, { scale: 0.97 }, { duration: 0.12 });
    return () => animate(el, { scale: 1 }, spring);
  });
}

// Garis antara Tentang saya dan Skill tergambar mengikuti gulir.
function drawThread() {
  const target = document.querySelector<HTMLElement>('[data-thread]')!;
  target.querySelectorAll<SVGPathElement>('[data-thread-line]').forEach((line) => {
    line.style.strokeDasharray = '1 1';
    scroll(animate(line, { strokeDashoffset: [1, 0] }, { ease: 'linear' }), {
      target,
      offset: ['start 0.95', 'start 0.2'],
    });
  });
}

// Isi kartu bergambar miring mengikuti kursor. Grafiknya bergerak saat pertama terlihat.
function tiltCards() {
  const canHover = window.matchMedia('(hover: hover)').matches;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    const pop = card.querySelector<HTMLElement>('[data-tilt-pop]')!;
    inView(card, () => card.classList.add('seen'), { amount: 0.4 });
    if (!canHover) return;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      animate(pop, { transformPerspective: 900, rotateY: px * 12, rotateX: py * -10, x: px * 14, y: py * 10 }, gentle);
    });
    card.addEventListener('pointerleave', () => {
      animate(pop, { rotateY: 0, rotateX: 0, x: 0, y: 0 }, gentle);
    });
  });
}

// Kartu proyek mundur sedikit saat kartu berikutnya menimpanya.
function projectStack() {
  const cards = [...document.querySelectorAll<HTMLElement>('[data-pcard]')];
  const stacked = window.matchMedia('(min-width: 64rem) and (min-height: 42rem)');
  scroll(() => {
    cards.slice(0, -1).forEach((card, i) => {
      const top = (el: HTMLElement) => el.parentElement!.getBoundingClientRect().top;
      const p = 1 - (top(cards[i + 1]) - top(card)) / card.offsetHeight;
      card.style.scale = stacked.matches ? String(1 - Math.min(1, Math.max(0, p)) * 0.05) : '';
    });
  });
}

// Huruf nama di footer naik saat kursor melewatinya.
function footerLetters() {
  hover('[data-letter]', (el) => {
    animate(el, { y: '-7%' }, spring);
    return () => animate(el, { y: '0%' }, gentle);
  });
}

function copyEmail() {
  const btn = document.querySelector<HTMLButtonElement>('[data-copy]');
  const label = btn?.querySelector('span');
  if (!btn || !label) return;
  let timer = 0;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy!);
      label.textContent = 'Email copied';
    } catch {
      label.textContent = 'Could not copy';
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => (label.textContent = 'Copy email'), 2500);
  });
}
