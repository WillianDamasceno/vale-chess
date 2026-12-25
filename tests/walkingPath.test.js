import { test } from "node:test";
import assert from "node:assert/strict";
import { position } from "../battle.js";
import { walkingPath } from "../walkingPath.js";

// The lines and quadratic curves stay inside the convex hull of their control points.
function check(a, b) {
  const points = walkingPath(a, b)
    .split(/[MLQ]/)
    .slice(1)
    .map((s) => s.trim().split(" ").map(Number));
  let [x, y] = points.shift();
  for (const segment of points) {
    const [u, v] = segment.slice(-2);
    const [cx, cy] =
      segment.length === 4 ? segment : [(x + u) / 2, (y + v) / 2];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20,
        s = 1 - t;
      const px = s * s * x + 2 * s * t * cx + t * t * u,
        py = s * s * y + 2 * s * t * cy + t * t * v;
      if (py > 94 && py < 594)
        assert.ok(
          Math.min(px, 640 - px) <= Math.min(48, 76 - 0.1 * py),
          `unsafe at ${px}, ${py}`,
        );
    }
    x = u;
    y = v;
  }
}
test("walks clear both edges and the wide near corners for every piece", () => {
  for (const side of ["w", "b"])
    for (let i = 0; i < 16; i++) {
      const squares = [..."abcdefgh"].flatMap((file) =>
        [1, 2, 3, 4, 5, 6, 7, 8].map((rank) => position(side, i, file + rank)),
      );
      for (const start of squares) for (const end of squares) check(start, end);
    }
});

test("a walk redirected midway through a near corner stays outside the rim", () => {
  for (const x of [18, 32, 46, 54, 120]) {
    for (const y of [600, 612, 628]) {
      check({ x, y }, { x: 39, y: 320 });
      check({ x: 640 - x, y }, { x: 601, y: 320 });
    }
  }
});
