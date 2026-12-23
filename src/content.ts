// Semua isi website ada di file ini.
// Selama isDraft bernilai true, website menampilkan pita "konten masih contoh".

import type { LogoName } from './logos';

/** Satu skill. Tanpa `logo`, skill tampil sebagai label tulisan. Daftar logo ada di src/logos.ts. */
export interface Skill {
  name: string;
  logo?: LogoName;
}

export interface Project {
  title: string;
  /** Peranmu di proyek ini. */
  role?: string;
  year?: string;
  description: string;
  tags: string[];
  url?: string;
  /** Nama file tangkapan layar di public/images/. Kalau diisi, menggantikan gambar bawaan. */
  image?: string;
  /** Gambar bawaan selama belum ada tangkapan layar. 'sampul' = jendela browser berisi nama proyek. */
  visual?: 'website' | 'sampul';
}

/** Satu pengalaman: organisasi, kepanitiaan, magang, lomba, atau kerja lepas. */
export interface Experience {
  /** Contoh: '2025' atau '2025 to 2026'. Kosongkan kalau belum ada. */
  period?: string;
  role: string;
  place: string;
  summary: string;
  /** Hal yang kamu kerjakan, satu kalimat pendek per poin. */
  points?: string[];
  tags?: string[];
}

/** Kartu kecil di Tentang saya: isinya kalimat (text) atau poin (points). */
export interface Note {
  title: string;
  text?: string;
  points?: string[];
}

