export const levels = [
  "Camponês",
  "Escudeiro",
  "Soldado",
  "Arqueiro",
  "Cavaleiro",
  "Capitão",
  "Comandante",
  "General",
  "Lorde",
  "Rei",
  "Imperador",
  "Senhor dos Dragões",
  "Senhor do Xadrez",
].map((name, i) => ({ name, elo: 400 + i * 200 }));
export const initial = 0;
export const titleFor = (rating) =>
  levels.filter((l) => l.elo <= rating).at(-1) ?? { name: "Novice", elo: 0 };
export const scoreOf = (games) =>
  games.findLast((g) => g.mode === "ranked")?.after ?? initial;
export const peakOf = (games) =>
  games.reduce(
    (peak, g) =>
      g.mode === "ranked" ? Math.max(peak, g.before ?? initial, g.after) : peak,
    initial,
  );
export function change(rating, opponent, score) {
  const expected = 1 / (1 + 10 ** ((opponent - rating) / 400));
  return (
    Math.max(
      -rating,
      Math.sign(score - expected) *
        Math.round(32 * Math.abs(score - expected)) || 0,
    ) || 0
  );
}
export function record(games, match, score, reason, moves) {
  const before = scoreOf(games);
  const delta = match.mode === "ranked" ? change(before, match.elo, score) : 0;
  const after = before + delta;
  const unlock =
    titleFor(after).elo > titleFor(peakOf(games)).elo
      ? titleFor(after).name
      : null;
  return {
    ...match,
    score,
    reason,
    moves,
    before,
    after,
    delta,
    unlock,
    date: Date.now(),
  };
}
