import { Color } from 'three';
import { logos, type LogoName } from './logos';
import { buildLogo, createView } from './three-kit';

/** Keadaan satu chip yang dibutuhkan untuk menggambar logonya. Posisi dihitung dari pojok kiri atas panggung. */
export interface LogoState {
  name: LogoName;
  x: number;
  y: number;
  size: number;
  tiltX: number;
  spin: number;
  roll: number;
  /** 0 berwarna penuh, 1 menyatu dengan latar kartu. */
  dim: number;
}

const faded = new Color('#ffffff');

/** Menggambar logo 3D di atas panggung skill. */
export function createLogoStage(canvas: HTMLCanvasElement, names: LogoName[]) {
  const view = createView(canvas, 2);
  const items = names.map((name) => {
    const built = buildLogo(logos[name]);
    view.scene.add(built.group);
    return { ...built, colors: built.materials.map((m) => m.color.clone()) };
  });
  let W = 0;
  let H = 0;
  return {
    resize(w: number, h: number) {
      W = w;
      H = h;
      view.resize(w, h);
    },
    draw(states: LogoState[]) {
      states.forEach((s, i) => {
        const { group, materials, colors } = items[i];
        group.position.set(s.x - W / 2, H / 2 - s.y, 0);
        group.rotation.set(s.tiltX, s.spin, s.roll);
        group.scale.setScalar(s.size);
        materials.forEach((m, k) => m.color.copy(colors[k]).lerp(faded, s.dim));
      });
      view.render();
    },
  };
}
