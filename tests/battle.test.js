import { test } from "node:test";
import assert from "node:assert/strict";
import { formation } from "../battle.js";
import { Chess } from "chess.js";

const game = new Chess();
for (const san of "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7".split(
  " ",
))
  game.move(san);
const moves = game.history({ verbose: true });

test("armies start at opposite ends and only the moving pieces advance", () => {
  const start = formation([]);
  assert.ok(start.b.every((u) => u.y < 90 && u.duel === undefined));
  assert.ok(start.w.every((u) => u.y > 550 && u.duel === undefined));
  let before = start;
  for (const [n, move] of moves.entries()) {
    const after = formation(moves.slice(0, n + 1));
    const moved = [];
    for (const side of ["w", "b"]) {
      before[side].forEach(({ x, y, square }, i) => {
        const unit = after[side][i];
        if (x !== unit.x || y !== unit.y) moved.push(square);
      });
    }
    const expected = [move.from];
    if (move.flags.includes("k")) expected.push("h" + move.from[1]);
    assert.deepEqual(moved.sort(), expected.sort());
    before = after;
  }
});

test("only nearby living opponents duel and fighting alone never kills", () => {
  let engaged = false;
  for (let n = 1; n <= moves.length; n++) {
    const { b, w } = formation(moves.slice(0, n));
    assert.ok([...b, ...w].every((u) => !u.fallen));
    for (const unit of b.filter((u) => u.duel !== undefined)) {
      const opponent = w.find((u) => u.duel === unit.duel);
      assert.ok(Math.hypot(unit.x - opponent.x, unit.y - opponent.y) < 37);
      engaged = true;
    }
  }
  assert.ok(engaged);
});

test("capture casualties stay put and replay restores the same battlefield", () => {
  const chess = new Chess();
  for (const move of "e4 d5 exd5 Qxd5 Nc3 Qe5 Be2 Qxe2 Ngxe2".split(" "))
    chess.move(move);
  const history = chess.history({ verbose: true });
  const capture = history.slice(0, 3);
  const victim = formation([]).b.findIndex((u) => u.square === "d7");
  assert.ok(formation(capture).b[victim].fallen);
  assert.deepEqual(formation(history).b[victim], formation(capture).b[victim]);
  assert.deepEqual(
    formation(history),
    formation(JSON.parse(JSON.stringify(history))),
  );
  for (let n = 0; n <= history.length; n++) {
    const army = formation(history.slice(0, n));
    for (const side of ["w", "b"]) {
      assert.equal(army[side].length, 16);
      assert.equal(
        army[side].filter((u) => u.fallen).length,
        history.slice(0, n).filter((m) => m.captured && m.color !== side)
          .length,
      );
    }
  }
});
test("each surviving warrior tracks its piece through castling, en passant and promotion", () => {
  for (const line of [
    moves.map((m) => m.san),
    "e4 a6 e5 d5 exd6".split(" "),
    "a4 h5 a5 h4 a6 h3 axb7 hxg2 bxa8=Q".split(" "),
  ]) {
    const chess = new Chess();
    for (const san of line) chess.move(san);
    const army = formation(chess.history({ verbose: true }));
    for (const side of ["b", "w"]) {
      assert.deepEqual(
        army[side]
          .filter((u) => !u.fallen)
          .map((u) => u.square)
          .sort(),
        chess
          .board()
          .flat()
          .filter((p) => p?.color === side)
          .map((p) => p.square)
          .sort(),
      );
    }
  }
});

test("sprites follow each chess piece, including underpromotion", () => {
  const chess = new Chess();
  for (const san of [
    "a4",
    "h5",
    "a5",
    "h4",
    "a6",
    "h3",
    "axb7",
    "hxg2",
    "bxa8=N",
  ]) {
    chess.move(san);
    const army = formation(chess.history({ verbose: true }));
    for (const unit of [...army.w, ...army.b]) {
      if (!unit.fallen) assert.equal(unit.role, chess.get(unit.square).type);
    }
  }
});
