import { animate } from 'framer-motion/dom';

const spring = { type: 'spring', stiffness: 260, damping: 30 } as const;

/**
 * Pengalaman yang bisa dipilih. Di layar lebar, sorotan meluncur ke baris terpilih,
 * garis waktu terisi sampai titiknya, dan panel kanan berganti isi.
 * Di layar kecil, detail terbuka dan tertutup di bawah barisnya.
 */
export function initExperience(ok: boolean) {
  const list = document.querySelector<HTMLElement>('[data-xp-list]');
  if (!list) return;
  const rows = [...list.querySelectorAll<HTMLButtonElement>('[data-xp]')];
  const panels = [...list.querySelectorAll<HTMLElement>('[data-xp-panel]')];
  const glide = list.querySelector<HTMLElement>('[data-xp-glide]')!;
  const rail = list.querySelector<HTMLElement>('.xp-rail')!;
  const fill = list.querySelector<HTMLElement>('[data-xp-fill]')!;
  const wide = window.matchMedia('(min-width: 64rem)');
  let active = 0;

  const dotY = (i: number) => {
    const dot = rows[i].querySelector<HTMLElement>('.xp-dot')!;
    return rows[i].offsetTop + dot.offsetTop + dot.offsetHeight / 2;
  };

  // Posisi sorotan dan isi garis waktu.
  const place = (instant: boolean) => {
    if (!wide.matches || active < 0) return;
    const row = rows[active];
    const top = dotY(0);
    const length = dotY(rows.length - 1) - top;
    rail.style.top = `${top}px`;
    rail.style.height = `${length}px`;
    rail.hidden = rows.length < 2;
    glide.style.width = `${row.offsetWidth}px`;
    const target = { y: row.offsetTop, height: row.offsetHeight };
    const fillTo = { scaleY: length > 0 ? (dotY(active) - top) / length : 0 };
    if (instant || !ok) {
      animate(glide, target, { duration: 0 });
      animate(fill, fillTo, { duration: 0 });
    } else {
      animate(glide, target, spring);
      animate(fill, fillTo, { duration: 0.6, ease: [0.2, 0.7, 0.2, 1] });
    }
  };

  const setState = (i: number, open: boolean) => {
    rows[i].setAttribute('aria-expanded', String(open));
  };

  // Layar kecil: tinggi panel dianimasikan supaya baris di bawahnya bergeser halus.
  const openSmall = (panel: HTMLElement) => {
    panel.hidden = false;
    if (!ok) return;
    const h = panel.scrollHeight;
    animate(panel, { height: [0, h], opacity: [0, 1] }, { duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }).then(() => {
      panel.style.height = '';
    });
  };
  const closeSmall = (panel: HTMLElement) => {
    if (!ok) {
      panel.hidden = true;
      return;
    }
    animate(panel, { height: [panel.offsetHeight, 0], opacity: [1, 0] }, { duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }).then(() => {
      panel.hidden = true;
      panel.style.height = '';
      panel.style.opacity = '';
    });
  };

  const select = (i: number) => {
    if (wide.matches) {
      if (i === active) return;
      if (active >= 0) {
        panels[active].hidden = true;
        setState(active, false);
      }
      active = i;
      panels[i].hidden = false;
      panels[i].style.height = '';
      panels[i].style.opacity = '';
      setState(i, true);
      if (ok) animate(panels[i].firstElementChild!, { opacity: [0, 1], y: [14, 0] }, { duration: 0.45, ease: [0.2, 0.7, 0.2, 1] });
      place(false);
      return;
    }
    // Layar kecil: baris yang sudah terbuka bisa ditutup lagi.
    if (active >= 0) {
      closeSmall(panels[active]);
      setState(active, false);
    }
    if (i === active) {
      active = -1;
      return;
    }
    active = i;
    setState(i, true);
    openSmall(panels[i]);
  };

  rows.forEach((row, i) => {
    row.addEventListener('click', () => select(i));
    // Panah atas dan bawah berpindah antarbaris.
    row.addEventListener('keydown', (e) => {
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: rows.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      rows[(to + rows.length) % rows.length].focus();
    });
  });

  // Di layar lebar selalu ada satu yang terbuka.
  wide.addEventListener('change', () => {
    if (wide.matches && active < 0) select(0);
    place(true);
  });
  new ResizeObserver(() => place(true)).observe(list);
  place(true);
}
