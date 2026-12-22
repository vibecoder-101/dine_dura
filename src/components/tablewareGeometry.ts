import * as T from 'three';

export function tableware(index: number) {
  if (index === 5) return tray();
  if (index === 6) return napkin();
  const group = new T.Group();
  function shell(profile: number[][], color: string, ribs = false) {
    const g = new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      ribs ? 960 : 256,
    );
    const pos = g.attributes.position;
    const colors = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      if (ribs) {
        const offset = 1 + 0.013 * Math.cos(120 * Math.atan2(x, z));
        pos.setXYZ(i, x * offset, y, z * offset);
      }
      const grain = x + 0.04 * Math.sin(z * 4 + x * 3);
      const tint =
        index === 2
          ? 0.9 +
            0.085 * Math.sin(grain * 63) +
            0.07 * Math.sin(grain * 151) +
            0.05 * Math.sin(grain * 13)
          : 1;
      const shade =
        tint * (0.85 + 0.15 * T.MathUtils.smoothstep(y, -0.5, 0.16));
      colors.push(shade, shade, shade);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    if (ribs) g.computeVertexNormals();
    group.add(
      new T.Mesh(
        g,
        new T.MeshStandardMaterial({
          color,
          roughness: 0.82,
          side: T.DoubleSide,
          vertexColors: true,
        }),
      ),
    );
  }
  if (index === 3 || index === 4) return utensil(index === 4);
  if (index === 0) {
    shell(
      [
        [0, -1.18],
        [0.79, -1.18],
        [0.8, -1.15],
        [1.08, 1.15],
        [1.05, 1.16],
        [0.76, -1.09],
        [0, -1.09],
      ],
      '#ffefd5',
    );
    shell(
      [
        [0.8, -1.11],
        [0.84, -1.1],
        [1.104, 1.08],
        [1.07, 1.09],
      ],
      '#bc6b30',
      true,
    );
    const rim = new T.Mesh(
      new T.TorusGeometry(1.076, 0.052, 24, 144),
      new T.MeshStandardMaterial({ color: '#fff1df' }),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.15;
    group.add(rim);
  } else if (index === 1) {
    shell(
      [
        [0, -0.18],
        [1.07, -0.18],
        [1.16, -0.16],
        [1.22, -0.12],
        [1.38, 0.11],
        [1.43, 0.14],
        [1.65, 0.16],
        [1.67, 0.19],
        [1.64, 0.22],
        [1.42, 0.2],
        [1.35, 0.17],
        [1.17, -0.07],
        [1.09, -0.11],
        [0, -0.11],
      ],
      '#f5e6cf',
    );
  } else {
    shell(
      [
        [0, -0.64],
        [0.83, -0.64],
        [0.95, -0.6],
        [1.06, -0.5],
        [1.45, 0.46],
        [1.55, 0.53],
        [1.56, 0.58],
        [1.45, 0.58],
        [1.39, 0.52],
        [1, -0.43],
        [0.91, -0.52],
        [0.81, -0.55],
        [0, -0.55],
      ],
      '#d79953',
    );
  }
  return group;
}

// Extrude the handle and tines. The spoon uses an elliptical lathed bowl.
function utensil(fork: boolean) {
  const outline = new T.Shape();
  outline.moveTo(-0.115, -1.42);
  outline.bezierCurveTo(-0.14, -1.65, 0.14, -1.65, 0.115, -1.42);
  outline.lineTo(0.09, 0.46);
  if (fork) {
    outline.bezierCurveTo(0.1, 0.63, 0.25, 0.6, 0.25, 0.91);
    for (let i = 0; i < 3; i++) {
      const x = 0.25 - i * 0.18;
      outline.lineTo(x - 0.035, 1.52);
      outline.quadraticCurveTo(x - 0.07, 1.6, x - 0.105, 1.52);
      outline.lineTo(x - 0.13, 1.04);
      if (i < 2) outline.quadraticCurveTo(x - 0.155, 0.98, x - 0.18, 1.04);
    }
    outline.bezierCurveTo(-0.25, 0.6, -0.1, 0.63, -0.09, 0.46);
  } else {
    outline.lineTo(0.09, 0.57);
    outline.lineTo(-0.09, 0.57);
  }
  outline.closePath();
  const geo = new T.ExtrudeGeometry(outline, {
    depth: 0.036,
    bevelSize: 0.009,
    bevelThickness: 0.009,
    bevelSegments: 3,
    curveSegments: 24,
  });
  const positions = geo.attributes.position;
  const shades = [];
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      y = positions.getY(i);
    const grain =
      1 +
      0.055 * Math.sin(190 * x + Math.sin(5 * y)) +
      0.04 * Math.cos(379 * x + y);
    shades.push(grain, grain, grain);
    if (fork)
      positions.setZ(
        i,
        positions.getZ(i) + 0.08 * Math.sin(Math.max(0, y - 0.5) * 4),
      );
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(shades, 3));
  const group = new T.Group();
  const material = new T.MeshStandardMaterial({
    color: fork ? '#fff5dc' : '#c88c52',
    roughness: 0.86,
    vertexColors: true,
  });
  geo.computeVertexNormals();
  group.add(new T.Mesh(geo, material));
  if (!fork) {
    const profile = [];
    for (let i = 0; i <= 24; i++) {
      const r = i / 24;
      profile.push(new T.Vector2(r, -0.17 * (1 - r * r)));
    }
    for (let i = 24; i >= 0; i--) {
      const r = i / 24;
      profile.push(new T.Vector2(r, 0.035 - 0.17 * (1 - r * r)));
    }
    const bowl = new T.Mesh(
      new T.LatheGeometry(profile, 96),
      new T.MeshStandardMaterial({
        color: '#d69d62',
        side: T.DoubleSide,
        roughness: 0.85,
      }),
    );
    bowl.scale.set(0.355, 1, 0.52);
    bowl.rotation.x = Math.PI / 2;
    bowl.position.y = 1.04;
    group.add(bowl);
  }
  return group;
}

