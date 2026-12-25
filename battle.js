// Each warrior stays on its starting flank so it never crosses the chessboard.
const files = [..."ahbgcfde"];
export function position(side, index, square) {
  const right = index % 2;
  const rank = side === "w" ? Number(square[1]) : 9 - Number(square[1]);
  const file = square.charCodeAt(0) - 97;
  const lane = right ? 7 - file : file;
  const jitter = ((index * 17) % 9) - 4;
  let x, y;
  if (rank <= 2) {
    x = 106 + lane * 57;
    // Leave room for the near rim, the board's thickness and a full sprite.
    y = (side === "w" ? (rank === 1 ? 9 : 34) : rank === 1 ? 44 : 79) + jitter;
  } else {
    // Opposing fourth ranks meet near the middle of the battlefield.
    y = [0, 0, 0, 200, 316, 384, 440, 492, 538][rank] + (lane - 3) * 10;
    // The projected edge widens toward the viewer. Taper the inner lane.
    const screenY = side === "w" ? 640 - y : y;
    x =
      (side === "b" ? 15 : Math.min(41, 39 - (screenY - 320) * 0.1)) +
      jitter * 0.5;
  }
  return { x: right ? 640 - x : x, y: side === "b" ? y : 640 - y };
}

export function formation(moves) {
  const dead = { w: new Map(), b: new Map() };
  // Alternating files assign the left and right wings. Promotions keep their pawn's identity.

  const startingSquares = (ranks) =>
    ranks.flatMap((rank) => files.map((file) => file + rank));
  const squares = { w: startingSquares([2, 1]), b: startingSquares([7, 8]) };
  const roles = { w: [..."pppppppprrnnbbqk"], b: [..."pppppppprrnnbbqk"] };
  for (const { color, from, to, captured, flags, promotion } of moves) {
    const enemy = color === "w" ? "b" : "w";
    if (captured) {
      // Keep casualties at the spot they occupied before the capture.
      const target = flags.includes("e") ? to[0] + from[1] : to;
      const victim = squares[enemy].indexOf(target);
      dead[enemy].set(victim, position(enemy, victim, target));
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
  }
  const army = {};
  for (const side of ["b", "w"]) {
    army[side] = squares[side].map((square, i) => ({
      square,
      role: roles[side][i],
      ...(dead[side].get(i) ?? position(side, i, square)),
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
