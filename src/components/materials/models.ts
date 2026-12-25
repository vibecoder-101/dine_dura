import * as T from 'three';
import { tableware } from '../tablewareGeometry';

/**
 * One 3D story for each material. `update(q, time)` draws it anywhere between
 * q = 0 (as it grows) and q = 1 (the finished pieces), in both directions.
 * The three steps on the page are the thirds of q.
 */
export type Model = {
  root: T.Group;
  update: (q: number, time: number) => void;
};
export type Quality = { small: boolean };

const TAU = Math.PI * 2;
const { lerp } = T.MathUtils;
export const ease = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const between = (a: number, b: number, x: number) =>
  Math.max(0, Math.min(1, (x - a) / (b - a)));

/** The same "random" layout on every visit. */
function dice(seed: number) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return (n - 1) / 2147483646;
  };
}

function drawing(size: number, paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  paint(canvas.getContext('2d')!);
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 8;
  return map;
}

/** Short pressed fibres, used as a height map on sugarcane and tissue. */
function fibreMap() {
  const r = dice(7);
  return drawing(512, (c) => {
    c.fillStyle = '#888';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5200; i++) {
      const x = r() * 512,
        y = r() * 512,
        a = r() * TAU,
        l = 4 + r() * 15;
      c.strokeStyle =
        r() > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(30,30,30,.13)';
      c.lineWidth = 0.6 + r() * 1.3;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        x + Math.cos(a) * l * 0.5 + r() * 4,
        y + Math.sin(a) * l * 0.5,
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
      );
      c.stroke();
    }
  });
}

/** Pale birch with a fine grain running up the picture. */
function woodMap() {
  const r = dice(21);
  const map = drawing(1024, (c) => {
    c.fillStyle = '#e0b98a';
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 1500; i++) {
      const x = r() * 1024,
        sway = 6 + r() * 14,
        phase = r() * 6;
      c.strokeStyle =
        r() > 0.42
          ? `rgba(146,94,48,${0.03 + r() * 0.13})`
          : `rgba(255,236,204,${0.05 + r() * 0.16})`;
      c.lineWidth = 0.5 + r() * 2.4;
      c.beginPath();
      const from = r() * 700 - 200,
        to = from + 200 + r() * 900;
      for (let y = from; y <= to; y += 32)
        c.lineTo(x + Math.sin(y / 210 + phase) * sway, y);
      c.stroke();
    }
    for (let i = 0; i < 420; i++) {
      c.fillStyle = `rgba(120,72,34,${0.12 + r() * 0.2})`;
      c.fillRect(r() * 1024, r() * 1024, 1.2, 5 + r() * 14);
    }
  });
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

/** The cut end of a log. */
function ringMap() {
  const r = dice(4);
  const map = drawing(512, (c) => {
    c.fillStyle = '#e3bd8c';
    c.fillRect(0, 0, 512, 512);
    for (let i = 26; i > 0; i--) {
      c.beginPath();
      for (let a = 0; a <= 64; a++) {
        const t = (a / 64) * TAU;
        const d =
          i * 9.6 * (1 + 0.035 * Math.sin(t * 3 + 1) + 0.02 * Math.sin(t * 5));
        c.lineTo(250 + Math.cos(t) * d, 262 + Math.sin(t) * d);
      }
      c.strokeStyle = `rgba(150,96,48,${0.24 + r() * 0.34})`;
      c.lineWidth = 1 + r() * 2.6;
      c.stroke();
    }
  });
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

/** Embossed dots with a double border on the two outer edges. */
function embossMap(colour = false) {
  const map = drawing(512, (c) => {
    c.fillStyle = colour ? '#d9d4c8' : '#777';
    c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        const border = (n: number) => n === 3 || n === 4 || n === 7;
        const edge = border(x) || border(63 - y);
        c.fillStyle = colour
          ? edge
            ? '#f4f0e6'
            : '#e6e1d6'
          : edge
            ? '#fff'
            : '#aaa';
        c.beginPath();
        c.arc(
          x * 8 + 4 + (y % 2 ? 2 : -2),
          y * 8 + 4,
          edge ? 3.2 : 2.1,
          0,
          TAU,
        );
        c.fill();
      }
  });
  if (colour) map.colorSpace = T.SRGBColorSpace;
  return map;
}

function planarUv(g: T.BufferGeometry, size: number, axes: 'xz' | 'xy') {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i) / size + 0.5;
    uv[i * 2 + 1] = (axes === 'xz' ? p.getZ(i) : p.getY(i)) / size + 0.5;
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
}

function matte(options: T.MeshStandardMaterialParameters) {
  return new T.MeshStandardMaterial({
    roughness: 0.86,
    metalness: 0,
    side: T.DoubleSide,
    ...options,
  });
}

function dissolve(material: T.Material, amount: number) {
  const solid = amount > 0.995;
  if (material.transparent === solid) {
    material.transparent = !solid;
    material.needsUpdate = true;
  }
  material.opacity = amount;
}

function mesh(g: T.BufferGeometry, m: T.Material) {
  const it = new T.Mesh(g, m);
  it.castShadow = it.receiveShadow = true;
  return it;
}

function lathe(profile: number[][], material: T.Material, segments = 160) {
  const g = new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    segments,
  );
  planarUv(g, 1.7, 'xz');
  return mesh(g, material);
}

