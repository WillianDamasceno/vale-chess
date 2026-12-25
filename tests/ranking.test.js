import test from "node:test";
import assert from "node:assert/strict";
import {
  change,
  levels,
  record,
  scoreOf,
  peakOf,
  titleFor,
} from "../ranking.js";

test("Elo changes at K=32 for wins, draws and losses", () => {
  for (const [elo, expected] of [
    [800, [3, -13, -29]],
    [1000, [8, -8, -24]],
    [1200, [16, 0, -16]],
    [1400, [24, 8, -8]],
    [1600, [29, 13, -3]],
  ]) {
    assert.deepEqual(
      [1, 0.5, 0].map((score) => change(1200, elo, score)),
      expected,
    );
  }
});
test("local and casual results preserve the ranked score", () => {
  const games = [];
  assert.equal(scoreOf(games), 0);
  for (const mode of ["ranked", "casual", "local"]) {
    games.push(record(games, { mode, elo: 1200 }, 1, "Checkmate", []));
    assert.equal(scoreOf(games), 32);
  }
});
test("all 13 titles unlock at their thresholds, with no repeated unlocks after a loss", () => {
  assert.equal(levels.length, 13);
  for (const l of levels) assert.equal(titleFor(l.elo).name, l.name);
  const games = [{ mode: "ranked", after: 1399 }];
  const add = (score) =>
    games.push(
      record(games, { mode: "ranked", elo: 1400 }, score, "Checkmate", []),
    );
  add(1);
  assert.equal(games.at(-1).unlock, "Capitão");
  add(0);
  assert.equal(titleFor(scoreOf(games)).name, "Cavaleiro");
  assert.equal(peakOf(games), 1415);
  add(1);
  assert.equal(games.at(-1).unlock, null);
});

test("unranked profiles start at zero and existing ranked history is preserved", () => {
  const games = [{ mode: "local", before: 1200, after: 1200 }];
  assert.equal(scoreOf(games), 0);
  assert.equal(peakOf(games), 0);
  assert.equal(change(0, 400, 0), 0);
  assert.equal(
    record(games, { mode: "ranked", elo: 400 }, 1, "Checkmate", []).after,
    29,
  );
  games.push({ mode: "ranked", before: 1200, after: 1184 });
  assert.equal(scoreOf(games), 1184);
  assert.equal(peakOf(games), 1200);
});
