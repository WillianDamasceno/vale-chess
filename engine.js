import script from "stockfish/bin/stockfish-19-lite-single.js?url";
import wasm from "stockfish/bin/stockfish-19-lite-single.wasm?url";

// Each search owns its worker so undo and new games can cancel stale replies.
export function requestMove(history, elo, onMove, onError) {
  let worker, timeout;
  function stop() {
    clearTimeout(timeout);
    worker?.terminate();
  }
  function fail() {
    stop();
    onError();
  }
  try {
    const url = new URL(script, location.href);
    url.hash = encodeURIComponent(new URL(wasm, location.href).href);
    worker = new Worker(url);
    worker.onerror = fail;
    timeout = setTimeout(fail, 15000);
    const send = (cmd) => worker.postMessage(cmd);
    worker.onmessage = ({ data }) => {
      if (data === "uciok") {
        send("setoption name UCI_LimitStrength value true");
        send("setoption name UCI_Elo value " + Math.max(1320, elo));
        send("isready");
      } else if (data === "readyok") {
        send(
          "position startpos moves " +
            history.map((m) => m.from + m.to + (m.promotion || "")).join(" "),
        );
        send("go movetime " + Math.round(260 + (elo - 400) * 0.26));
      } else if (data.startsWith("bestmove ")) {
        stop();
        const uci = data.split(" ")[1];
        if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return fail();
        onMove(uci);
      }
    };
    send("uci");
  } catch {
    fail();
  }
  return stop;
}

export function pickReply(game, elo, uci) {
  const choices = game.moves({ verbose: true });
  const best = choices.find((m) => m.from + m.to + (m.promotion || "") === uci);
  if (!best) return null;
  // Stockfish Lite's minimum UCI Elo is 1320. Lower tiers sometimes miss the best reply.
  if (elo < 1320 && Math.random() < (1320 - elo) / 1170) {
    const alternatives = choices.filter((m) => m !== best);
    return (
      alternatives[Math.floor(Math.random() * alternatives.length)] ?? best
    );
  }
  return best;
}