const PLATE = [
  [0, -0.18],
  [1.07, -0.18],
  [1.16, -0.16],
  [1.22, -0.12],
  [1.38, 0.11],
  [1.43, 0.14],
  [1.5, 0.15],
  [1.54, 0.135],
  [1.58, 0.15],
  [1.65, 0.16],
  [1.68, 0.185],
  [1.65, 0.215],
  [1.58, 0.21],
  [1.54, 0.19],
  [1.5, 0.21],
  [1.43, 0.2],
  [1.36, 0.17],
  [1.2, -0.06],
  [1.09, -0.11],
  [0, -0.11],
];
const BOWL = [
  [0, -0.64],
  [0.83, -0.64],
  [0.95, -0.6],
  [1.06, -0.5],
  [1.45, 0.46],
  [1.53, 0.5],
  [1.58, 0.53],
  [1.58, 0.57],
  [1.5, 0.585],
  [1.43, 0.56],
  [1.38, 0.5],
  [1, -0.43],
  [0.91, -0.52],
  [0.81, -0.55],
  [0, -0.55],
];

// Sugarcane: stalks are pressed, the fibres loosen into pulp, the pulp becomes
// a plate, and a tray and bowl of the same fibre join it.
function sugarcane({ small }: Quality): Model {
  const root = new T.Group();
  const bump = fibreMap();
  const white = () => matte({ color: '#e4dfd4', bumpMap: bump, bumpScale: 3 });
  const r = dice(11);

  // Stalks
  const L = 3.9;
  const profile: number[][] = [
    [0, -L / 2],
    [0.17, -L / 2],
  ];
  const joints = [-1.5, -0.86, -0.2, 0.5, 1.22];
  for (let i = 0; i <= 156; i++) {
    const y = -L / 2 + (L * i) / 156;
    const d = Math.min(...joints.map((j) => Math.abs(y - j)));
    profile.push([0.175 + 0.03 * Math.exp(-((d / 0.045) ** 2)), y]);
  }
  profile.push([0.17, L / 2], [0, L / 2]);
  const cane = new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    28,
  );
  const tones = [];
  const green = new T.Color('#93a43c'),
    gold = new T.Color('#c9b653'),
    ring = new T.Color('#5c4a26'),
    wax = new T.Color('#e6e2bb'),
    core = new T.Color('#efe6bd'),
    tone = new T.Color();
  const p = cane.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      rad = Math.hypot(p.getX(i), p.getZ(i));
    const near = joints.map((j) => y - j).sort((a, b) => a * a - b * b)[0];
    tone.copy(green).lerp(gold, 0.5 + 0.5 * Math.sin(y * 2.2 + 1));
    tone.lerp(wax, 0.75 * Math.exp(-(((near + 0.1) / 0.055) ** 2)));
    tone.lerp(ring, 0.8 * Math.exp(-((near / 0.022) ** 2)));
    if (rad < 0.1 || Math.abs(y) > L / 2 - 0.004) tone.copy(core);
    tones.push(tone.r, tone.g, tone.b);
  }
  cane.setAttribute('color', new T.Float32BufferAttribute(tones, 3));
  const skin = matte({ vertexColors: true, roughness: 0.46 });
  const stalks = [
    [-0.62, 0.05, -0.28, 0.2],
    [-0.3, -0.12, 0.1, 0.11],
    [0.02, 0.16, -0.16, 0.03],
    [0.3, -0.06, 0.2, -0.07],
    [0.62, 0.1, -0.12, -0.16],
    [0.05, -0.02, 0.46, -0.02],
  ].map(([x, y, z, tilt]) => {
    const it = mesh(cane, skin);
    it.position.set(x, y, z);
    it.rotation.set(0.06 * Math.sin(x * 9), x * 5, tilt);
    root.add(it);
    return { it, x, y, z, tilt };
  });

  // Finished pieces
  const plate = new T.Group();
  const plateSkin = white();
  const disc = lathe(PLATE, plateSkin);
  plate.add(disc);
  const tray = tableware(5);
  const traySkin = white();
  tray.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.material.dispose();
      planarUv(o.geometry, 1.7, 'xz');
      o.material = traySkin;
      traySkin.vertexColors = true;
      o.castShadow = o.receiveShadow = true;
    }
  });
  const bowl = lathe(BOWL, white());
  root.add(plate, tray, bowl);

  // Fibres
  const count = small ? 1000 : 2600;
  const strand = new T.TubeGeometry(
    new T.CatmullRomCurve3([
      new T.Vector3(-0.5, 0, 0),
      new T.Vector3(-0.16, 0.05, 0.03),
      new T.Vector3(0.18, -0.03, -0.04),
      new T.Vector3(0.5, 0.04, 0.02),
    ]),
    6,
    0.014,
    4,
  );
  const threadSkin = matte({ color: '#fff', roughness: 1 });
  const threads = new T.InstancedMesh(strand, threadSkin, count);
  threads.frustumCulled = false;
  threads.castShadow = !small;
  const from = new T.Color('#b9b45e'),
    to = new T.Color('#efe2c0');
  const X = new T.Vector3(1, 0, 0),
    Y = new T.Vector3(0, 1, 0);
  const fibres = Array.from({ length: count }, (_, i) => {
    const s = stalks[i % stalks.length];
    const y = (r() - 0.5) * (L - 0.3);
    const axis = new T.Vector3(0, 1, 0).applyEuler(s.it.rotation);
    const start = new T.Vector3(s.x, s.y, s.z)
      .addScaledVector(axis, y)
      .add(
        new T.Vector3((r() - 0.5) * 0.3, (r() - 0.5) * 0.1, (r() - 0.5) * 0.3),
      );
    const startTurn = new T.Quaternion().setFromUnitVectors(
      X,
      axis
        .clone()
        .add(new T.Vector3((r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2))
        .normalize(),
    );
    const angle = r() * TAU;
    const reach = 0.5 + 1.75 * Math.sqrt(r());
    const lift = (r() - 0.5) * (1.5 - reach * 0.36);
    const midTurn = new T.Quaternion().setFromAxisAngle(
      new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
      r() * TAU,
    );
    // Rest on the plate, a little denser near the rim.
    const a = r() * TAU,
      d = 1.62 * Math.sqrt(r());
    const level =
      d < 1.1 ? -0.1 : d < 1.4 ? lerp(-0.1, 0.18, (d - 1.1) / 0.3) : 0.2;
    const end = new T.Vector3(
      Math.cos(a) * d,
      level + r() * 0.03,
      Math.sin(a) * d,
    );
    const endTurn = new T.Quaternion().setFromAxisAngle(Y, r() * TAU);
    const shade = 0.86 + r() * 0.2;
    threads.setColorAt(i, new T.Color(shade, shade, shade * 0.98));
    return {
      start,
      startTurn,
      angle,
      reach,
      lift,
      midTurn,
      end,
      endTurn,
      late: r(),
      size: 0.24 + r() * 0.42,
    };
  });
  root.add(threads);
  const pose = new T.Matrix4(),
    at = new T.Vector3(),
    turn = new T.Quaternion(),
    size = new T.Vector3(),
    mid = new T.Vector3(),
    rested = new T.Vector3();
  let settled = -1;
  return {
    root,
    update(q, time) {
      const crush = ease(0.13, 0.31, q);
      stalks.forEach(({ it, x, y, z, tilt }, i) => {
        const own = ease(0.1 + i * 0.012, 0.26 + i * 0.012, q);
        it.visible = crush < 0.999;
        it.scale.set(1 + 0.5 * own, 1, 1 - 0.8 * own);
        it.position.set(x * (1 - 0.12 * own), y, z * (1 - 0.7 * own));
        it.rotation.z = tilt;
        it.rotation.y = lerp(x * 5, 0, own);
      });
      if (crush > 0 || skin.opacity < 1)
        dissolve(skin, 1 - ease(0.21, 0.31, q));
      else dissolve(skin, 1);

      const form = ease(0.76, 0.9, q);
      const share = ease(0.84, 1, q);
      plate.visible = form > 0.001;
      dissolve(plateSkin, form);
      plate.rotation.set(
        lerp(0.62, 0.98, share),
        0,
        lerp(0, -0.12, share),
        'ZXY',
      );
      plate.position.set(0.72 * share, 0.42 * share, -0.1 * share);
      plate.scale.setScalar(1 - 0.12 * share);
      disc.rotation.y = 0.1 * time * share;

      tray.visible = bowl.visible = share > 0.001;
      tray.position.set(lerp(-0.2, -1.18, share), lerp(-0.5, 0.42, share), -1);
      tray.scale.setScalar(0.92 * ease(0, 0.8, share));
      tray.rotation.set(1.02, 0, 0.24 + 0.4 * (1 - share), 'ZXY');
      bowl.position.set(
        lerp(0, -0.36, share),
        lerp(-0.3, -1.12, share),
        lerp(0, 1.1, share),
      );
      bowl.scale.setScalar(0.66 * ease(0, 0.8, share));
      bowl.rotation.set(0.52, 0, 0.08, 'ZXY');

      const gone = ease(0.86, 0.95, q);
      threads.visible = q > 0.15 && gone < 1;
      threadSkin.color.copy(from).lerp(to, ease(0.3, 0.62, q));
      if (!threads.visible) {
        settled = -1;
        return;
      }
      if (settled === q && q > 0.8) return;
      settled = q;
      const swirl = q * 7 + time * 0.22;
      for (let i = 0; i < count; i++) {
        const f = fibres[i];
        const a = ease(0.2 + f.late * 0.1, 0.4 + f.late * 0.1, q);
        const b = ease(0.58 + f.late * 0.1, 0.76 + f.late * 0.08, q);
        const angle = f.angle + swirl * (1.5 - f.reach * 0.42);
        mid
          .set(
            Math.cos(angle) * f.reach,
            f.lift * 0.8 -
              0.28 * (1.4 - f.reach) +
              0.14 * Math.sin(angle * 2 + f.late * 6),
            Math.sin(angle) * f.reach,
          )
          .applyAxisAngle(X, 0.62);
        at.copy(f.start).lerp(mid, a);
        turn.copy(f.startTurn).slerp(f.midTurn, a);
        if (b > 0) {
          rested
            .copy(f.end)
            .multiplyScalar(plate.scale.x)
            .applyEuler(plate.rotation)
            .add(plate.position);
          at.lerp(rested, b);
          turn.slerp(f.endTurn.clone().premultiply(plate.quaternion), b);
        }
        size
          .set(f.size, f.size * 0.9 + 0.3, f.size * 0.9 + 0.3)
          .multiplyScalar(ease(0.15, 0.24, q) * (1 - gone * 0.95));
        threads.setMatrixAt(i, pose.compose(at, turn, size));
      }
      threads.instanceMatrix.needsUpdate = true;
    },
  };
}

