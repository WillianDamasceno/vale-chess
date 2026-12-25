import { PNG } from "pngjs";
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync("public/pixel", { recursive: true });
let canvas;
function init(width, height) {
  canvas = new PNG({ width, height });
}
function rect(x, y, w, h, c) {
  for (
    let j = Math.max(0, Math.floor(y));
    j < Math.min(canvas.height, Math.floor(y + h));
    j++
  )
    for (
      let i = Math.max(0, Math.floor(x));
      i < Math.min(canvas.width, Math.floor(x + w));
      i++
    )
      canvas.data.writeUInt32BE(c * 256 + 255, (j * canvas.width + i) * 4);
}
function save(name) {
  writeFileSync("public/pixel/" + name + ".png", PNG.sync.write(canvas));
}
let seed = 34;
function rand(n) {
  seed = (seed * 16807) % 2147483647;
  return Math.floor((seed / 2147483647) * n);
}
init(400, 240);
const sky = [
  0x151733, 0x242050, 0x353070, 0x534790, 0x8260a1, 0xb878a5, 0xe88a90,
  0xffb479, 0xffdf9e,
];
sky.forEach((c, i) => rect(0, i * 16, 400, 240, c));
for (let i = 0; i < 144; i++) {
  const x = rand(400),
    y = rand(86);
  rect(x, y, 1, 1, 0xffecb3);
  if (i % 12 === 0) {
    rect(x - 1, y, 3, 1, 0xfff7ca);
    rect(x, y - 1, 1, 3, 0xfff7ca);
  }
}
for (let y = -15; y <= 15; y++) {
  const r = Math.round(Math.sqrt(225 - y * y));
  rect(357 - r, 58 + y, r * 2, 1, 0xffefb4);
}
for (let i = 0; i < 52; i++) {
  const x = rand(400),
    y = 72 + rand(54);
  rect(x, y, rand(42) + 7, 1, 0xffb699);
  rect(x + 5, y - 2, rand(12) + 2, 2, 0xfba394);
}
for (let layer = 0; layer < 3; layer++) {
  for (let x = -40; x < 440; x += 25 + rand(30)) {
    const top = 82 + rand(40) + layer * 22;
    for (let i = 0; i < 85; i++) {
      const w = Math.floor(i * 0.84) + rand(3),
        split = x + Math.floor(i * 0.2) + rand(4);
      rect(x - w, top + i, 2 * w + 1, 1, [0x875786, 0x524378, 0x293961][layer]);
      rect(
        split,
        top + i,
        x + w - split + 1,
        1,
        [0x614479, 0x363365, 0x1c294c][layer],
      );
      if (i < 10 + rand(6) && layer === 0)
        rect(x - w, top + i, w + rand(4), 1, 0xffcdad);
    }
  }
}
const stone = 0x24203f;
for (const [x, y, w] of [
  [7, 95, 8],
  [18, 76, 9],
  [29, 89, 7],
  [40, 101, 6],
  [12, 102, 26],
]) {
  rect(x, y, w, 53, stone);
  rect(x + w - 2, y, 2, 50, 0x523960);
  for (let i = 0; i < w * 2; i++)
    rect(x + Math.floor(i / 4), y - i, w - 2 * Math.floor(i / 4), 1, stone);
  for (let i = 0; i < 3; i++) rect(x + 2, y + 4 + i * 7, 1, 3, 0xffcd75);
}
for (let x = 0; x < 400; x++) {
  const y = 123 + Math.floor(Math.max(0, x - 35) * 0.92) + rand(5);
  rect(x, y, 1, 120, 0x202540);
}
for (let layer = 0; layer < 3; layer++) {
  for (let x = -5; x < 410; x += 3 + rand(9)) {
    const ground = 188 + layer * 24 + rand(17),
      h = 16 + rand(40) + layer * 5;
    const c = [0x163c4b, 0x0c293a, 0x0a1729][layer];
    rect(x, ground - h, 2, 140, c);
    for (let i = 0; i < h; i++) {
      const w = Math.floor(i * 0.23 * (0.65 + (i % 10) / 20));
      rect(x - w, ground - h + i, w * 2 + 1, 1, c);
    }
  }
}
save("valley");
// The square battlefield surrounds the playable board on all four sides.
init(320, 320);
rect(0, 0, 320, 320, 0x796040);
for (let i = 0; i < 18000; i++) {
  const x = rand(320),
    y = rand(320);
  const edge = Math.min(x, y, 320 - x, 320 - y);
  const grass = edge < rand(65);
  rect(
    x,
    y,
    1 + rand(5),
    1 + rand(3),
    grass
      ? [0x435337, 0x505e39, 0x333d31][rand(3)]
      : [0x90734a, 0x6c533b, 0x856842][rand(3)],
  );
}
for (const x of [7, 303])
  for (const y of [45, 306]) {
    rect(x, y - 33, 2, 34, 0x211624);
    rect(x, y - 34, 1, 33, 0xfabe5a);
    for (let j = 0; j < 11; j++) {
      const dy = Math.round(2 * Math.sin(j / 3));
      rect(x + 2 + j, y - 32 + dy, 1, 17, y < 150 ? 0x201f36 : 0xffefc5);
      rect(x + 2 + j, y - 32 + dy, 1, 1, 0xffdc6a);
      rect(x + 2 + j, y - 17 + dy, 1, 1, 0xffb34a);
    }
    rect(x + 6, y - 27, 2, 7, 0xffc849);
    rect(x + 4, y - 25, 6, 2, 0xffc849);
  }
