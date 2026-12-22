import * as T from 'three';
import { tableware, disposeTableware } from './tablewareGeometry';

type Anchor = { x: number; y: number; size: number };

// Use CSS pixels in the camera plane so the models land on their shelf slots.
export function createStage(canvas: HTMLCanvasElement, models: number[]) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });

  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10000);
  camera.position.z = 4000;
  const scene = new T.Scene();
  const key = new T.DirectionalLight(0xfff7ec, 2.15);
  key.position.set(-3, 5, 4);
  const rim = new T.DirectionalLight(0xffeedc, 2.3);
  rim.position.set(2, 3, -4);
  scene.add(key, rim, new T.HemisphereLight(0xfffdfa, 0xb6a47e, 1.7));
  const objects = models.map((i) => tableware(i));
  const spins = models.map(() => 0);
  const previous = models.map(() => 0);
  scene.add(...objects);
  const panel = canvas.parentElement!;
  const focus = panel.querySelector<HTMLElement>('.objectSurface')!;
  const slots = Array.from(panel.querySelectorAll<HTMLElement>('.shelfSlot'));
  const previews = slots.map((slot) => slot.querySelector('canvas')!);
  let width = 0,
    height = 0;
  let center: Anchor,
    anchors: Anchor[] = [];
  function resize() {
    const bounds = panel.getBoundingClientRect();
    const w = bounds.width,
      h = bounds.height;
    if (!w || !h) return;
    if (w !== width || h !== height) {
      width = w;
      height = h;
      const ratio = Math.min(
        window.devicePixelRatio,
        1.5,
        Math.sqrt(1700000 / (w * h)),
      );
      renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
    }
    Object.assign(camera, { left: 0, right: w, top: h, bottom: 0 });
    camera.updateProjectionMatrix();
    function measure(node: HTMLElement): Anchor {
      const box = node.getBoundingClientRect();
      return {
        x: box.left - bounds.left + box.width / 2,
        y: bounds.bottom - box.bottom + box.height / 2,
        size: Math.min(box.width, box.height),
      };
    }
    center = measure(focus);
    anchors = slots.map(measure);
  }
  function pose(i: number, t: number, time: number) {
    const model = objects[i],
      kind = models[i],
      slot = anchors[i];
    if (previous[i] === 1 || previous[i] === 0)
      spins[i] = Math.round((time * 0.33) / (2 * Math.PI)) * 2 * Math.PI;
    previous[i] = t;
    const arc = 4 * t * (1 - t);
    // Use opposite sides of the central axis while both pieces are in flight.
    const bend = (i % 2 === 0 ? -1 : 1) * center.size * 0.235 * arc;
    const x = T.MathUtils.lerp(slot.x, center.x, t) + bend;
    const y = T.MathUtils.lerp(slot.y, center.y, t) + arc * center.size * 0.055;
    model.position.set(x, y, 700 * t + i * 14);
    const scale = T.MathUtils.lerp(
      slot.size * 0.285,
      center.size * 0.258,
      t * t,
    );
    model.scale.setScalar(scale);
    const utensil = kind === 3 || kind === 4;
    const tilt = Math.sin(time * 0.53);
    const roll = Math.sin(time * 0.31);
    if (utensil) {
      model.rotation.set(
        0.1 + tilt * 0.17 * t,
        roll * 0.82 * t + arc * 0.72,
        -0.52 + 0.19 * tilt * t,
        'ZXY',
      );
    } else {
      const base = [0.31, 0.91, 0.58, 0, 0, 0.91, 0.85][kind];
      const rest = [0.38, 1.03, 0.65, 0, 0, 1.04, 0.93][kind];
      const spin = time * 0.33 - spins[i];
      model.rotation.set(
        T.MathUtils.lerp(rest, base + 0.16 * tilt, t) + arc * 0.26,
        spin * t + arc * 0.48,
        -0.13 + 0.13 * roll * t,
        'ZXY',
      );
    }
  }

  // Render the exact resting poses once at high resolution. Copy the strip
  // before WebGL discards its back buffer, then reuse it even after resize.
  const tile = 160;
  const stripWidth = tile * models.length;
  renderer.setSize(stripWidth, tile, false);
  Object.assign(camera, { left: 0, right: stripWidth, top: tile, bottom: 0 });
  camera.updateProjectionMatrix();
  center = { x: 0, y: 0, size: tile };
  anchors = models.map((_, i) => ({
    x: (i + 0.5) * tile,
    y: tile / 2,
    size: tile / 1.2,
  }));
  models.forEach((_, i) => pose(i, 0, 0));
  renderer.render(scene, camera);
  previews.forEach((preview, i) => {
    preview.width = preview.height = tile;
    preview
      .getContext('2d')!
      .drawImage(canvas, i * tile, 0, tile, tile, 0, 0, tile, tile);
  });
  const observer = new ResizeObserver(resize);
  [panel, focus, ...slots].forEach((el) => observer.observe(el));
  resize();
  return {
    resize,
    draw(weights: number[], time: number) {
      objects.forEach((model, i) => {
        const moving = weights[i] > 0;
        if (moving !== previous[i] > 0) previews[i].hidden = moving;
        model.visible = moving;
        if (moving) pose(i, weights[i], time);
        else previous[i] = 0;
      });
      renderer.render(scene, camera);
    },
    dispose() {
      observer.disconnect();
      objects.forEach(disposeTableware);
      renderer.dispose();
    },
  };
}
