import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { builders, ease, type Model } from './models';

/** Where each finished piece floats while the page title is on screen. */
const OPENING: Record<string, { wide: number[]; tall: number[] }> = {
  // x and y as a share of the panel, then size as a share of the focus size
  sugarcane: { wide: [0.865, 0.33, 0.5], tall: [0.77, 0.105, 0.45] },
  areca: { wide: [0.14, 0.31, 0.52], tall: [0.21, 0.11, 0.41] },
  paper: { wide: [0.72, 0.77, 0.4], tall: [0.8, 0.79, 0.4] },
  wood: { wide: [0.27, 0.77, 0.34], tall: [0.19, 0.785, 0.38] },
  tissue: { wide: [0.915, 0.79, 0.3], tall: [0.5, 0.835, 0.32] },
};

/** The length of the opening, in chapters. */
export const OPENING_LENGTH = 0.6;

/**
 * How far through a chapter each part runs. The piece arrives, the three steps
 * play, then the finished pieces rest before the next material.
 */
export const stepOf = (local: number) =>
  Math.max(0, Math.min(1, (local - 0.05) / 0.77));

export function createStage(
  canvas: HTMLCanvasElement,
  focus: HTMLElement,
  slugs: string[],
) {
  const panel = canvas.parentElement!;
  const small = window.matchMedia('(max-width: 767px)').matches;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const light = pmrem.fromScene(room, 0.05);
  scene.environment = light.texture;
  scene.environmentIntensity = 0.58;
  room.dispose();
  pmrem.dispose();
  const sun = new T.DirectionalLight(0xfff6ea, 1.5);
  sun.position.set(-4.5, 7, 6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  const rim = new T.DirectionalLight(0xffffff, 0.9);
  rim.position.set(5, 3, -5);
  scene.add(
    sun,
    sun.target,
    rim,
    new T.HemisphereLight(0xffffff, 0xe6dcc4, 0.6),
  );

  const FOV = 22,
    DISTANCE = 26;
  const camera = new T.PerspectiveCamera(FOV, 1, 1, 60);
  camera.position.z = DISTANCE;

  // A soft shadow under whatever is on show
  const dark = document.createElement('canvas');
  dark.width = dark.height = 128;
  const c = dark.getContext('2d')!;
  const fade = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, 'rgba(38,34,16,.5)');
  fade.addColorStop(0.45, 'rgba(38,34,16,.22)');
  fade.addColorStop(1, 'rgba(38,34,16,0)');
  c.fillStyle = fade;
  c.fillRect(0, 0, 128, 128);
  const ground = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(dark),
      transparent: true,
      depthWrite: false,
    }),
  );
  ground.renderOrder = -1;
  scene.add(ground);

  const models = slugs.map((slug) => {
    const model: Model = builders[slug]({ small });
    const holder = new T.Group();
    holder.add(model.root);
    scene.add(holder);
    return { slug, model, holder };
  });

  let width = 0,
    height = 0,
    unit = 1,
    spot = { x: 0, y: 0, size: 1 };
  function resize() {
    const box = panel.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const target = focus.getBoundingClientRect();
    if (box.width !== width || box.height !== height) {
      width = box.width;
      height = box.height;
      const ratio = Math.min(
        window.devicePixelRatio,
        small ? 2 : 1.75,
        Math.sqrt(3600000 / (width * height)),
      );
      renderer.setPixelRatio(Math.max(0.75, ratio));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    unit = (2 * DISTANCE * Math.tan((FOV * Math.PI) / 360)) / height;
    spot = {
      x: target.left - box.left + target.width / 2,
      y: target.top - box.top + target.height / 2,
      // The widest arrangement is about 5.6 units across and 4.6 tall.
      size: Math.min(target.width / 5.6, target.height / 4.6) * unit,
    };
  }
  const place = (g: T.Object3D, x: number, y: number) =>
    g.position.set((x - width / 2) * unit, (height / 2 - y) * unit, 0);

  const look = { x: 0, y: 0 };
  const observer = new ResizeObserver(resize);
  observer.observe(panel);
  observer.observe(focus);
  resize();

  return {
    resize,
    /** `at` counts in chapters: 0 is the title, OPENING_LENGTH the first one. */
    draw(at: number, time: number, pointer: { x: number; y: number }) {
      look.x += (pointer.x - look.x) * 0.06;
      look.y += (pointer.y - look.y) * 0.06;
      const opening = 1 - ease(0.1, OPENING_LENGTH * 0.92, at);
      let strongest = 0;
      models.forEach(({ slug, model, holder }, i) => {
        const local = at - OPENING_LENGTH - i;
        const last = i === models.length - 1;
        const arrive = ease(-0.07, 0.07, local);
        const leave = last ? 0 : ease(0.9, 1.0, local);
        const shown = arrive * (1 - leave);
        const bob = Math.sin(time * 0.7 + i * 1.7);
        if (opening > 0.001) {
          const [x, y, size] = OPENING[slug][width > height ? 'wide' : 'tall'];
          model.update(1, time);
          holder.visible = true;
          place(
            holder,
            (x + (x - 0.5) * (1 - opening) * 0.9) * width,
            (y + (y - 0.5) * (1 - opening) * 0.9) * height +
              bob * height * 0.008,
          );
          holder.scale.setScalar(
            spot.size *
              size *
              (0.35 + 0.65 * opening) *
              Math.min(1, opening * 3),
          );
          holder.rotation.set(
            look.y * 0.16 + bob * 0.03,
            look.x * 0.24 + (1 - opening) * 1.2,
            bob * 0.035,
          );
          return;
        }
        holder.visible = shown > 0.001;
        if (!holder.visible) return;
        model.update(stepOf(local), time);
        place(
          holder,
          spot.x,
          spot.y +
            (1 - arrive) * height * 0.32 -
            leave * height * 0.34 +
            bob * height * 0.006,
        );
        holder.scale.setScalar(spot.size * (0.55 + 0.45 * shown));
        holder.rotation.set(
          look.y * 0.12 - leave * 0.5 + (1 - arrive) * 0.4,
          look.x * 0.2 + leave * 0.7,
          0,
        );
        strongest = Math.max(strongest, shown);
      });
      ground.visible = strongest > 0.01;
      place(ground, spot.x, spot.y + (2.55 * spot.size) / unit);
      ground.position.z = -3;
      ground.scale.set(6.4 * spot.size * strongest, 1 * spot.size, 1);

      const reach = spot.size * 4.5;
      const shade = sun.shadow.camera;
      if (opening > 0.001) {
        const w = (width * unit) / 2;
        sun.target.position.set(0, 0, 0);
        sun.position.set(-4.5, 7, 6.5).multiplyScalar(1.6);
        Object.assign(shade, { left: -w, right: w, top: w, bottom: -w });
      } else {
        sun.target.position.set(
          (spot.x - width / 2) * unit,
          (height / 2 - spot.y) * unit,
          0,
        );
        sun.position
          .set(-4.5, 7, 6.5)
          .multiplyScalar(1.6)
          .add(sun.target.position);
        Object.assign(shade, {
          left: -reach,
          right: reach,
          top: reach,
          bottom: -reach,
        });
      }
      shade.near = 1;
      shade.far = 40;
      shade.updateProjectionMatrix();
      renderer.render(scene, camera);
    },
    dispose() {
      observer.disconnect();
      const seen = new Set<{ dispose: () => void }>();
      scene.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        if (o instanceof T.InstancedMesh) o.dispose();
        seen.add(o.geometry);
        for (const m of [o.material].flat() as T.MeshStandardMaterial[]) {
          seen.add(m);
          if (m.map) seen.add(m.map);
          if (m.bumpMap) seen.add(m.bumpMap);
        }
      });
      seen.forEach((x) => x.dispose());
      light.dispose();
      renderer.dispose();
    },
  };
}
