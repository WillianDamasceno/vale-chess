// Build the fixed-camera chess set with Node. Coordinates are in square widths.
import * as T from "three";
import { PNG } from "pngjs";
import { writeFileSync } from "node:fs";

function model(role) {
  const parts = [];
  function add(g, x = 0, y = 0, z = 0, gold = false) {
    parts.push([g.translate(x, y, z), gold]);
  }
  function turn(points, gold = false) {
    add(
      new T.LatheGeometry(
        points.map(([r, y]) => new T.Vector2(r, y)),
        64,
      ),
      0,
      0,
      0,
      gold,
    );
  }
  function ball(x, y, z, r, gold = false) {
    add(new T.SphereGeometry(r, 32, 24), x, y, z, gold);
  }
  const h = {
    pawn: 0.42,
    knight: 0.32,
    rook: 0.53,
    bishop: 0.61,
    queen: 0.69,
    king: 0.74,
  }[role];
  turn([
    [0, 0],
    [0.32, 0],
    [0.345, 0.035],
    [0.345, 0.075],
    [0.32, 0.1],
    [0.28, 0.11],
    [0.29, 0.14],
    [0.26, 0.18],
    [0.21, 0.2],
    [0.16, 0.26],
    [0.12, h - 0.07],
    [0.16, h - 0.05],
    [0.2, h - 0.025],
    [0.2, h],
    [0, h],
  ]);
  turn(
    [
      [0.344, 0.04],
      [0.351, 0.05],
      [0.351, 0.07],
      [0.344, 0.08],
    ],
    true,
  );
  turn(
    [
      [0.18, h - 0.045],
      [0.21, h - 0.025],
      [0.21, h],
      [0.18, h + 0.015],
      [0, h + 0.015],
    ],
    true,
  );
  if (role === "pawn") ball(0, h + 0.16, 0, 0.202);
  if (role === "rook") {
    turn([
      [0.16, h],
      [0.24, 0.57],
      [0.282, 0.63],
      [0.282, 0.72],
      [0.18, 0.72],
      [0.18, 0.65],
      [0, 0.65],
    ]);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      add(
        new T.BoxGeometry(0.145, 0.12, 0.1)
          .translate(0, 0.76, 0.227)
          .rotateY(a),
      );
    }
  }
  if (role === "knight") {
    const shape = new T.Shape();
    const path = [
      [-0.23, 0],
      [-0.23, 0.14],
      [-0.16, 0.34],
      [-0.05, 0.46],
      [-0.04, 0.63],
      [0.06, 0.54],
      [0.16, 0.52],
      [0.19, 0.45],
      [0.34, 0.31],
      [0.29, 0.22],
      [0.12, 0.25],
      [0.035, 0.3],
      [0.06, 0.17],
      [0.19, 0],
    ];
    path.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
    shape.closePath();
    add(
      new T.ExtrudeGeometry(shape, {
        depth: 0.15,
        bevelSize: 0.023,
        bevelThickness: 0.038,
        bevelSegments: 4,
      })
        .translate(0, 0, -0.075)
        .rotateY(-0.32),
      0,
      h,
    );
    ball(0.09, 0.745, 0.145, 0.03, true);
    for (let i = 0; i < 6; i++)
      ball(-0.226 + i * i * 0.005, 0.46 + i * 0.064, -0.05, 0.061, true);
  }
  if (role === "bishop") {
    turn([
      [0.13, h],
      [0.195, 0.69],
      [0.2, 0.76],
      [0.17, 0.84],
      [0.065, 1.01],
      [0, 1.04],
    ]);
    ball(0, 1.045, 0, 0.056, true);
    add(
      new T.BoxGeometry(0.032, 0.18, 0.03).rotateZ(-0.55).rotateX(-0.51),
      0.012,
      0.852,
      0.16,
      true,
    );
  }
  if (role === "queen") {
    turn([
      [0.13, h],
      [0.16, 0.8],
      [0.245, 0.99],
      [0.21, 1],
      [0.16, 0.91],
      [0, 0.91],
    ]);
    ball(0, 0.94, 0, 0.14);
    for (let i = 0; i < 8; i++) {
      let a = (i * Math.PI) / 4;
      ball(0.22 * Math.cos(a), 1, 0.22 * Math.sin(a), 0.043, true);
    }
    ball(0, 1.095, 0, 0.052, true);
  }
  if (role === "king") {
    turn([
      [0.13, h],
      [0.23, 0.95],
      [0.23, 0.99],
      [0.18, 1.02],
      [0, 1.02],
    ]);
    add(new T.BoxGeometry(0.075, 0.285, 0.075), 0, 1.145, 0, true);
    add(new T.BoxGeometry(0.245, 0.071, 0.076), 0, 1.185, 0, true);
  }
  return parts;
}