type Ring = { r: number; y: number; under: boolean };

/** A round piece that can turn back into the sheath it was pressed from. */
function pressed(profile: number[][], thick: number, leaf: number) {
  const steps = 9,
    around = 240;
  const rings: Ring[] = [];
  const line = (under: boolean) => {
    const out: Ring[] = [];
    for (let i = 0; i < profile.length - 1; i++)
      for (let k = 0; k < steps; k++)
        out.push({
          r: lerp(profile[i][0], profile[i + 1][0], k / steps),
          y:
            lerp(profile[i][1], profile[i + 1][1], k / steps) -
            (under ? thick : 0),
          under,
        });
    const end = profile[profile.length - 1];
    out.push({ r: end[0], y: end[1] - (under ? thick : 0), under });
    return out;
  };
  rings.push(...line(false), ...line(true).reverse());
  const R = profile[profile.length - 1][0];
  const n = rings.length * (around + 1);
  const round = new Float32Array(n * 3),
    flat = new Float32Array(n * 3),
    raw = new Float32Array(n * 3),
    uv = new Float32Array(n * 2);
  let i = 0;
  for (const g of rings)
    for (let k = 0; k <= around; k++, i++) {
      const a = (k / around) * TAU;
      const u = (g.r / R) * Math.cos(a),
        v = (g.r / R) * Math.sin(a);
      const edge = Math.max(0, g.r / R - 0.7) / 0.3;
      const crimp =
        edge *
        (0.0035 * Math.sin(a * 31) + 0.003 * Math.sin(a * 57 + 1)) *
        (g.under ? 0.6 : 1);
      round.set(
        [
          Math.cos(a) * (g.r + crimp),
          g.y + crimp * 1.4,
          Math.sin(a) * (g.r + crimp),
        ],
        i * 3,
      );
      const taper =
        (1 - 0.62 * Math.max(0, v) ** 2.4) * (1 - 0.2 * Math.max(0, -v) ** 3);
      const drop = g.under ? thick * 0.8 : 0;
      const long = v * 1.42 * leaf;
      flat.set(
        [
          u * 1.02 * leaf * taper,
          -drop + 0.05 * Math.sin(v * 5 + u * 3) + 0.07 * v * v,
          long,
        ],
        i * 3,
      );
      const curl = u * 1.75,
        bend = 0.62 * leaf * taper;
      raw.set(
        [
          Math.sin(curl) * bend,
          (1 - Math.cos(curl)) * bend -
            0.3 -
            drop +
            0.5 * v * v +
            0.03 * Math.sin(v * 9 + u * 7),
          long * 1.08,
        ],
        i * 3,
      );
      uv.set([0.5 + u * 0.49, 0.5 + v * 0.49], i * 2);
    }
  const faces: number[] = [];
  for (let j = 0; j < rings.length - 1; j++)
    for (let k = 0; k < around; k++) {
      const a = j * (around + 1) + k,
        b = a + around + 1;
      faces.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const shape = (at: Float32Array) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(at, 3));
    g.setIndex(faces);
    g.computeVertexNormals();
    // Close the seam where the circle meets itself.
    const m = g.attributes.normal;
    for (let j = 0; j < rings.length; j++) {
      const a = j * (around + 1),
        b = a + around;
      const v = new T.Vector3(
        m.getX(a) + m.getX(b),
        m.getY(a) + m.getY(b),
        m.getZ(a) + m.getZ(b),
      ).normalize();
      m.setXYZ(a, v.x, v.y, v.z);
      m.setXYZ(b, v.x, v.y, v.z);
    }
    return g;
  };
  const g = shape(round),
    a = shape(flat),
    b = shape(raw);
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.morphAttributes.position = [a.attributes.position, b.attributes.position];
  g.morphAttributes.normal = [a.attributes.normal, b.attributes.normal];
  return g;
}

