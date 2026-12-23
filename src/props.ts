import { CapsuleGeometry, Group, Mesh, MeshStandardMaterial, Shape, Vector3 } from 'three';
import { createView, puff, shade } from './three-kit';

const V = (x: number, y: number, z = 0) => new Vector3(x, y, z);
const UP = V(0, 1);

/** Batang bulat dari titik a ke b. */
function rod(a: Vector3, b: Vector3, r: number, m: MeshStandardMaterial) {
  const mesh = new Mesh(new CapsuleGeometry(r, a.distanceTo(b), 12, 28), m);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  return mesh;
}

/** Persegi bersudut bulat, mulai dari pojok kiri bawah. */
function rounded(x: number, y: number, w: number, h: number, r: number) {
  const s = new Shape();
  const P = Math.PI;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -P / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, P / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, P / 2, P, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, P, P * 1.5, false);
  return s;
}

/** Semua bentuk muat dalam kotak 2 x 2. `base` adalah kemiringan diamnya. */
const shapes: Record<string, { base: [number, number, number]; make: (m: MeshStandardMaterial) => Group }> = {
  puzzle: {
    base: [0.3, -0.45, 0.35],
    make: (m) => {
      // Dua sisi bertonjolan, dua sisi berlekuk. `half` setengah sisi, `r` jari-jari tonjolan.
      const half = 0.58;
      const r = 0.19;
      const out = 0.13;
      const neck = Math.sqrt(r * r - out * out);
      const tilt = Math.asin(out / r);
      const P = Math.PI;
      const s = new Shape();
      s.moveTo(-half, -half);
      s.lineTo(-neck, -half);
      s.absarc(0, -half + out, r, P + tilt, -tilt, true);
      s.lineTo(half, -half);
      s.lineTo(half, -neck);
      s.absarc(half + out, 0, r, -P / 2 - tilt, P / 2 + tilt, false);
      s.lineTo(half, half);
      s.lineTo(neck, half);
      s.absarc(0, half + out, r, -tilt, P + tilt, false);
      s.lineTo(-half, half);
      s.lineTo(-half, neck);
      s.absarc(-half + out, 0, r, P / 2 + tilt, -P / 2 - tilt, true);
      s.lineTo(-half, -half);
      const mesh = new Mesh(puff([s], 0.22, 0.05), m);
      mesh.position.z = -0.11;
      return new Group().add(mesh);
    },
  },
  tag: {
    base: [0.2, -0.45, -0.1],
    make: (m) =>
      new Group().add(
        rod(V(-0.42, 0.4), V(-0.84, 0), 0.14, m), rod(V(-0.84, 0), V(-0.42, -0.4), 0.14, m),
        rod(V(0.14, 0.58), V(-0.14, -0.58), 0.14, m),
        rod(V(0.42, 0.4), V(0.84, 0), 0.14, m), rod(V(0.84, 0), V(0.42, -0.4), 0.14, m),
      ),
  },
  hash: {
    base: [0.35, 0.5, 0.15],
    make: (m) =>
      new Group().add(
        rod(V(-0.2, 0.72), V(-0.36, -0.72), 0.13, m), rod(V(0.36, 0.72), V(0.2, -0.72), 0.13, m),
        rod(V(-0.72, 0.28), V(0.76, 0.28), 0.13, m), rod(V(-0.76, -0.28), V(0.72, -0.28), 0.13, m),
      ),
  },
  folder: {
    base: [0.2, -0.45, 0.06],
    make: (m) => {
      // Lembar belakang dengan tab di kiri atas, lalu penutup depan yang lebih tebal.
      const slab = (s: Shape, depth: number, bevel: number, z: number) => {
        const mesh = new Mesh(puff([s], depth, bevel), m);
        mesh.position.z = z;
        return mesh;
      };
      return new Group().add(
        slab(rounded(-0.82, 0.1, 0.75, 0.6, 0.14), 0.06, 0.05, -0.14),
        slab(rounded(-0.82, -0.6, 1.64, 1.12, 0.16), 0.06, 0.05, -0.14),
        slab(rounded(-0.86, -0.64, 1.72, 0.98, 0.18), 0.1, 0.08, 0.04),
      );
    },
  },
  cursor: {
    base: [0.2, -0.5, 0.1],
    make: (m) => {
      const s = new Shape();
      [[-0.62, 0.86], [0.62, -0.02], [0.08, -0.16], [0.36, -0.74], [0.1, -0.86], [-0.18, -0.28], [-0.56, -0.62]].forEach(([x, y], i) =>
        i ? s.lineTo(x, y) : s.moveTo(x, y),
      );
      const mesh = new Mesh(puff([s], 0.14, 0.1), m);
      mesh.position.z = -0.07;
      return new Group().add(mesh);
    },
  },
};

// Warna terang benda 3D. Gradasinya ke hitam dibuat oleh shade().
const tint = '#3b3f6b';

/** Benda 3D lembut di belakang halaman, satu sampai tiga di tiap layar. */
export function initProps(motion: boolean, isPaused: () => boolean) {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-props]')!;
  const view = createView(canvas, 1.75);
  const material = new MeshStandardMaterial({ color: tint, roughness: 0.62, metalness: 0, vertexColors: true });

  const items = [...document.querySelectorAll<HTMLElement>('[data-prop]')].map((el, i) => {
    const { base, make } = shapes[el.dataset.prop!];
    const group = make(material);
    shade(group);
    view.scene.add(group);
    // Benda yang menempel di samping judul tidak ikut bergeser saat digulir.
    return { el, group, base, phase: i * 2.1, loose: 'anchor' in el.dataset ? 0 : 1 };
  });

  let begin = -1;
  let W = 0;
  let H = 0;
  let t = 0;
  let last = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

  const draw = (now: number) => {
    if (motion) requestAnimationFrame(draw);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (motion && !isPaused()) {
      t += dt;
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 3);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 3);
    }

    if (begin < 0) begin = now;
    // Benda membesar dari nol saat pertama muncul.
    const enter = motion ? 1 - (1 - Math.min(1, (now - begin) / 1200)) ** 3 : 1;

    for (const { el, group, base, phase, loose } of items) {
      const r = el.getBoundingClientRect();
      group.visible = r.bottom > -200 && r.top < H + 200;
      if (!group.visible) continue;
      const mid = (r.top + r.height / 2 - H / 2) / H;
      const float = Math.sin(t * 0.6 + phase);
      group.position.set(
        r.left + r.width / 2 - W / 2 + pointer.sx * 14 * loose,
        -(mid * H) * (motion ? 1 - 0.12 * loose : 1) + float * r.width * 0.06 - pointer.sy * 10 * loose,
        0,
      );
      // Berayun pelan sendiri, dan berputar mengikuti gulir.
      const turn = motion ? mid * (0.3 + 0.7 * loose) : 0;
      group.rotation.set(
        base[0] + Math.sin(t * 0.45 + phase) * 0.16 + turn * 0.5 + pointer.sy * 0.15,
        base[1] + Math.cos(t * 0.38 + phase) * 0.3 + turn * 1.3 + pointer.sx * 0.25,
        base[2] + float * 0.07,
      );
      group.scale.setScalar(Math.max(0.001, enter) * (r.width / 2));
    }
    view.render();
  };

  const resize = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    view.resize(W, H);
    if (!motion) draw(0);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  if (motion) {
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = (e.clientX / W - 0.5) * 2;
      pointer.y = (e.clientY / H - 0.5) * 2;
    });
    requestAnimationFrame(draw);
  } else {
    window.addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
  }
}