// Orthographic depth buffer with interpolated normals and a warm key light.
const size = 512,
  V = T.Vector3;
const light = new V(-0.65, 0.85, 0.55).normalize(),
  eye = new V(0, 0.6, 0.8),
  half = light.clone().add(eye).normalize();
function render(parts, side) {
  const depth = new Float32Array(size * size).fill(-Infinity),
    pixels = new Uint8ClampedArray(size * size * 4);
  for (const [geo, gold] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const { position: p, normal: n } = g.attributes;
    const base = gold
      ? [201, 144, 55]
      : side === "white"
        ? [236, 218, 174]
        : [33, 44, 43];
    const vertices = Array.from({ length: p.count }, (_, i) => [
      (0.5 + p.getX(i)) * size,
      ((1.34 - 0.8 * p.getY(i) + 0.6 * p.getZ(i)) * size) / 1.6,
      0.6 * p.getY(i) + 0.8 * p.getZ(i),
      new V().fromBufferAttribute(n, i),
    ]);
    for (let i = 0; i < vertices.length; i += 3) {
      const [a, b, c] = vertices.slice(i, i + 3);
      const u = b[0] - a[0],
        v = b[1] - a[1],
        w = c[0] - a[0],
        t = c[1] - a[1],
        det = u * t - v * w;
      if (Math.abs(det) < 1e-7) continue;
      for (
        let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
        y <= Math.min(size - 1, Math.max(a[1], b[1], c[1]));
        y++
      )
        for (
          let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
          x <= Math.min(size - 1, Math.max(a[0], b[0], c[0]));
          x++
        ) {
          const j = ((x - a[0]) * t - (y - a[1]) * w) / det,
            k = ((y - a[1]) * u - (x - a[0]) * v) / det,
            l = 1 - j - k;
          if (Math.min(j, k, l) < 0) continue;
          const offset = y * size + x,
            z = a[2] * l + b[2] * j + c[2] * k;
          if (z <= depth[offset]) continue;
          depth[offset] = z;
          const normal = a[3]
            .clone()
            .multiplyScalar(l)
            .addScaledVector(b[3], j)
            .addScaledVector(c[3], k)
            .normalize();
          const diffuse =
            0.49 + 0.62 * Math.max(0, normal.dot(light)) + 0.09 * normal.y;
          const shine =
            100 * Math.max(0, normal.dot(half)) ** 24 +
            45 * (1 - Math.abs(normal.dot(eye))) ** 3;
          for (let d = 0; d < 3; d++)
            pixels[4 * offset + d] = base[d] * diffuse + shine;
          pixels[4 * offset + 3] = 255;
        }
    }
  }
  const png = new PNG({ width: size / 2, height: size / 2 });
  for (let y = 0; y < size; y += 2)
    for (let x = 0; x < size; x += 2) {
      const i = y * size + x,
        index = i - x;
      const out = index + x * 2;
      const samples = [i, i + 1, i + size, i + size + 1].filter(
        (s) => pixels[s * 4 + 3],
      );
      if (!samples.length) continue;
      for (let d = 0; d < 3; d++)
        png.data[out + d] =
          samples.reduce((sum, s) => sum + pixels[4 * s + d], 0) /
          samples.length;
      png.data[out + 3] = (255 * samples.length) / 4;
    }
  return PNG.sync.write(png);
}
for (const role of ["king", "queen", "bishop", "knight", "rook", "pawn"]) {
  const parts = model(role);
  for (const side of ["white", "black"])
    writeFileSync(
      "public/pieces/" + side + "-" + role + ".png",
      render(parts, side),
    );
}