// Areca: fallen sheaths drift down, are washed and dried flat, then pressed.
function areca(): Model {
  const root = new T.Group();
  const grain = new T.TextureLoader().load(
    '/images/materials/areca-grain.webp',
  );
  grain.colorSpace = T.SRGBColorSpace;
  grain.anisotropy = 8;
  const skin = () =>
    matte({ map: grain, bumpMap: grain, bumpScale: 1.6, roughness: 0.74 });
  const items = [
    {
      it: mesh(
        pressed(
          [
            [0, -0.16],
            [1.16, -0.16],
            [1.26, -0.12],
            [1.56, 0.17],
            [1.68, 0.2],
          ],
          0.055,
          1.72,
        ),
        skin(),
      ),
      from: [-0.72, 0.12, -0.5],
      to: [-0.38, 0.28, -0.3],
      turn: [0.95, 0.5, 0.2],
      end: [1, 0.62, -0.1],
      scale: 1.02,
    },
    {
      it: mesh(
        pressed(
          [
            [0, -0.5],
            [0.7, -0.5],
            [0.84, -0.44],
            [1.36, 0.4],
            [1.5, 0.46],
          ],
          0.06,
          1.42,
        ),
        skin(),
      ),
      from: [1.42, -0.42, 1.05],
      to: [1.32, -0.82, 1],
      turn: [0.86, 0.35, 0.12],
      end: [0.62, 0.5, 0.1],
      scale: 0.62,
    },
  ];
  items.forEach(({ it }) => root.add(it));
  const dry = new T.Color('#fff'),
    fallen = new T.Color('#c4a67c');

  // Water beads for the wash
  const beads = 120,
    r = dice(31);
  const water = new T.InstancedMesh(
    new T.SphereGeometry(0.05, 14, 10),
    new T.MeshStandardMaterial({
      color: '#eef7f4',
      roughness: 0.04,
      metalness: 0.15,
      transparent: true,
      opacity: 0.62,
    }),
    beads,
  );
  water.frustumCulled = false;
  const drops = Array.from({ length: beads }, () => ({
    x: (r() - 0.5) * 3.6,
    y: r(),
    z: 0.3 + r() * 1.3,
    size: 0.35 + r() * 0.9,
    fall: 0.6 + r() * 0.8,
  }));
  root.add(water);
  const pose = new T.Matrix4();
  return {
    root,
    update(q, time) {
      const land = ease(-0.12, 0.2, q);
      const open = ease(0.34, 0.6, q);
      const press = ease(0.68, 0.86, q);
      const share = ease(0.8, 1, q);
      items.forEach(({ it, from, to, turn, end, scale }, i) => {
        const sway = (1 - land) * (i ? -1 : 1);
        const weights = it.morphTargetInfluences!;
        weights[1] = 1 - open;
        weights[0] = open * (1 - press);
        const squash = Math.sin(Math.PI * between(0.68, 0.86, q));
        it.position.set(
          lerp(from[0], to[0], share) + 0.55 * Math.sin(sway * 5) * sway,
          lerp(from[1], to[1], share) + sway * sway * 2.6 - squash * 0.12,
          lerp(from[2], to[2], share),
        );
        const drift = Math.sin(time * 0.5 + i) * 0.05;
        it.rotation.set(
          lerp(turn[0], end[0], share) + drift - 0.5 * sway * sway,
          lerp(turn[1], end[1], press) + 1.7 * sway,
          lerp(turn[2], end[2], share) + 0.5 * Math.sin(sway * 5),
          'ZXY',
        );
        const grow = lerp(0.92, 1, press);
        it.scale
          .set(1, 1 - squash * 0.3, 1)
          .multiplyScalar(lerp(i ? 0.62 : 0.86, scale, share) * grow);
        (it.material as T.MeshStandardMaterial).color
          .copy(fallen)
          .lerp(dry, ease(0.36, 0.62, q));
      });
      const wet = Math.sin(Math.PI * between(0.33, 0.62, q));
      water.visible = wet > 0.01;
      if (water.visible) {
        drops.forEach((d, i) => {
          const y =
            1.5 - (((d.y + (q - 0.33) * 5 * d.fall + time * 0.08) % 1) + 0) * 3;
          const s = d.size * wet * (1 - Math.abs(y / 1.6) ** 4 * 0.9);
          pose.makeScale(s, s * 1.25, s).setPosition(d.x, y, d.z);
          water.setMatrixAt(i, pose);
        });
        water.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

/** A paper blank that rolls into a cup without stretching. */
function roll(columns: number, rows: number, ribs = false, gap = 0) {
  const rb = 0.76 + gap,
    rt = 1.06 + gap,
    H = 2.32 - (ribs ? 0.22 : 0);
  const slope = Math.hypot(rt - rb, H);
  const sin = (rt - rb) / slope,
    cos = H / slope;
  const flatAngle = TAU * sin;
  const s0 = rb / sin,
    sm = s0 + slope / 2;
  const n = (columns + 1) * (rows + 1);
  const g = new T.BufferGeometry();
  const at = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const faces = [];
  for (let j = 0, i = 0; j <= rows; j++)
    for (let k = 0; k <= columns; k++, i++) {
      uv.set([(k / columns) * 4, j / rows], i * 2);
      if (j < rows && k < columns)
        faces.push(
          i,
          i + 1,
          i + columns + 1,
          i + columns + 1,
          i + 1,
          i + columns + 2,
        );
    }
  g.setAttribute('position', new T.BufferAttribute(at, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(faces);
  let drawn = -1;
  return {
    g,
    bend(amount: number) {
      if (drawn === amount) return;
      drawn = amount;
      const total = lerp(flatAngle * 1.0001, TAU, amount);
      const k = flatAngle / total;
      const c = Math.sqrt(Math.max(0, 1 - k * k));
      const mid = (rb + rt) / 2;
      for (let j = 0, i = 0; j <= rows; j++) {
        const s = s0 + (slope * j) / rows;
        for (let m = 0; m <= columns; m++, i++) {
          const u = m / columns - 0.5;
          const az = u * total;
          const off = ribs ? 0.02 * Math.cos(110 * TAU * u) : 0;
          const x = s * k * Math.sin(az) + off * c * Math.sin(az);
          const y = (s - sm) * c - off * k;
          const z = s * k * Math.cos(az) - sm * k + off * c * Math.cos(az);
          // Keep the front strip still while the two sides roll backwards.
          const along = y * c + z * k,
            out = -y * k + z * c;
          at[i * 3] = x;
          at[i * 3 + 1] = along * cos - out * sin;
          at[i * 3 + 2] = mid + along * sin + out * cos;
        }
      }
      g.attributes.position.needsUpdate = true;
      g.computeVertexNormals();
      g.computeBoundingSphere();
    },
  };
}

// Paper: a blank rolls into a cup, then a ribbed sleeve wraps around it.
function paper({ small }: Quality): Model {
  const root = new T.Group();
  const cup = new T.Group();
  const inside = matte({ color: '#fffaf1', roughness: 0.62 });
  const body = roll(96, 6);
  const wall = mesh(body.g, inside);
  const foot = lathe(
    [
      [0, -1.08],
      [0.75, -1.08],
      [0.765, -1.16],
    ],
    inside,
    96,
  );
  const rim = mesh(new T.TorusGeometry(1.075, 0.048, 20, 120), inside);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.16;
  const kraft = matte({
    color: '#c39f78',
    bumpMap: fibreMap(),
    bumpScale: 0.7,
    roughness: 0.9,
  });
  const sleeve = roll(small ? 660 : 990, 2, true, 0.05);
  const wrap = mesh(sleeve.g, kraft);
  cup.add(wall, foot, rim, wrap);

  const second = new T.Group();
  const outer = matte({ color: '#bd9a74', roughness: 0.92 });
  second.add(
    lathe(
      [
        [0.79, -1.06],
        [0.81, -1.06],
        [1.075, 1.04],
        [1.06, 1.05],
      ],
      outer,
    ),
    lathe(
      [
        [0, -1.17],
        [0.75, -1.17],
        [0.77, -1.13],
        [1.05, 1.15],
        [1.02, 1.15],
        [0.74, -1.08],
        [0, -1.08],
      ],
      inside,
    ),
  );
  const lip = mesh(rim.geometry, inside);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 1.15;
  second.add(lip);
  root.add(cup, second);
  return {
    root,
    update(q, time) {
      const turnIn = ease(0.06, 0.3, q);
      const close = ease(0.28, 0.38, q);
      const arrive = ease(0.4, 0.58, q);
      const hug = ease(0.64, 0.86, q);
      const share = ease(0.84, 1, q);
      body.bend(turnIn);
      sleeve.bend(hug);
      foot.visible = rim.visible = close > 0.001;
      foot.scale.set(close, 1, close);
      rim.scale.setScalar(lerp(1.35, 1, close));
      rim.position.y = 1.16 + (1 - close) * 0.8;
      wrap.visible = arrive > 0.001;
      wrap.position.set(
        0,
        lerp(-2.6, 0.02, arrive),
        lerp(0.9, 0, hug) * (1 - hug),
      );
      cup.scale.setScalar(
        lerp(0.62, 1, Math.min(turnIn, 1)) *
          lerp(1, 0.94, share) *
          lerp(1, 0.58, ease(0.32, 0.42, q) * (1 - hug)),
      );
      cup.position.set(-0.5 * share, 0.1 * share, 0);
      cup.rotation.set(
        lerp(-0.02, 0.42, Math.max(close, 0.4 * turnIn)),
        0.18 * Math.sin(time * 0.4) + lerp(0.3, 0, turnIn),
        lerp(0.03, 0.1, share),
        'ZXY',
      );
      second.visible = share > 0.001;
      second.position.set(lerp(2.1, 1.36, share), lerp(-1.1, -0.5, share), 0.5);
      second.scale.setScalar(0.68 * ease(0, 0.7, share));
      second.rotation.set(0.42, 0.3, -0.12, 'ZXY');
    },
  };
}

/** Half the width of the spoon at height y. */
function spoonHalf(y: number) {
  const handle =
    lerp(0.15, 0.1, between(-1.55, 0.35, y)) *
    Math.sqrt(1 - (1 - between(-1.6, -1.46, y)) ** 2);
  const d = (y - 1.02) / 0.58;
  const head = Math.abs(d) < 1 ? 0.39 * Math.sqrt(1 - d * d) : 0;
  const neck = 0.1 + 0.2 * ease(0.2, 0.72, y) ** 2;
  return y < 0.72
    ? Math.max(Math.min(handle, 0.16), y > 0.2 ? neck : 0)
    : head || 0.0005;
}

function spoonShape() {
  const rows = 150,
    across = 18;
  const side = (scoop: number) => {
    const at: number[] = [];
    for (const under of [0, 1])
      for (let j = 0; j <= rows; j++) {
        const y = -1.6 + (3.2 * j) / rows;
        const w = Math.max(0.0005, spoonHalf(y));
        for (let k = 0; k <= across; k++) {
          const u = (k / across) * 2 - 1;
          const d = Math.min(1, Math.hypot((y - 1.0) / 0.62, u * 0.92));
          const dip = -0.2 * scoop * (1 - d * d) ** 1.1 * (y > 0.3 ? 1 : 0);
          const edge = 0.032 * Math.sqrt(1 - Math.abs(u) ** 7);
          at.push(
            u * w,
            y,
            dip + 0.1 * scoop * ease(0.2, 1.6, y) + (under ? -edge : edge),
          );
        }
      }
    return new Float32Array(at);
  };
  const faces: number[] = [];
  for (const under of [0, 1])
    for (let j = 0; j < rows; j++)
      for (let k = 0; k < across; k++) {
        const a = under * (rows + 1) * (across + 1) + j * (across + 1) + k,
          b = a + across + 1;
        if (under) faces.push(a, b, a + 1, b, b + 1, a + 1);
        else faces.push(a, a + 1, b, b, a + 1, b + 1);
      }
  const build = (at: Float32Array) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(at, 3));
    g.setIndex(faces);
    g.computeVertexNormals();
    return g;
  };
  const g = build(side(1)),
    flat = build(side(0));
  g.morphAttributes.position = [flat.attributes.position];
  g.morphAttributes.normal = [flat.attributes.normal];
  planarUv(g, 3.4, 'xy');
  return g;
}

function forkOutline(path: T.Shape | T.Path) {
  path.moveTo(-0.15, -1.45);
  path.bezierCurveTo(-0.15, -1.65, 0.15, -1.65, 0.15, -1.45);
  path.lineTo(0.1, 0.32);
  path.bezierCurveTo(0.11, 0.55, 0.31, 0.56, 0.31, 0.9);
  const tine = 0.095,
    gap = (0.62 - 4 * tine) / 3;
  for (let i = 0; i < 4; i++) {
    const x = 0.31 - i * (tine + gap);
    path.lineTo(x - 0.004, 1.5);
    path.quadraticCurveTo(x - tine / 2, 1.62, x - tine + 0.004, 1.5);
    path.lineTo(x - tine, 0.98);
    if (i < 3)
      path.quadraticCurveTo(x - tine - gap / 2, 0.9, x - tine - gap, 0.98);
  }
  path.lineTo(-0.31, 0.9);
  path.bezierCurveTo(-0.31, 0.56, -0.11, 0.55, -0.1, 0.32);
  path.closePath();
  return path;
}

// Wood: a log gives a thin board, the board gives a spoon and a fork.
function wood(): Model {
  const root = new T.Group();
  const map = woodMap();
  const skin = () =>
    matte({ map, bumpMap: map, bumpScale: 0.6, roughness: 0.7 });

  const bark = matte({
    color: '#7b5c40',
    roughness: 1,
    bumpMap: map,
    bumpScale: 7,
  });
  const ends = matte({ map: ringMap(), roughness: 0.9 });
  const trunk = new T.CylinderGeometry(0.98, 1.02, 3.5, 96, 40);
  const t = trunk.attributes.position;
  for (let i = 0; i < t.count; i++) {
    const a = Math.atan2(t.getX(i), t.getZ(i)),
      rad = Math.hypot(t.getX(i), t.getZ(i));
    if (rad < 0.5) continue;
    const k =
      1 +
      0.007 * Math.sin(a * 23 + t.getY(i) * 1.7) +
      0.014 * Math.sin(a * 7 + Math.sin(t.getY(i) * 2)) +
      0.03 * Math.sin(a * 2 + 1);
    t.setX(i, t.getX(i) * k);
    t.setZ(i, t.getZ(i) * k);
  }
  trunk.computeVertexNormals();
  const log = mesh(trunk, bark);
  log.material = [bark, ends, ends] as unknown as T.Material;
  root.add(log);

  const sheet = new T.Shape();
  const W = 1.5,
    H = 1.86,
    c = 0.05;
  sheet.moveTo(-W + c, -H);
  sheet.lineTo(W - c, -H);
  sheet.quadraticCurveTo(W, -H, W, -H + c);
  sheet.lineTo(W, H - c);
  sheet.quadraticCurveTo(W, H, W - c, H);
  sheet.lineTo(-W + c, H);
  sheet.quadraticCurveTo(-W, H, -W, H - c);
  sheet.lineTo(-W, -H + c);
  sheet.quadraticCurveTo(-W, -H, -W + c, -H);
  const SPOON = -0.62,
    FORK = 0.62;
  const spoonHole = new T.Path();
  for (let i = 0; i <= 90; i++) {
    const y = -1.6 + (3.2 * i) / 90;
    spoonHole.lineTo(SPOON + spoonHalf(y) + 0.012, y);
  }
  for (let i = 90; i >= 0; i--) {
    const y = -1.6 + (3.2 * i) / 90;
    spoonHole.lineTo(SPOON - spoonHalf(y) - 0.012, y);
  }
  spoonHole.closePath();
  const forkHole = new T.Path(
    forkOutline(new T.Path())
      .getPoints(14)
      .map((v) => new T.Vector2(v.x * 1.03 + FORK, v.y * 1.006)),
  );
  sheet.holes.push(spoonHole, forkHole);
  const plank = new T.ExtrudeGeometry(sheet, {
    depth: 0.05,
    bevelEnabled: false,
    curveSegments: 12,
  });
  plank.translate(0, 0, -0.025);
  planarUv(plank, 3.4, 'xy');
  const boardSkin = skin();
  const board = mesh(plank, boardSkin);

  const spoon = mesh(spoonShape(), skin());
  const tines = new T.ExtrudeGeometry(forkOutline(new T.Shape()) as T.Shape, {
    depth: 0.04,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 3,
    curveSegments: 16,
  });
  tines.translate(0, 0, -0.02);
  planarUv(tines, 3.4, 'xy');
  const fork = mesh(tines, skin());
  root.add(board, spoon, fork);
  return {
    root,
    update(q, time) {
      const slice = ease(0.1, 0.32, q);
      const lift = ease(0.36, 0.6, q);
      const away = ease(0.46, 0.64, q);
      const share = ease(0.72, 1, q);
      log.visible = slice < 0.999;
      log.position.set(-1.1 * slice, 0.1 - 0.5 * slice, -0.9 - 1.6 * slice);
      log.rotation.set(0.5, 0.5 + 0.12 * Math.sin(time * 0.4), 1.12, 'ZXY');
      log.scale.setScalar(0.98 - 0.3 * slice);
      dissolve(bark, 1 - ease(0.55, 1, slice));
      dissolve(ends, 1 - ease(0.55, 1, slice));

      const grow = ease(0.1, 0.22, q);
      const tilt = lerp(1.12, 0.12, slice);
      board.visible = grow > 0.001 && away < 0.999;
      spoon.visible = fork.visible = grow > 0.001;
      board.position.set(
        0,
        0.6 * (1 - slice) - 0.2 * away,
        1.2 * (1 - slice) - 1.4 * lift,
      );
      board.rotation.set(-0.16, 0.34 - 0.1 * slice, tilt, 'ZXY');
      board.scale.set(grow, 0.6 + 0.4 * grow, 1);
      dissolve(boardSkin, 1 - away);
      const place = (
        it: T.Mesh,
        x: number,
        end: number[],
        roll: number,
        sway: number,
      ) => {
        // Follow the board until the piece is lifted out of it.
        it.position
          .set(x * grow, 0, 0)
          .applyEuler(board.rotation)
          .add(
            new T.Vector3(0, 0.6 * (1 - slice), 1.2 * (1 - slice) + 0.9 * lift),
          );
        it.position.x = lerp(it.position.x, end[0], share);
        it.position.y = lerp(it.position.y, end[1], share);
        it.position.z = lerp(it.position.z, end[2], share);
        it.rotation.set(
          lerp(-0.16, -0.2, lift),
          lerp(
            0.34 - 0.1 * slice,
            sway * 0.5 + 0.22 * Math.sin(time * 0.5 + x),
            lift,
          ),
          lerp(tilt, roll, share),
          'ZXY',
        );
        it.scale.setScalar(lerp(0.6 + 0.4 * grow, 1.06, share));
        it.scale.x = it.scale.x * lerp(grow, 1, slice);
      };
      place(spoon, SPOON, [-0.62, 0.05, 0.3], 0.36, 0.5);
      place(fork, FORK, [0.72, 0, 0.1], -0.3, -0.5);
      spoon.morphTargetInfluences![0] = 1 - ease(0.44, 0.68, q);
    },
  };
}

// Tissue: two plies meet, then fold in half twice into a napkin.
function tissue(): Model {
  const root = new T.Group();
  const S = 1.62;
  const emboss = embossMap();
  const print = embossMap(true);
  const skin = matte({
    map: print,
    bumpMap: emboss,
    bumpScale: 5,
    roughness: 1,
  });
  const leaf = new T.BoxGeometry(S, 0.016, S, 24, 1, 24);
  leaf.translate(S / 2, 0, S / 2);
  const soft = leaf.attributes.position;
  const level = Float32Array.from({ length: soft.count }, (_, i) =>
    soft.getY(i),
  );
  planarUv(leaf, S, 'xz');
  const uv = leaf.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, 1 - (uv.getX(i) - 0.5), 1 - (uv.getY(i) - 0.5));
  leaf.computeVertexNormals();
  let waved = -1;
  const plies: { it: T.Mesh; side: number; base: number }[] = [];
  const quarter = (sx: number, sz: number) => {
    const group = new T.Group();
    for (const side of [-1, 1]) {
      const it = mesh(leaf, skin);
      it.scale.set(sx, 1, sz);
      group.add(it);
      plies.push({ it, side, base: side * 0.011 });
    }
    return group;
  };
  const napkin = new T.Group();
  const backFold = new T.Group(),
    sideFront = new T.Group(),
    sideBack = new T.Group();
  // Right half folds over the left, then the front folds over the back.
  sideFront.add(quarter(1, 1));
  sideBack.add(quarter(1, -1));
  backFold.add(quarter(-1, 1), sideFront);
  napkin.add(quarter(-1, -1), sideBack, backFold);
  const slide = new T.Group();
  slide.add(napkin);
  root.add(slide);

  // More folded napkins, for the finished stack
  const folded = new T.BoxGeometry(S * 0.995, 0.085, S * 0.995, 1, 1, 1);
  const stack = Array.from({ length: 6 }, (_, i) => {
    const it = mesh(
      folded,
      matte({
        color: i % 2 ? '#f0ece3' : '#fff',
        map: print,
        bumpMap: emboss,
        bumpScale: 5,
        roughness: 1,
      }),
    );
    slide.add(it);
    return it;
  });
  return {
    root,
    update(q, time) {
      const meet = ease(0.26, 0.56, q);
      const first = ease(0.62, 0.77, q);
      const second = ease(0.76, 0.9, q);
      const pile = ease(0.86, 1, q);
      const open = 1 - meet;
      // The wave mirrors itself, so it stays smooth where the quarters join.
      const wave = 0.13 * open * (1 + 0.2 * Math.sin(time * 0.8));
      if (wave !== waved) {
        waved = wave;
        for (let i = 0; i < soft.count; i++) {
          const x = soft.getX(i),
            z = soft.getZ(i);
          soft.setY(
            i,
            level[i] +
              wave *
                (Math.cos(x * 2.5) * Math.cos(z * 1.7) +
                  0.5 * Math.cos(z * 3.6)),
          );
        }
        soft.needsUpdate = true;
        leaf.computeVertexNormals();
      }
      plies.forEach(({ it, side, base }) => {
        it.position.y = base + side * 0.52 * open * ease(0, 0.2, q + 0.12);
        it.rotation.z = side * 0.02 * open * Math.sin(time * 0.9);
      });
      sideFront.rotation.z = Math.PI * first;
      sideBack.rotation.z = Math.PI * first;
      sideFront.position.y = sideBack.position.y = 0.05 * first;
      backFold.rotation.x = Math.PI * second;
      backFold.position.y = 0.1 * second;
      // Bring the folded square back to the middle.
      napkin.position.set((S / 2) * first, 0, (S / 2) * second);
      slide.rotation.set(
        lerp(0.62, 0.74, pile) + 0.03 * Math.sin(time * 0.5),
        lerp(0.5, 0.42, pile) + 0.05 * Math.sin(time * 0.33),
        lerp(-0.1, 0.02, pile),
        'ZXY',
      );
      slide.scale.setScalar(lerp(0.82, 1.42, Math.max(first * 0.3, second)));
      slide.position.y = 0.1;
      stack.forEach((it, i) => {
        const own = ease(i * 0.08, 0.55 + i * 0.08, pile);
        it.visible = own > 0.001;
        it.position.set(0, lerp(-1.6, -0.062 - i * 0.087, own), 0);
        it.rotation.y = (i % 2 ? 1 : -1) * 0.02 * ((i * 7) % 3);
        it.scale.setScalar(own);
      });
    },
  };
}

export const builders: Record<string, (q: Quality) => Model> = {
  sugarcane,
  areca,
  paper,
  wood,
  tissue,
};