save("battlefield");

// Each silhouette is drawn from the base up on a 32-pixel grid.
for (const side of ["white", "black"]) {
  const ink = 0x100d20,
    gold = 0xffbd36;
  const [light, body, shade] =
    side === "white"
      ? [0xffffff, 0xfff3ce, 0xc89b78]
      : [0x706390, 0x41395b, 0x19172b];
  for (const role of ["king", "queen", "bishop", "knight", "rook", "pawn"]) {
    init(32, 32);
    const cells = new Map();
    function box(x, y, w, h, color = body) {
      for (let j = y; j < y + h; j++)
        for (let i = x; i < x + w; i++) cells.set(j * 32 + i, color);
    }
    function band(y, w, h = 1, color) {
      box(16 - w / 2, y, w, h, color);
    }
    function profile(y, widths) {
      widths.forEach((w, i) => band(y + i, w));
    }
    const pawn = role === "pawn";
    band(27, pawn ? 16 : 24, 3);
    band(25, pawn ? 12 : 20, 2);
    band(26, pawn ? 12 : 20, 1, ink);
    if (pawn) {
      profile(10, [6, 10, 12, 12, 12, 12, 10, 6, 6, 10, 6, 6, 8, 10, 12]);
      band(19, 10, 1, ink);
    } else if (role === "rook") {
      band(8, 22, 8);
      for (const x of [9, 18]) box(x, 8, 5, 5, ink);
      band(16, 20, 1, ink);
      band(17, 16, 8);
      box(15, 19, 2, 4, ink);
    } else if (role === "knight") {
      // Ears, sloping muzzle, recessed jaw and flared mane.
      const spans = [
        [11, 12],
        [11, 13],
        [11, 14],
        [10, 19],
        [9, 21],
        [8, 22],
        [7, 23],
        [6, 24],
        [5, 24],
        [4, 25],
        [3, 25],
        [3, 26],
        [4, 26],
        [5, 26],
        [12, 26],
        [13, 26],
        [12, 25],
        [11, 25],
        [10, 25],
        [9, 25],
        [8, 25],
      ];
      spans.forEach(([a, b], i) => box(a, i + 4, b - a + 1, 1));
      box(10, 11, 3, 2, side === "black" ? gold : ink);
      box(5, 15, 2, 1, ink);
      for (let y = 15; y <= 18; y++) box(10, y, 17 - y + 1, 1, ink);
      for (let y = 8; y <= 22; y++)
        box(Math.min(22, 17 + Math.floor((y - 8) * 0.7)), y, 2, 1, ink);
      box(8, 17, 3, 1, ink);
    } else {
      profile(18, [10, 8, 8, 8, 10, 12, 16]);
      band(17, 16, 1, ink);
      band(15, 16, 2, role === "bishop" ? body : gold);
      if (role === "king") {
        band(2, 4, 9, gold);
        band(5, 12, 3, gold);
        profile(11, [16, 20, 20, 18]);
        band(14, 18, 1, ink);
      } else if (role === "queen") {
        for (const [x, y] of [
          [4, 8],
          [10, 6],
          [16, 4],
          [22, 6],
          [28, 8],
        ]) {
          box(x - 1, y - 1, 3, 3, gold);
          for (let j = y + 2; j <= 14; j++) {
            const centre = Math.round(x + ((16 - x) * (j - y)) / 24);
            const r = Math.min(3, Math.floor((j - y) / 3));
            box(centre - r, j, r * 2 + 1, 1);
          }
        }
        band(14, 20, 1, ink);
      } else {
        band(3, 4, 3, body);
        profile(6, [4, 8, 10, 12, 14, 14, 14, 12, 10]);
        for (let i = 0; i < 7; i++)
          box(20 - i, 7 + i, 3, 1, side === "black" ? gold : ink);
      }
    }
    for (const index of cells.keys())
      rect((index % 32) - 1, Math.floor(index / 32) - 1, 3, 3, ink);
    for (const [index, color] of cells) {
      const x = index % 32,
        y = Math.floor(index / 32);
      let fill = color;
      if (color === body) {
        if (!cells.has(index - 1) || !cells.has(index - 32)) fill = light;
        else if (
          !cells.has(index + 2) ||
          !cells.has(index + 1) ||
          !cells.has(index + 32)
        )
          fill = shade;
      }
      rect(x, y, 1, 1, fill);
    }
    save(side + "-" + role);
    raisedSet(cells, role, side, ink, gold);
  }
}