export function disposeTableware(group: T.Group) {
  group.traverse((mesh) => {
    if (mesh instanceof T.Mesh) {
      if (mesh instanceof T.InstancedMesh) mesh.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  });
}

// A single pressed sheet with three rounded wells and a rolled outside lip.
function tray() {
  const geometry = new T.PlaneGeometry(2.68, 2.36, 180, 160);
  geometry.rotateX(-Math.PI / 2);
  const vertices = geometry.attributes.position;
  const shades = [];
  function box(x: number, z: number, w: number, h: number, r: number) {
    const dx = Math.abs(x) - w + r,
      dz = Math.abs(z) - h + r;
    return (
      Math.hypot(Math.max(0, dx), Math.max(0, dz)) +
      Math.min(0, Math.max(dx, dz)) -
      r
    );
  }
  for (let i = 0; i < vertices.count; i++) {
    let x = vertices.getX(i),
      z = vertices.getZ(i);
    const dx = Math.max(0, Math.abs(x) - 1.13),
      dz = Math.max(0, Math.abs(z) - 0.97);
    const d = Math.hypot(dx, dz);
    if (d > 0.21) {
      x = Math.sign(x) * (1.13 + (dx * 0.21) / d);
      z = Math.sign(z) * (0.97 + (dz * 0.21) / d);
    }
    const well = Math.min(
      box(x + 0.5, z, 0.735, 1.07, 0.18),
      box(x - 0.78, Math.abs(z) - 0.56, 0.45, 0.51, 0.15),
    );
    const floor = T.MathUtils.smoothstep(-well, 0, 0.145);
    const lip = T.MathUtils.smoothstep(box(x, z, 1.34, 1.18, 0.21), -0.045, 0);
    vertices.setXYZ(i, x, 0.18 - 0.39 * floor - 0.045 * lip, z);
    const shade = 0.99 - 0.13 * floor;
    shades.push(shade, shade, shade);
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(shades, 3));
  geometry.computeVertexNormals();
  const group = new T.Group();
  group.add(
    new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({
        color: '#fbf3e4',
        vertexColors: true,
        side: T.DoubleSide,
      }),
    ),
  );
  return group;
}

function napkin() {
  const group = new T.Group();
  const outline = new T.Shape();
  outline.moveTo(-1.12, -1.16);
  outline.lineTo(1.12, -1.16);
  outline.quadraticCurveTo(1.16, -1.16, 1.16, -1.12);
  outline.lineTo(1.16, 1.12);
  outline.quadraticCurveTo(1.16, 1.16, 1.12, 1.16);
  outline.lineTo(-1.12, 1.16);
  outline.quadraticCurveTo(-1.16, 1.16, -1.16, 1.12);
  outline.lineTo(-1.16, -1.12);
  outline.quadraticCurveTo(-1.16, -1.16, -1.12, -1.16);
  for (let i = 0; i < 6; i++) {
    const geometry = new T.ExtrudeGeometry(outline, {
      depth: 0.026,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
    const sheet = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({
        color: i % 2 ? '#fffdf7' : '#eee8dd',
        roughness: 1,
      }),
    );
    sheet.rotation.x = -Math.PI / 2;
    sheet.rotation.z = (i - 2) * 0.022;
    sheet.position.y = (i - 2.5) * 0.052;
    group.add(sheet);
  }
  // Embossed border on the top fold.
  const bead = new T.InstancedMesh(
    new T.SphereGeometry(0.013, 6, 4),
    new T.MeshStandardMaterial({ color: '#ede7db' }),
    4 * 50 * 2,
  );
  let n = 0;
  for (let side = 0; side < 4; side++)
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 50; i++) {
        const a = (side * Math.PI) / 2 + 3 * 0.022,
          x = (i - 24.5) * 0.041,
          z = 1.08 - row * 0.04;
        bead.setMatrixAt(
          n++,
          new T.Matrix4().makeTranslation(
            x * Math.cos(a) + z * Math.sin(a),
            0.165,
            z * Math.cos(a) - x * Math.sin(a),
          ),
        );
      }
  group.add(bead);
  return group;
}
