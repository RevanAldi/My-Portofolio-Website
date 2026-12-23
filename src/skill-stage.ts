import type { createLogoStage, LogoState } from './logo-stage';
import type { LogoName } from './logos';

/**
 * Panggung skill: logo melayang pelan, saling menghindar, menjauh dari kursor,
 * dan bisa digeser lalu dilempar. Memilih kelompok mengumpulkannya di tengah.
 */
interface Chip {
  el: HTMLElement;
  group: string;
  w: number;
  h: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  phase: number;
  logo: LogoName | '';
  icon: number;
  spin: number;
  spinV: number;
  scale: number;
  dim: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));

export function initSkillStage(motion: boolean, isPaused: () => boolean) {
  const stage = document.querySelector<HTMLElement>('[data-stage]')!;
  const picks = [...document.querySelectorAll<HTMLButtonElement>('[data-pick]')];
  const els = [...stage.querySelectorAll<HTMLElement>('[data-chip]')];
  let active = 'all';
  let layout = () => {};
  // Sisa langkah saat logo boleh saling melewati setelah kelompok dipilih.
  let passing = 0;

  picks.forEach((btn) =>
    btn.addEventListener('click', () => {
      active = btn.dataset.pick!;
      picks.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      els.forEach((el) => el.classList.toggle('dim', active !== 'all' && el.dataset.chip !== active));
      layout();
      passing = 60;
    }),
  );
  if (!motion) return;

  stage.classList.add('live');
  let W = 0;
  let H = 0;
  const chips: Chip[] = els.map((el, i) => ({
    el, group: el.dataset.chip!, w: 0, h: 0, x: 0, y: 0, vx: 0, vy: 0, homeX: 0, homeY: 0, phase: i * 1.7,
    logo: el.dataset.logo as LogoName | '', icon: 0, spin: 0, spinV: 0, scale: 1, dim: 0,
  }));

  const spread = (list: Chip[], cols: number, y0: number, y1: number, width = 1) => {
    const rows = Math.ceil(list.length / cols);
    const left = [...list];
    for (let i = 0; i < list.length; i++) {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, list.length - row * cols);
      const x = W * ((1 - width) / 2 + (width * ((i % cols) + 0.5)) / inRow) + (row % 2 ? 1 : -1) * W * 0.02;
      const y = H * (y0 + ((y1 - y0) * (row + 0.5)) / rows);
      // Tempat diisi chip terdekat, supaya jalurnya tidak saling silang.
      const near = left.reduce((best, c) => (Math.hypot(c.x - x, c.y - y) < Math.hypot(best.x - x, best.y - y) ? c : best));
      left.splice(left.indexOf(near), 1);
      near.homeX = x;
      near.homeY = y;
    }
  };

  layout = () => {
    const wide = W > 640;
    if (active === 'all') {
      // Diacak tetap, supaya kelompoknya berselang-seling.
      const order = (c: Chip) => (chips.indexOf(c) * 5) % chips.length;
      const mixed = [...chips].sort((a, b) => order(a) - order(b) || chips.indexOf(a) - chips.indexOf(b));
      spread(mixed, wide ? 5 : 3, 0, 1);
      return;
    }
    const on = chips.filter((c) => c.group === active);
    const off = chips.filter((c) => c.group !== active);
    const half = Math.ceil(off.length / 2);
    spread(on, wide ? 5 : 3, wide ? 0.24 : 0.31, wide ? 0.76 : 0.69, wide ? 0.78 : 1);
    spread(off.slice(0, half), wide ? 5 : 3, 0, wide ? 0.22 : 0.29);
    spread(off.slice(half), wide ? 5 : 3, wide ? 0.78 : 0.71, 1);
  };

  // Versi 3D dimuat saat panggung hampir terlihat. Sebelum itu, atau bila WebGL tidak ada, logo datar yang tampil.
  let scene: ReturnType<typeof createLogoStage> | undefined;
  const logoChips = chips.filter((c) => c.logo);
  const loader = new IntersectionObserver(
    async ([entry]) => {
      if (!entry.isIntersecting) return;
      loader.disconnect();
      try {
        const { createLogoStage } = await import('./logo-stage');
        const canvas = document.createElement('canvas');
        canvas.className = 'logo-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        scene = createLogoStage(canvas, logoChips.map((c) => c.logo as LogoName));
        stage.parentElement!.append(canvas);
        scene.resize(W, H);
        stage.classList.add('three');
      } catch (error) {
        console.warn('Logo 3D tidak tersedia, memakai logo datar.', error);
      }
    },
    { rootMargin: '800px' },
  );
  loader.observe(stage);

  let placed = false;
  const measure = () => {
    W = stage.clientWidth;
    H = stage.clientHeight;
    chips.forEach((c) => {
      c.w = c.el.offsetWidth;
      c.h = c.el.offsetHeight;
      c.icon = c.el.querySelector('svg')?.clientHeight ?? 0;
    });
    scene?.resize(W, H);
    layout();
    if (!placed && W) {
      chips.forEach((c) => {
        c.x = c.homeX;
        c.y = c.homeY;
      });
      placed = true;
    }
  };
  new ResizeObserver(measure).observe(stage);
  document.fonts.ready.then(measure);
  measure();

  const mouse = { x: -999, y: -999 };
  let held: { chip: Chip; dx: number; dy: number } | null = null;
  const local = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  stage.addEventListener('pointermove', (e) => {
    const p = local(e);
    if (held) {
      const { chip } = held;
      const nx = p.x - held.dx;
      const ny = p.y - held.dy;
      chip.vx = chip.vx * 0.5 + (nx - chip.x) * 0.5;
      chip.vy = chip.vy * 0.5 + (ny - chip.y) * 0.5;
      chip.x = nx;
      chip.y = ny;
    } else if (e.pointerType === 'mouse') Object.assign(mouse, p);
  });
  stage.addEventListener('pointerleave', () => Object.assign(mouse, { x: -999, y: -999 }));
  chips.forEach((chip) => {
    chip.el.addEventListener('pointerdown', (e) => {
      const p = local(e);
      held = { chip, dx: p.x - chip.x, dy: p.y - chip.y };
      chip.el.setPointerCapture(e.pointerId);
      chip.el.classList.add('held');
      Object.assign(mouse, { x: -999, y: -999 });
    });
    const drop = () => {
      if (held?.chip !== chip) return;
      held = null;
      chip.el.classList.remove('held');
      chip.vx = clamp(chip.vx, -28, 28);
      chip.vy = clamp(chip.vy, -28, 28);
    };
    chip.el.addEventListener('pointerup', drop);
    chip.el.addEventListener('pointercancel', drop);
  });

  let raf = 0;
  let last = 0;
  const simulate = (t: number) => {
    const drift = isPaused() ? 0 : 0.022;
    // Saat satu kelompok dipilih, tarikan ke tempatnya lebih kuat supaya cepat mengumpul.
    const pull = active === 'all' && !passing ? 0.0016 : 0.008;

    for (const c of chips) {
      const dim = active !== 'all' && c.group !== active;
      c.scale += ((dim ? 0.66 : held?.chip === c ? 1.12 : 1) - c.scale) * 0.12;
      c.dim += ((dim ? 0.68 : 0) - c.dim) * 0.12;
      // Lemparan mengayunkan logo, tetapi sisi depannya selalu terlihat.
      c.spinV = (c.spinV + c.vx * 0.0022 - c.spin * 0.018) * 0.93;
      c.spin = clamp(c.spin + c.spinV, -0.85, 0.85);
      if (held?.chip === c) continue;
      c.vx += (c.homeX - c.x) * pull + Math.sin(t * 0.5 + c.phase) * drift;
      c.vy += (c.homeY - c.y) * pull + Math.cos(t * 0.42 + c.phase * 1.3) * drift;
      const dx = c.x - mouse.x;
      const dy = c.y - mouse.y;
      const d = Math.hypot(dx, dy) || 1;
      // Menjauh dari sekitar kursor, tetapi melambat bila kursor tepat di atasnya agar mudah dipegang.
      if (Math.abs(dx) < c.w / 2 + 6 && Math.abs(dy) < c.h / 2 + 6) {
        c.vx *= 0.8;
        c.vy *= 0.8;
      } else if (d < 170) {
        const f = ((170 - d) / 170) * 0.35;
        c.vx += (dx / d) * f;
        c.vy += (dy / d) * f;
      }
      const damp = active === 'all' && !passing ? 0.94 : 0.86;
      c.vx *= damp;
      c.vy *= damp;
      c.x += c.vx;
      c.y += c.vy;
    }

    if (passing > 0) passing--;
    for (let i = 0; i < chips.length && !passing; i++) {
      for (let j = i + 1; j < chips.length; j++) {
        const a = chips[i];
        const b = chips[j];
        // Chip redup boleh dilewati chip terpilih, supaya tidak saling mengunci.
        if (active !== 'all' && (a.group === active) !== (b.group === active)) continue;
        const ox = (a.w * a.scale + b.w * b.scale) / 2 + 8 - Math.abs(a.x - b.x);
        const oy = (a.h * a.scale + b.h * b.scale) / 2 + 8 - Math.abs(a.y - b.y);
        if (ox <= 0 || oy <= 0) continue;
        const axis = ox < oy ? 'x' : 'y';
        const v = axis === 'x' ? 'vx' : 'vy';
        const push = Math.min(ox, oy) * 0.25 * (a[axis] < b[axis] ? -1 : 1);
        if (held?.chip !== a) {
          a[axis] += push;
          a[v] += push * 0.08;
        }
        if (held?.chip !== b) {
          b[axis] -= push;
          b[v] -= push * 0.08;
        }
      }
    }

    for (const c of chips) {
      const x = clamp(c.x, (c.w * c.scale) / 2 + 8, W - (c.w * c.scale) / 2 - 8);
      const y = clamp(c.y, (c.h * c.scale) / 2 + 8, H - (c.h * c.scale) / 2 - 12);
      if (x !== c.x) c.vx *= -0.5;
      if (y !== c.y) c.vy *= -0.5;
      c.x = x;
      c.y = y;
    }
  };

  // Langkah tetap 60 kali per detik, jadi geraknya sama di layar cepat maupun perangkat lambat.
  const TICK = 1000 / 60;
  const step = (now: number) => {
    raf = requestAnimationFrame(step);
    if (!last) last = now - TICK;
    last = Math.max(last, now - TICK * 60);
    while (now - last >= TICK) {
      last += TICK;
      simulate(last / 1000);
    }
    for (const c of chips) {
      c.el.style.transform = `translate(${c.x - c.w / 2}px, ${c.y - c.h / 2}px) scale(${c.scale})`;
    }
    const t = isPaused() ? 0 : last / 1000;
    scene?.draw(
      logoChips.map(
        (c): LogoState => ({
          name: c.logo as LogoName,
          x: c.x,
          y: c.y + (c.icon / 2 - c.h / 2) * c.scale,
          size: c.icon * c.scale,
          tiltX: 0.16 + Math.sin(t * 0.7 + c.phase) * 0.12 + clamp(c.vy * 0.04, -0.5, 0.5),
          spin: c.spin - 0.22 + Math.cos(t * 0.55 + c.phase) * 0.26,
          roll: clamp(-c.vx * 0.015, -0.25, 0.25),
          dim: c.dim,
        }),
      ),
    );
  };

  // Hanya dihitung saat panggung terlihat.
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    last = 0;
    if (entry.isIntersecting) raf = requestAnimationFrame(step);
  }).observe(stage);
}
