// Route feet through the clear strips above and below the projected board.
// Identify the narrow side lanes so a new move can interrupt a rounded turn safely.
export function walkingPath(a, b) {
  const row = (p) => {
    const edge = Math.min(p.x, 640 - p.x);
    if (p.y >= 598 && edge > 16) return 1;
    return edge >= 48 ? -1 : 0;
  };
  let d = `M${a.x} ${a.y}`;
  if (row(a) !== row(b)) {
    const home = row(a) ? a : b;
    const flank = row(a) ? b : a;
    const inset = row(home) === 1 ? 12 : 35;
    const corner = { x: flank.x < 320 ? inset : 640 - inset, y: home.y };
    const near = (p) => {
      const dx = p.x - corner.x,
        dy = p.y - corner.y;
      const fraction = Math.min(0.5, 16 / Math.hypot(dx, dy));
      return `${corner.x + dx * fraction} ${corner.y + dy * fraction}`;
    };
    d += ` L${near(a)} Q${corner.x} ${corner.y} ${near(b)}`;
  }
  return d + ` L${b.x} ${b.y}`;
}