export const content = {
  isDraft: false,

  // Gaya huruf: 'jakarta' (Plus Jakarta Sans) atau 'serif' (huruf versi sebelumnya).
  font: 'jakarta' as 'jakarta' | 'serif',

  name: 'Revan',
  fullName: 'Revan Aldiansya Wicahyo',
  // Tulisan besar di beranda: sapaan kecil, lalu baris-baris besarnya.
  hero: { greeting: 'Welcome to', lines: ["Revan's", 'Portfolio'] },
  // Tulisan di kiri bawah beranda, di atas tombol.
  role: 'Information System and Technology Student',

  // Taruh file CV di folder public/, lalu tulis namanya di sini. Contoh: 'cv-revan.pdf'
  cvFile: '',

  about: {
    lead: "Hi, I'm Revan Aldiansya Wicahyo, an Information System and Technology student at Institut Teknologi Bandung.",
    body: [
      { title: 'Currently learning', points: ['Data science', 'Product manager'] },
      { title: 'Education', points: ['Institut Teknologi Bandung, Information System and Technology', 'SMAN 8 Jakarta (high school)'] },
    ] as Note[],
    facts: [
      ['Status', 'University student'],
      ['Focus', 'Product manager'],
      ['Languages', 'Indonesian, English'],
    ] as [string, string][],
  },

  // Pengalaman, urut dari yang terbaru.
  experience: [
    {
      period: '2026 to now',
      role: 'Member and Technology Development intern',
      place: 'Himpunan Mahasiswa Teknik Informatika (HMIF ITB)',
      summary: 'As an intern in the Technology Development division, I work as a project manager.',
      points: ['Manage the HMIF company profile website project, from splitting tasks to launch.'],
      tags: ['GitHub'],
    },
    {
      period: '2026',
      role: 'Top 10 Finalist IBCC Brand UI',
      place: 'International Business Case Competition Brand UI (FIA UI)',
      summary: 'With my team, I built a business solution for OTO Finance called OTO GOAL.',
      points: ['Studied the OTO Finance case and shaped OTO GOAL as our answer.'],
    },
    {
      period: '2025 to now',
      role: 'Member and IT Agency intern',
      place: 'Techno Entrepreneur Club (TEC ITB)',
      summary: 'I joined the TEC IT Agency, the team that builds digital products for TEC and its members.',
      points: [
        'Built a portfolio website.',
        'Built the official TEC ITB website.',
        'Created UpSkill, a data science program to prepare members for competitions.',
      ],
      tags: ['TypeScript', 'Figma', 'GitHub'],
    },
    {
      period: '2025 to 2026',
      role: 'Head of Internal Relations',
      place: 'STEI-K ITB Class of 2025 Board',
      summary: 'Led the team that keeps students in our year close and connected.',
      points: [
        'Planned activities that bring students in our year closer.',
        'Connected students in our year with the class board.',
      ],
    },
    {
      period: '2024 to 2025',
      role: 'Project Officer, Bakti Sosial in TeSIS',
      place: 'Kemasyarakatan SMAN 8 Jakarta',
      summary: 'Led the community service program at TeSIS, the main research and community service event of SMAN 8 Jakarta.',
      points: [
        'Coordinated the planning and running of the program with the committee.',
        'Connected the committee with the local community where the event took place.',
      ],
    },
  ] as Experience[],

  skills: [
    {
      group: 'Languages and web',
      items: [
        { name: 'HTML', logo: 'html' },
        { name: 'Tailwind CSS', logo: 'tailwind' },
        { name: 'JavaScript', logo: 'javascript' },
        { name: 'TypeScript', logo: 'typescript' },
        { name: 'Java', logo: 'java' },
        { name: 'C', logo: 'c' },
        { name: 'Python', logo: 'python' },
      ] as Skill[],
    },
    {
      group: 'Data and hardware',
      items: [
        { name: 'MySQL', logo: 'mysql' },
        { name: 'Google Colab', logo: 'colab' },
        { name: 'Arduino Uno', logo: 'arduino' },
        { name: 'Cisco', logo: 'cisco' },
      ] as Skill[],
    },
    {
      group: 'Tools',
      items: [
        { name: 'Figma', logo: 'figma' },
        { name: 'VS Code', logo: 'vscode' },
        { name: 'Git', logo: 'git' },
        { name: 'GitHub', logo: 'github' },
      ] as Skill[],
    },
  ],

  projects: [
    {
      title: 'Portfolio website',
      role: 'Designer and developer',
      year: '2026',
      description:
        'A personal website to introduce myself professionally: my background, experience, skills, and projects on one page that works well on phones and laptops.',
      tags: ['TypeScript', 'Tailwind CSS', 'Vite', 'GitHub'],
      visual: 'website',
    },
    {
      title: 'TEC official website',
      role: 'Frontend developer',
      description:
        'The official website of Techno Entrepreneur Club ITB, the professional face of the club.',
      tags: ['TypeScript', 'Figma', 'GitHub'],
      url: 'https://tec-itb.com/',
      image: 'tec.jpg',
    },
    {
      title: 'TEC Festival website',
      role: 'UI/UX designer',
      description:
        'The main information hub for TEC Festival competitions by TEC ITB: the Business Case Competition, the Business Plan Competition, and SharkTEC.',
      tags: ['Figma', 'GitHub'],
      url: 'https://tec-itb.com/tecfest',
      image: 'tecfest.jpg',
    },
    {
      title: 'HMIF company profile',
      role: 'Project manager',
      description:
        'The profile website of HMIF ITB, the student association for Informatics and Information System and Technology students at ITB. It shows who they are, their activities, and their achievements.',
      tags: ['GitHub'],
      url: 'https://www.hmif.dev/',
      image: 'hmif.jpg',
    },
    {
      title: 'AIAA ITB website',
      role: 'UI/UX designer',
      description:
        'The website of AIAA ITB, a student body under KMPN ITB, the aeronautics student association at ITB.',
      tags: ['Figma', 'GitHub'],
      image: 'aiaa.jpg',
    },
  ] as Project[],

  contact: {
    note: 'Open to internships, projects, and chats about data, products, and the web.',
    email: 'revanaldiansya17@gmail.com',
    // Link lain, misalnya GitHub atau Instagram, bisa ditambah dengan format yang sama.
    links: [{ label: 'LinkedIn', url: 'https://www.linkedin.com/in/revan-aldiansya-wicahyo-07715137b/' }] as { label: string; url: string }[],
  },
};

export type Content = typeof content;
