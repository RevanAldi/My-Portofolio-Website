import {
  BufferAttribute, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, Mesh, MeshStandardMaterial,
  PerspectiveCamera, PMREMGenerator, Scene, Vector3, WebGLRenderer, type BufferGeometry, type Shape,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { toSvg, type Logo } from './logos';

const DISTANCE = 1500;

/** Panggung 3D yang satuannya piksel: posisi (0, 0) tepat di tengah kanvas. */
export function createView(canvas: HTMLCanvasElement, maxRatio: number) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxRatio));
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  pmrem.dispose();

  // Cahaya utama dari kiri atas, pengisi lembut dari langit dan lantai.
  const key = new DirectionalLight(0xffffff, 1.7);
  key.position.set(-0.6, 1, 1.1);
  scene.add(key, new HemisphereLight(0xf2f6ff, 0x1b2740, 0.9));

  const camera = new PerspectiveCamera(40, 1, 100, 4000);
  camera.position.z = DISTANCE;
  const resize = (w: number, h: number) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = (2 * Math.atan(h / 2 / DISTANCE) * 180) / Math.PI;
    camera.updateProjectionMatrix();
  };
  return { renderer, scene, resize, render: () => renderer.render(scene, camera) };
}

/** Bentuk datar diberi tebal dengan tepi membulat, lalu permukaannya dihaluskan. */
export const puff = (shapes: Shape[], depth: number, bevel: number): BufferGeometry =>
  toCreasedNormals(
    new ExtrudeGeometry(shapes, {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: 14,
    }),
    0.75,
  );

/**
 * Gradasi dari warna asli di kiri atas ke hitam di kanan bawah. `floor` adalah sisa warna
 * di ujung gelap: 0 hitam penuh, 1 tanpa gradasi. Disimpan sebagai pengali warna di tiap titik, jadi ikut berputar bersama bendanya.
 */
export function shade(group: Group, floor = 0.004) {
  group.updateMatrixWorld(true);
  const points: { mesh: Mesh; values: number[] }[] = [];
  let min = Infinity;
  let max = -Infinity;
  const v = new Vector3();
  group.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const position = node.geometry.getAttribute('position');
    const values: number[] = [];
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld);
      const d = v.y - v.x * 0.45;
      values.push(d);
      min = Math.min(min, d);
      max = Math.max(max, d);
    }
    points.push({ mesh: node, values });
  });
  for (const { mesh, values } of points) {
    const colors = new Float32Array(values.length * 3);
    values.forEach((d, i) => colors.fill(floor + (1 - floor) * Math.min(1, (((d - min) / (max - min)) * 1.25) ** 2.6), i * 3, i * 3 + 3));
    mesh.geometry.setAttribute('color', new BufferAttribute(colors, 3));
  }
}

/** Logo 3D dengan lebar atau tinggi terbesar 1 satuan. */
export function buildLogo(logo: Logo) {
  const [w, h] = logo.size;
  const unit = Math.max(w, h) / 24;
  const inner = new Group();
  const materials: MeshStandardMaterial[] = [];
  let top = 0;
  const { paths } = new SVGLoader().parse(toSvg(logo));
  paths.forEach((path, i) => {
    const { color, z = 0, depth = 2.4 } = logo.layers[i];
    const bevel = 0.28 * unit;
    const geometry = puff(path.toShapes(), Math.max(0.1, depth * unit - bevel * 2), bevel);
    const material = new MeshStandardMaterial({ color, roughness: 0.48, metalness: 0, vertexColors: true });
    const mesh = new Mesh(geometry, material);
    mesh.position.set(-w / 2, -h / 2, z * unit);
    top = Math.max(top, (z + depth) * unit);
    materials.push(material);
    inner.add(mesh);
  });
  inner.children.forEach((m) => (m.position.z -= top / 2));
  // Sumbu y SVG mengarah ke bawah, sedangkan Three.js ke atas, jadi dibalik di sini.
  const flip = new Group();
  flip.add(inner);
  flip.scale.set(1 / (24 * unit), -1 / (24 * unit), 1 / (24 * unit));
  const group = new Group();
  group.add(flip);
  // Warna merek tetap dominan, hanya menggelap di ujung.
  shade(group, 0.22);
  return { group, materials };
}