// Build the angled set independently, using the flat designs as profiles.
function raisedSet(cells, role, side, ink, gold) {
  const tones =
    side === "white"
      ? [0xfffef0, 0xffedbe, 0xeac18d, 0xb17c58, 0x805240]
      : [0xb6ace0, 0x796da3, 0x534778, 0x31284d, 0x201932];
  const metal = [0xfff1a0, 0xffca46, 0xf09123, 0xaa5115, 0x713414];
  const pixels = new Map();
  const put = (x, y, c) => pixels.set(y * 64 + x + 16, c);
  function disc(y, r, h, palette = tones) {
    const depth = Math.max(1, Math.round(r * (y < 27 ? 0.19 : 0.32)));
    for (let z = h; z >= 0; z--) {
      for (let x = -r; x < r; x++) {
        const u = (x + 0.5) / r;
        const dy = Math.round(depth * Math.sqrt(1 - u * u));
        const tone =
          u < -0.85
            ? 2
            : u < -0.54
              ? 1
              : u < -0.31
                ? 0
                : u < 0.17
                  ? 1
                  : u < 0.48
                    ? 2
                    : u < 0.78
                      ? 3
                      : 4;
        for (let j = -dy; j <= dy; j++) {
          const top = j < dy;
          put(
            16 + x,
            y + j + z,
            top ? palette[j < 0 ? 0 : 1] : palette[z === h && h > 1 ? 4 : tone],
          );
        }
      }
    }
  }
  const pawn = role === "pawn";
  disc(30, pawn ? 9 : 13, 4);
  disc(29, pawn ? 7 : 11, 2, metal);
  disc(27, pawn ? 6 : 10, 2);
  for (let y = 25; y >= 2; y--) {
    const xs = Array.from({ length: 32 }, (_, x) => x).filter((x) =>
      cells.has(y * 32 + x),
    );
    if (!xs.length) continue;
    const radius = xs.length / 2;
    const sculpted =
      role === "knight" ||
      role === "rook" ||
      (role === "queen" && y < 15) ||
      (role === "king" && y < 11);
    if (!sculpted) {
      const trim = xs.every((x) => cells.get(y * 32 + x) === gold);
      const line = xs.every((x) => cells.get(y * 32 + x) === ink);
      disc(
        y + 2,
        radius,
        1,
        trim ? metal : line ? [ink, ink, ink, ink, ink] : tones,
      );
    }
  }
  // The horse, battlements and crown have flat facets and bevels.
  for (let z = 4; z >= 0; z--)
    for (const [idx, c] of cells) {
      const x = idx % 32,
        y = Math.floor(idx / 32);
      if (y >= 25 || (z > 1 && (role === "king" || role === "queen"))) continue;
      const flat =
        role === "knight" ||
        role === "rook" ||
        (role === "queen" && y < 15) ||
        (role === "king" && y < 11);
      if (!flat) {
        if (role === "bishop" && y < 15 && (c === ink || c === gold))
          put(x, y + 3, c);
        continue;
      }
      if (role === "rook" && y <= 12 && c === ink) continue;
      const colors = c === gold ? metal : tones;
      const top = !cells.has(idx - 32);
      const tone =
        z > 0
          ? z === 4
            ? 2
            : top
              ? 0
              : 4
          : y === 24
            ? 3
            : x < 8
              ? 1
              : x < 12
                ? 0
                : x < 18
                  ? 1
                  : x < 22
                    ? 2
                    : 3;
      put(
        x - (role === "king" || role === "queen" ? 0 : 2) + z,
        y + (role === "king" || role === "queen" ? 1 : 4) - z,
        c === ink ? ink : colors[tone],
      );
    }
  if (role === "bishop")
    for (let i = 0; i < 6; i++) {
      put(20 - i, 9 + i, side === "black" ? gold : ink);
      put(21 - i, 9 + i, side === "black" ? gold : ink);
    }
  const coords = [...pixels.keys()].map((k) => [k % 64, Math.floor(k / 64)]);
  const bounds = [0, 1].map((axis) => {
    const values = coords.map((p) => p[axis]);
    return [Math.min(...values), Math.max(...values)];
  });
  const [[left, right], [top, bottom]] = bounds;
  const width = right - left + 3,
    height = bottom - top + 3;
  init(width, height);
  for (const [x, y] of coords) rect(x - left, y - top, 3, 3, ink);
  for (const [x, y] of coords)
    rect(x - left + 1, y - top + 1, 1, 1, pixels.get(y * 64 + x));
  save("3d-" + side + "-" + role);
}
