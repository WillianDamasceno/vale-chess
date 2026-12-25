// Coordinates stay in the battlefield's frame while the chessboard rotates.
const clamp = (n, max) => Math.max(0, Math.min(max, n));

function position(side, index, advance) {
  const wing = index % 2;
  const slot = Math.floor(index / 2);
  const lane = slot % 2;
  const distance = advance[side][wing] - slot * 21;
  const jitter = ((index * 17) % 9) - 4;
  const homeX = 100 + Math.max(0, -distance) * 0.95;
  const homeY = (lane ? 44 : 76) + jitter;
  const bend = clamp(distance / 106, 1);
  const edge = (side === "b" ? 15 : 44) + jitter * 0.6;
  const x = homeX + (edge - homeX) * bend;
  const y = homeY + (142 - homeY) * bend + Math.max(0, distance - 106);
  return { x: wing ? 640 - x : x, y: side === "b" ? y : 640 - y };
}

export function formation(moves) {
  const advance = { w: [0, 0], b: [0, 0] };
  const dead = { w: new Map(), b: new Map() };
  // Alternating files assign the left and right wings. Promotions keep their pawn's identity.
  const files = [..."ahbgcfde"];
  const startingSquares = (ranks) =>
    ranks.flatMap((rank) => files.map((file) => file + rank));
  const squares = { w: startingSquares([2, 1]), b: startingSquares([7, 8]) };
  const roles = { w: [..."pppppppprrnnbbqk"], b: [..."pppppppprrnnbbqk"] };
  for (const { color, from, to, captured, flags, promotion } of moves) {
    const enemy = color === "w" ? "b" : "w";
    const file = to.charCodeAt(0) - 97;
    const forward = (to[1] - from[1]) * (color === "w" ? 1 : -1);
    if (captured) {
      // Keep casualties at the spot they occupied before the capture.
      const target = flags.includes("e") ? to[0] + from[1] : to;
      const victim = squares[enemy].indexOf(target);
      dead[enemy].set(victim, position(enemy, victim, advance));
      squares[enemy][victim] = null;
    }
    const own = squares[color];
    const mover = own.indexOf(from);
    own[mover] = to;
    if (promotion) roles[color][mover] = promotion;
    if (flags.includes("k") || flags.includes("q")) {
      const short = flags.includes("k");
      own[own.indexOf((short ? "h" : "a") + from[1])] =
        (short ? "f" : "d") + from[1];
    }
    for (const wing of [0, 1]) {
      const affinity = (wing ? file : 7 - file) / 7;
      const step = 13 + affinity * 32 + forward * 8;
      const current = advance[color][wing];
      // Once deployed, trade ground with the other army instead of marching off the field.
      advance[color][wing] = clamp(current + step, 358);
      if (current + step > 358) {
        const opposing = advance[enemy][wing];
        if (opposing > 320)
          advance[enemy][wing] = Math.max(320, opposing - 8 - affinity * 10);
      }
    }
  }
  const army = {};
  for (const side of ["b", "w"]) {
    army[side] = squares[side].map((square, i) => ({
      square,
      role: roles[side][i],
      ...(dead[side].get(i) ?? position(side, i, advance)),
      fallen: dead[side].has(i),
      direction: i % 2 ? 1 : -1,
    }));
  }
  for (const [i, black] of army.b.entries()) {
    if (black.fallen) continue;
    let nearest;
    let distance = 37;
    for (const white of army.w) {
      if (
        white.fallen ||
        white.duel !== undefined ||
        Math.abs(black.y - white.y) > 14
      )
        continue;
      const gap = Math.hypot(black.x - white.x, black.y - white.y);
      if (gap < distance) {
        nearest = white;
        distance = gap;
      }
    }
    if (nearest) {
      black.duel = nearest.duel = i;
      black.direction = Math.sign(nearest.x - black.x) || 1;
      nearest.direction = -black.direction;
    }
  }
  return army;
}
