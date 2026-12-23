import type { Content, Experience, Note, Project } from './content';
import { logos, toSvg } from './logos';

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Kata demi kata, masing-masing naik dari balik garis. */
const words = (text: string) =>
  text
    .split(' ')
    .map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`)
    .join(' ');

/** Kata yang menyala satu per satu saat digulir. */
const litWords = (text: string) =>
  text
    .split(' ')
    .map((w) => `<span class="lw">${esc(w)}</span>`)
    .join(' ');

const nav = [
  ['tentang', 'About'],
  ['pengalaman', 'Experience'],
  ['skill', 'Skills'],
  ['proyek', 'Projects'],
  ['kontak', 'Contact'],
] as const;

const pad = 'py-[clamp(4.5rem,9vw,8rem)]';
const title = 'split font-serif text-[clamp(2.75rem,6vw,5rem)] leading-[1.05]';
const btn =
  'inline-flex min-h-12 items-center justify-center rounded-[4px] border px-5 text-[0.95rem] font-medium transition-colors duration-200';

function draftBar(c: Content) {
  if (!c.isDraft) return '';
  return `<p class="night px-5 py-2 text-center text-sm text-paper">
    Sample content. Edit <code>src/content.ts</code>, then set <code>isDraft</code> to <code>false</code>.
  </p>`;
}

function header(c: Content) {
  return `
  <a href="#isi-utama" class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-30 focus:bg-ink focus:px-4 focus:py-3 focus:text-white">Skip to content</a>
  <header data-header class="pointer-events-none sticky top-0 z-20 h-16 sm:h-18">
    <div class="navbar pointer-events-auto">
      <a href="#beranda" aria-label="${esc(c.name)}, back to top" class="inline-flex min-h-11 min-w-11 items-center rounded-full">
        <img src="/images/avatar.jpg" alt="" width="128" height="128" class="size-10 rounded-full object-cover ring-1 ring-rule transition-shadow duration-200 hover:ring-2 hover:ring-accent" />
      </a>
      <button data-menu type="button" aria-expanded="false" aria-controls="nav"
        class="min-h-11 min-w-11 rounded-full border border-soft px-4 text-[0.95rem] font-medium hover:bg-fg hover:text-bg active:opacity-80 md:hidden">Menu</button>
      <nav id="nav" aria-label="Main"
        class="absolute inset-x-0 top-full hidden flex-col bg-bg px-5 pt-2 pb-5 data-open:flex md:static md:flex md:flex-row md:gap-8 md:bg-transparent md:p-0 lg:gap-9">
        ${nav.map(([id, label]) => `<a href="#${id}" data-spy="${id}" class="link-line min-h-12 self-start md:min-h-11">${label}</a>`).join('')}
      </nav>
      <div class="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
        <div data-progress class="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-accent" style="transform:scaleX(0)"></div>
      </div>
    </div>
  </header>`;
}

/**
 * Titik tempat benda 3D melayang di latar. Bentuknya digambar oleh props.ts di kanvas
 * belakang halaman, jadi elemen ini sendiri kosong.
 */
const prop = (shape: 'puzzle' | 'cursor' | 'tag' | 'folder' | 'hash', cls: string) =>
  `<span data-prop="${shape}" class="pointer-events-none absolute ${cls}" aria-hidden="true"></span>`;

/** Judul beranda: sapaan tipis, lalu baris tebal bergradasi. */
const lockup = (c: Content) => `
  <span class="lockup" aria-hidden="true">
    <span class="lockup-greeting">${esc(c.hero.greeting)}</span>
    ${c.hero.lines.map((text) => `<span class="lockup-line">${esc(text)}</span>`).join('')}
  </span>`;

function hero(c: Content) {
  const linkedin = c.contact.links.find((l) => l.label === 'LinkedIn');
  const cv = c.cvFile
    ? `<a href="/${esc(c.cvFile)}" download class="${btn} min-w-44 grow sm:grow-0 border-fg text-fg hover:bg-fg hover:text-bg active:opacity-80">Download CV</a>`
    : `<button type="button" disabled class="${btn} min-w-44 grow sm:grow-0 border-dashed border-grey text-soft">CV coming soon</button>`;

  return `
  <section id="beranda" aria-labelledby="judul" class="relative flex min-h-[calc(100svh-4rem)] flex-col sm:min-h-[calc(100svh-4.5rem)] lg:block lg:h-[calc(100svh-4.5rem)] lg:min-h-[38rem]">
    ${prop('puzzle', 'right-[9%] top-[45%] size-[clamp(6rem,11vw,12rem)] sm:top-[62%] lg:top-auto lg:right-[11%] lg:bottom-[7%] lg:size-[clamp(9rem,14vw,16rem)]')}
    ${prop('cursor', 'right-[7%] top-[5%] size-[clamp(5rem,9vw,10rem)] lg:right-[5%] lg:top-[9%] lg:size-[clamp(7rem,11vw,12rem)]')}
    <div class="wrap relative grid min-h-[24rem] flex-1 items-center justify-items-start lg:absolute lg:inset-0 lg:pb-[23svh]">
      <div class="hero-glow" aria-hidden="true"></div>
      <h1 id="judul" class="reveal hero-title" style="--huruf:${Math.max(6, ...c.hero.lines.map((l) => l.length))}" aria-label="${esc([c.hero.greeting, ...c.hero.lines].join(' '))}">${lockup(c)}</h1>
    </div>
    <div data-hero-fade class="wrap py-8 lg:pointer-events-none lg:relative lg:flex lg:h-full lg:items-end lg:pt-0 lg:pb-12">
      <div class="reveal lg:pointer-events-auto" style="--i:7">
        <p class="max-w-[22ch] text-[clamp(1.05rem,1.3vw,1.3rem)] lg:max-w-none leading-snug font-medium text-balance">${esc(c.role)}</p>
        <div class="mt-5 flex flex-wrap gap-3">
          <a href="#proyek" class="${btn} night min-w-44 grow border-transparent active:opacity-80 sm:grow-0">See my projects</a>
          ${cv}
          ${linkedin ? `<a href="${esc(linkedin.url)}" target="_blank" rel="noopener" class="${btn} min-w-44 grow border-fg/30 text-fg hover:border-fg active:opacity-80 sm:grow-0">LinkedIn<span class="sr-only"> (opens in a new tab)</span></a>` : ''}
        </div>
      </div>
    </div>
  </section>`;
}

const card = 'rounded-[1.75rem] border border-rule bg-card';

function about(c: Content) {
  const [first, second] = c.about.body;
  const note = (b: Note, cls: string, i: number) => `
      <div class="reveal ${card} p-7 sm:p-8 ${cls}" style="--i:${i}">
        <h3 class="font-serif text-[1.75rem] leading-tight">${esc(b.title)}</h3>
        ${b.text ? `<p class="mt-3 text-soft">${esc(b.text)}</p>` : ''}
        ${b.points?.length ? `<ul class="mt-4 grid gap-2.5">${b.points.map((t) => `<li class="note-point">${esc(t)}</li>`).join('')}</ul>` : ''}
      </div>`;

  return `
  <section id="tentang" aria-labelledby="h-tentang" class="wrap relative ${pad}">
    <div class="flex items-center gap-[clamp(0.6rem,2vw,1.75rem)]">
      <h2 id="h-tentang" class="${title}">${words('About me')}</h2>
      <span data-prop="tag" data-anchor class="pointer-events-none size-[clamp(2.6rem,6vw,5.5rem)] shrink-0" aria-hidden="true"></span>
    </div>
    <div class="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
      <div class="reveal ${card} flex items-end p-7 sm:p-10 md:col-span-2 lg:col-span-7 lg:min-h-[24rem]">
        <p class="lit font-serif text-[clamp(1.875rem,3.3vw,3.25rem)] leading-[1.15] text-balance">${litWords(c.about.lead)}</p>
      </div>
      <div data-tilt class="reveal on-navy night relative min-h-[26rem] overflow-hidden rounded-[1.75rem] bg-bg md:row-span-2 lg:col-span-5" style="--i:1">
        <img src="/images/itb.jpg" alt="" width="736" height="414" loading="lazy" class="campus" />
        <img src="/images/profile.png" width="520" height="906" loading="lazy" data-tilt-pop
          alt="Portrait of ${esc(c.name)}"
          class="absolute inset-x-0 top-[14%] mx-auto w-[min(100%,34rem)] max-w-none" />
      </div>
      ${note(first, 'lg:col-span-3', 2)}
      ${note(second, 'lg:col-span-4', 3)}
      <dl class="reveal ${card} grid gap-6 p-7 sm:grid-cols-3 sm:p-10 md:col-span-2 lg:col-span-12">
        ${c.about.facts
          .map(([k, v]) => `<div><dt class="text-sm text-soft">${esc(k)}</dt><dd class="mt-1 font-serif text-[clamp(1.625rem,2.6vw,2.5rem)] leading-tight">${esc(v)}</dd></div>`)
          .join('')}
      </dl>
    </div>
  </section>`;
}

/**
 * Pengalaman. Di layar lebar: daftar di kiri, detail di panel gelap kanan, dengan sorotan yang meluncur.
 * Di layar kecil: tiap detail terbuka tepat di bawah barisnya.
 */
function experience(c: Content) {
  if (!c.experience.length) return '';
  const n = c.experience.length;
  const row = (x: Experience, i: number) => `
      <button type="button" data-xp="${i}" id="xp-tab-${i}" aria-expanded="${i === 0}" aria-controls="xp-${i}" class="xp-row" style="--row:${i + 1}">
        <span class="xp-dot" aria-hidden="true"></span>
        ${x.period ? `<span class="text-sm text-soft">${esc(x.period)}</span>` : ''}
        <span class="xp-role font-serif">${esc(x.role)}</span>
        <span class="text-soft">${esc(x.place)}</span>
      </button>
      <div id="xp-${i}" role="region" aria-labelledby="xp-tab-${i}" data-xp-panel="${i}" class="xp-panel" ${i === 0 ? '' : 'hidden'} style="--row:${i + 1}">
        <div class="xp-card on-navy night-deep">
          ${x.period ? `<p class="mb-3 text-sm text-soft">${esc(x.period)}</p>` : ''}
          <h3 class="font-serif text-[clamp(2rem,3.4vw,3.25rem)] leading-[1.04] text-balance">${esc(x.role)}</h3>
          <p class="mt-2 text-soft">${esc(x.place)}</p>
          <p class="mt-8 max-w-xl text-lg leading-relaxed">${esc(x.summary)}</p>
          ${x.points?.length ? `<ul class="mt-6 grid gap-3">${x.points.map((t) => `<li class="xp-point">${esc(t)}</li>`).join('')}</ul>` : ''}
          ${x.tags?.length ? `<ul class="mt-auto flex flex-wrap gap-2 pt-8" aria-label="Tools used">${x.tags.map((t) => `<li class="rounded-[4px] border border-soft/50 px-2.5 py-1 text-sm">${esc(t)}</li>`).join('')}</ul>` : ''}
        </div>
      </div>`;

  return `
  <section id="pengalaman" aria-labelledby="h-pengalaman" class="wrap relative ${pad}">
    <h2 id="h-pengalaman" class="${title}">${words('My experience')}</h2>
    <div data-xp-list class="reveal xp mt-12" style="--rows:${n}">
      <span class="xp-rail" aria-hidden="true"><span data-xp-fill class="xp-fill"></span></span>
      <span data-xp-glide class="xp-glide" aria-hidden="true"></span>
      ${c.experience.map(row).join('')}
    </div>
  </section>`;
}

/**
 * Garis diagonal dari sisi kanan yang menyambung Tentang saya ke Skill.
 * Di layar lebar ia lewat di antara judul dan tombol, lalu masuk ke balik panel skill.
 * Di layar lebih kecil ia berhenti di atas judul.
 */
const thread = (() => {
  const line = (id: string, box: string, d: string, width: number, cls: string) =>
    `<svg viewBox="${box}" fill="none" class="absolute top-0 right-0 overflow-visible ${cls}">
      <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="100%" y1="0" x2="${id === 'garis-lebar' ? '46%' : '0'}" y2="100%">
        <stop class="thread-from" /><stop class="thread-to" offset="1" />
      </linearGradient></defs>
      <path data-thread-line d="${d}" pathLength="1" stroke="url(#${id})" stroke-width="${width}" stroke-linecap="round" />
    </svg>`;
  return `<div data-thread class="pointer-events-none absolute inset-x-0 -top-[clamp(4.5rem,9vw,8rem)] -z-1 h-[34rem] overflow-hidden" aria-hidden="true">
    ${line('garis-lebar', '0 0 1280 460', 'M1330 -10C1240 45 1130 130 1010 145S860 95 905 48S1040 45 1000 120S895 170 840 205S640 322 560 371S440 440 380 470', 12, 'w-full max-xl:hidden')}
    ${line('garis-kecil', '0 0 800 150', 'M830 8C765 25 690 84 605 86S505 45 545 16S625 35 585 76S380 103 280 113S60 130 -30 137', 9, 'w-[max(100%,40rem)] xl:hidden')}
  </div>`;
})();

function skills(c: Content) {
  const pick = (label: string, value: string, on = false) =>
    `<button type="button" data-pick="${value}" aria-pressed="${on}" class="pick">${esc(label)}</button>`;

  return `
  <section id="skill" aria-labelledby="h-skill" class="wrap relative ${pad}">
    ${thread}
    ${prop('folder', 'right-[9%] bottom-0 translate-y-[75%] size-[clamp(6rem,10vw,11rem)]')}
    <div class="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
      <h2 id="h-skill" class="${title}">${words('My skills')}</h2>
      <div role="group" aria-label="Choose a skill group" class="reveal flex flex-wrap gap-2">
        ${pick('All', 'all', true)}
        ${c.skills.map((s, i) => pick(s.group, String(i))).join('')}
      </div>
    </div>
    <div class="reveal ${card} relative mt-10 overflow-hidden">
      <ul data-stage class="stage">
        ${c.skills.map((s, g) => s.items.map((item) => `<li data-chip="${g}" data-logo="${item.logo ?? ''}" class="chip ${item.logo ? '' : 'chip-text'}">${item.logo ? toSvg(logos[item.logo], 'chip-logo') : ''}<span>${esc(item.name)}</span></li>`).join('')).join('')}
      </ul>
    </div>
  </section>`;
}

/** Gambar tiap proyek. Kalau `image` diisi di content.ts, tangkapan layar asli yang dipakai. */
function visual(p: Project, c: Content) {
  if (p.image) {
    return `<img src="/images/${esc(p.image)}" alt="Preview of ${esc(p.title)}" width="1440" height="900" loading="lazy" class="aspect-[16/10] w-full max-w-[34rem] rounded-xl object-cover object-top shadow-2xl shadow-ink/25" />`;
  }
  if (p.visual === 'website') {
    return `<div aria-hidden="true" class="on-paper flex aspect-[16/10] w-full max-w-[34rem] flex-col overflow-hidden rounded-xl border border-rule bg-bg text-fg shadow-2xl shadow-ink/25">
      <div class="flex items-center justify-between border-b border-rule px-4 py-2.5"><span class="font-serif text-lg leading-none">${esc(c.name)}</span><span class="flex gap-3 text-xs text-soft"><span>About</span><span>Skills</span><span>Projects</span></span></div>
      <div class="relative flex-1 overflow-hidden">
        <div class="absolute inset-0 grid place-content-center text-[clamp(2.2rem,4.8vw,4.6rem)]">${lockup(c)}</div>
      </div>
    </div>`;
  }
  if (p.visual === 'sampul') {
    return `<div aria-hidden="true" class="on-paper w-full max-w-[34rem] overflow-hidden rounded-xl border border-rule bg-bg text-fg shadow-2xl shadow-ink/25">
      <div class="flex items-center gap-1.5 border-b border-rule px-4 py-3"><span class="size-2.5 rounded-full bg-rule"></span><span class="size-2.5 rounded-full bg-rule"></span><span class="size-2.5 rounded-full bg-rule"></span></div>
      <div class="grid aspect-[16/10] place-content-center gap-3 px-8 text-center">
        <span class="sampul-title">${esc(p.title)}</span>
        ${p.role ? `<span class="text-sm text-soft">${esc(p.role)}</span>` : ''}
      </div>
    </div>`;
  }
  return '';
}

const surfaces = ['on-white', 'on-grey dusk', 'on-navy night-deep'];

function project(p: Project, index: number, c: Content) {
  const link = p.url
    ? `<a href="${esc(p.url)}" target="_blank" rel="noopener" class="mt-6 inline-flex min-h-11 items-center rounded-full border border-current px-5 font-medium transition-colors duration-200 hover:bg-fg hover:text-bg active:opacity-80">Visit website<span class="sr-only">: ${esc(p.title)} (opens in a new tab)</span></a>`
    : '';
  const art = visual(p, c);
  return `<li class="pstack" style="--n:${index}">
    <article data-pcard class="pcard ${surfaces[index % 3]} grid overflow-hidden rounded-[1.75rem] border border-rule bg-bg text-fg ${art ? 'lg:grid-cols-[1fr_1.15fr]' : ''}">
      <div class="flex flex-col justify-between gap-10 p-7 sm:p-10 lg:p-12">
        <p class="text-soft">${p.year ? esc(p.year) : ''}</p>
        <div>
          <h3 class="font-serif text-[clamp(2.25rem,4.2vw,4.25rem)] leading-[1.02] text-balance">${esc(p.title)}</h3>
          ${p.role ? `<p class="mt-3 text-[0.95rem] font-medium tracking-wide text-soft">${esc(p.role)}</p>` : ''}
          <p class="mt-5 max-w-md text-soft">${esc(p.description)}</p>
          <ul class="mt-6 flex flex-wrap gap-2" aria-label="Tools used">
            ${p.tags.map((t) => `<li class="rounded-[4px] border border-soft/50 px-2.5 py-1 text-sm">${esc(t)}</li>`).join('')}
          </ul>
          ${link}
        </div>
      </div>
      ${art ? `<div data-tilt class="m-3 mt-0 grid min-h-[20rem] place-items-center overflow-hidden rounded-[1.25rem] bg-fg/8 p-6 sm:p-10 lg:mt-3 lg:ml-0"><div data-tilt-pop class="grid w-full place-items-center">${art}</div></div>` : ''}
    </article>
  </li>`;
}

function projects(c: Content) {
  return `
  <section id="proyek" aria-labelledby="h-proyek" class="wrap relative ${pad}">
    ${prop('hash', 'left-[10%] -bottom-[1%] size-[clamp(6rem,10vw,11rem)]')}
    <h2 id="h-proyek" class="${title}">${words('My projects')}</h2>
    <ol class="mt-12 grid gap-5">
      ${c.projects.map((p, i) => project(p, i, c)).join('')}
    </ol>
  </section>`;
}

function footer(c: Content) {
  const email = c.contact.email
    ? `<div class="flex flex-wrap items-center gap-3">
        <a href="mailto:${esc(c.contact.email)}" class="inline-flex min-h-12 items-center rounded-full bg-paper px-6 text-[clamp(1rem,1.2vw,1.125rem)] font-medium text-ink transition-shadow duration-200 [overflow-wrap:anywhere] hover:shadow-[0_0_0_3px_var(--color-accent)] active:opacity-80">${esc(c.contact.email)}</a>
        <button type="button" data-copy="${esc(c.contact.email)}" class="min-h-12 min-w-40 rounded-full border border-soft px-6 font-medium transition-[border-color,box-shadow] duration-200 hover:border-accent hover:shadow-[0_0_0_1px_var(--color-accent)] active:opacity-80"><span aria-live="polite">Copy email</span></button>
      </div>`
    : `<p class="text-soft">Email coming soon.</p>`;
  const links = c.contact.links
    .map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener" class="inline-flex min-h-12 items-center rounded-full border border-soft px-6 font-medium transition-[border-color,box-shadow] duration-200 hover:border-accent hover:shadow-[0_0_0_1px_var(--color-accent)] active:opacity-80">${esc(l.label)}<span class="sr-only"> (opens in a new tab)</span></a>`)
    .join('');

  return `
  <footer id="kontak" class="p-3 pt-[clamp(2rem,5vw,5rem)] sm:p-4">
    <div class="on-navy night-deep footer-panel relative overflow-hidden rounded-[1.75rem] text-fg sm:rounded-[2.5rem]">
      <div class="grid items-center gap-6 px-[clamp(1.5rem,5vw,5rem)] pt-8 lg:grid-cols-[1.3fr_1fr] lg:pt-10">
        <h2 class="split font-serif text-[clamp(2.6rem,6vw,6.5rem)] leading-[0.95]">${words('Let’s connect.')}</h2>
        <div class="reveal">
          <p class="mb-4 text-soft">${esc(c.contact.note)}</p>
          ${email}
          ${links ? `<div class="mt-3 flex flex-wrap gap-3">${links}</div>` : ''}
        </div>
      </div>
      <div class="mt-6 flex flex-col gap-x-10 gap-y-3 px-[clamp(1.5rem,5vw,5rem)] md:flex-row-reverse md:items-end md:justify-between lg:mt-8">
        <div class="flex flex-wrap items-center gap-x-8 text-[0.95rem] md:pb-4">
          <p>&copy; <span data-year></span> ${esc(c.name)}</p>
          <a href="#beranda" class="link-line">Back to top</a>
        </div>
        <p class="bigname night-text" aria-hidden="true">${[...c.name].map((ch) => `<span data-letter>${esc(ch)}</span>`).join('')}</p>
      </div>
    </div>
  </footer>`;
}

export function renderPage(c: Content) {
  return `<canvas data-props class="props" aria-hidden="true"></canvas>${draftBar(c)}${header(c)}
  <main id="isi-utama">${hero(c)}${about(c)}${experience(c)}${skills(c)}${projects(c)}</main>
  ${footer(c)}`;
}
