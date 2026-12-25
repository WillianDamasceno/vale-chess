import { requestMove, pickReply } from "./engine.js";
import { levels, scoreOf, record, change, titleFor } from "./ranking.js";
import { Profile, Result, modes } from "./Profile.jsx";
import KingSounds from "./KingSounds.jsx";
import React, { useLayoutEffect, useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Armies, celebrate } from "./Armies.jsx";
import { Chess } from "chess.js";
import {
  ChessKnight,
  Trophy,
  Flag,
  Sun,
  Moon,
  ScrollText,
  Undo2,
  ArrowUpDown,
  Swords,
  Users,
  Bot,
  Infinity as Unlimited,
  CircleHelp,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
  Castle,
  TreeDeciduous,
  ChevronRight,
} from "lucide-react";
import "@fontsource/crimson-pro/400.css";
import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/700.css";
import "@lichess-org/chessground/assets/chessground.cburnett.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/pixelify-sans/400.css";
import "@fontsource/pixelify-sans/700.css";
import "./style.css";
import "./themes.css";
import "./daylight.css";
import "./ranking.css";
import { followDaylight, worldTime, setWorldTime } from "./daylight.js";
import {
  sound,
  isMuted,
  setMuted,
  playAmbience,
  getVolume,
  setVolume,
} from "./sound.js";

const roles = {
  p: "pawn",
  k: "king",
  q: "queen",
  r: "rook",
  n: "knight",
  b: "bishop",
};
const name = (c) => (c === "w" ? "White" : "Black");
const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const key = "tempo.game.v1";
function restore() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    const game = new Chess();
    for (const move of data.moves) game.move(move);
    return { ...data, game };
  } catch {
    return { game: new Chess(), cpu: false, flip: false };
  }
}
function startClock(minutes) {
  return minutes
    ? { w: minutes * 60000, b: minutes * 60000, since: Date.now() }
    : null;
}
function remaining(clock, c) {
  return Math.max(0, clock[c] - (clock.since ? Date.now() - clock.since : 0));
}
function Clock({ clock, c, active }) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => tick((n) => n + 1), 200);
    return () => clearInterval(id);
  }, [active]);
  const seconds = Math.ceil((active ? remaining(clock, c) : clock[c]) / 1000);
  return (
    <span className={"time clock" + (active ? " active" : "")}>
      {String(Math.floor(seconds / 60)).padStart(2, "0")}:
      {String(seconds % 60).padStart(2, "0")}
    </span>
  );
}
const themes = { classic: "Classic", vale: "Vale", pixel: "8-bit Vale" };
function VolumeSlider({ channel, label }) {
  const [level, setLevel] = useState(() => getVolume(channel));
  return (
    <label className="volume-row">
      {label}
      <span>{level}%</span>
      <input
        type="range"
        min="0"
        max="100"
        aria-label={label}
        aria-valuetext={level + "%"}
        value={level}
        onChange={(e) => {
          const next = e.target.valueAsNumber;
          setLevel(next);
          setVolume(channel, next);
        }}
      />
    </label>
  );
}
const flightPaths = [
  "M84 188 C25 105 192 64 209 146 S304 201 235 269 S171 162 120 213 Q107 220 84 188 Z",
  "M480 105 C395 56 328 201 399 228 S553 166 575 243 S618 118 535 133 Q516 126 480 105 Z",
  "M304 359 C215 334 228 462 128 441 S59 570 164 537 S203 463 298 479 S396 384 304 359 Z",
  "M473 434 C511 388 570 418 542 353 S413 311 428 382 S361 538 450 548 S518 503 480 486 Q443 470 473 434 Z",
];
function Fireflies({ pixel }) {
  return (
    <svg className="fireflies" viewBox="0 0 640 640" aria-hidden="true">
      {flightPaths.map((path, i) => (
        <g key={path}>
          <animateMotion
            path={path}
            dur={18 + i * 3 + "s"}
            repeatCount="indefinite"
            rotate="auto"
          />
          <g className="glimmer" style={{ animationDelay: -i * 1.7 + "s" }}>
            {pixel ? (
              <path
                d="M-2 -2h4v4h-4z M-4 -4h2v2h-2z M-4 2h2v2h-2z"
                fill="#fffa79"
              />
            ) : (
              <>
                <path
                  className="wings"
                  d="M0 0 Q-6 -6 -2 -5 L1 0 L-2 5 Q-6 6 0 0"
                  fill="#fffee2"
                />
                <circle
                  r="2.3"
                  fill="#ffff9b"
                  stroke="#aa751e"
                  strokeWidth=".7"
                />
              </>
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}
function displayPreference(key, options, fallback) {
  const param = new URLSearchParams(window.location.search)
    .get(key)
    ?.toLowerCase();
  if (options.includes(param)) return param;
  try {
    const stored = localStorage.getItem("vale." + key)?.toLowerCase();
    if (options.includes(stored)) return stored;
  } catch {}
  return fallback;
}

function DaylightControl({ visible }) {
  const [time, update] = useState(worldTime);
  const manual = useRef();
  useLayoutEffect(() => {
    const stop = followDaylight(update);
    return () => {
      stop();
      clearTimeout(manual.current);
      delete document.body.dataset.seeking;
    };
  }, []);
  if (!visible) return null;
  const display = [Math.floor(time / 60), time % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  const day = time >= 360 && time < 1080;
  function seek(event) {
    const next = event.target.valueAsNumber;
    document.body.dataset.seeking = "true";
    clearTimeout(manual.current);
    manual.current = setTimeout(
      () => delete document.body.dataset.seeking,
      300,
    );
    setWorldTime(next);
    update(next);
  }
  return (
    <label className="daylight-control">
      <span>{day ? <Sun /> : <Moon />}Time of day</span>
      <output>{display}</output>
      <input
        aria-label="Time of day"
        aria-valuetext={display + (day ? " day" : " night")}
        type="range"
        min="0"
        max="1439"
        value={time}
        onChange={seek}
      />
    </label>
  );
}

function App() {
  const [battle, setBattle] = useState(() => {
    try {
      return localStorage.getItem("vale.battle") === "true";
    } catch {
      return false;
    }
  });
  const [flies, setFlies] = useState(() => {
    try {
      const stored = localStorage.getItem("vale.fireflies");
      if (stored !== null) return stored === "true";
    } catch {}
    return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  });
  const [theme, setTheme] = useState(() =>
    displayPreference("theme", Object.keys(themes), "vale"),
  );
  const [threeD, setThreeD] = useState(
    () => displayPreference("view", ["2d", "3d"], "2d") === "3d",
  );
  useLayoutEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("theme", theme);
    url.searchParams.set("view", threeD ? "3d" : "2d");
    window.history.replaceState(window.history.state, "", url);
    document.body.dataset.theme = theme;
    try {
      localStorage.setItem("vale.theme", theme);
      localStorage.setItem("vale.view", threeD ? "3D" : "2D");
    } catch {
      /* The URL still preserves the selection. */
    }
  }, [theme, threeD]);
  const [silent, setSilent] = useState(isMuted);
  const ambienceEnabled = theme !== "classic" && !silent;
  useEffect(() => {
    if (ambienceEnabled) return playAmbience();
  }, [ambienceEnabled]);
  const [saved] = useState(restore),
    game = saved.game,
    [clock, setClock] = useState(saved.clock ?? null),
    [minutes, setMinutes] = useState(10),
    [failed, setFailed] = useState(false),
    [fen, refresh] = useState(game.fen()),
    [selected, select] = useState(null),
    [flip, rotate] = useState(saved.flip),
    [games, setGames] = useState(saved.games ?? []),
    [match, setMatch] = useState(
      () =>
        saved.match ?? {
          id: Date.now(),
          mode: saved.cpu ? "casual" : "local",
          elo: 1200,
        },
    ),
    [resigned, setResigned] = useState(saved.resigned ?? false),
    [level, setLevel] = useState(match.elo),
    [engineError, setEngineError] = useState(false),
    [attempt, retry] = useState(0),
    [modal, show] = useState(null);
  const cpu = match.mode !== "local",
    ranked = match.mode === "ranked",
    rating = scoreOf(games);
  const openingPending = useRef(!saved.moves?.length && !saved.started),
    board = useRef(),
    previousFlip = useRef(flip),
    log = useRef(),
    dialog = useRef();
  useLayoutEffect(() => {
    if (previousFlip.current === flip) return;
    previousFlip.current = flip;
    const node = board.current;
    if (
      !node.animate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    // React has already reversed the grid. Start at its old angle and
    // append the turn to the existing perspective so the camera stays fixed.
    const timing = { duration: 680, easing: "cubic-bezier(.45,0,.25,1)" };
    const frames = Array.from({ length: 25 }, (_, index) => {
      const progress = index / 24;
      const angle = 180 * (progress - 1);
      const scale = 1 - 0.31 * Math.sin(progress * Math.PI) ** 0.65;
      return { transform: `rotate(${angle}deg) scale(${scale})` };
    });
    const spin = node.animate(frames, { ...timing, composite: "add" });
    const animations = [spin];
    for (const piece of node.querySelectorAll("piece")) {
      animations.push(
        piece.animate([{ rotate: "180deg" }, { rotate: "0deg" }], timing),
      );
    }
    node.inert = true;
    const finish = () => {
      node.inert = false;
    };
    spin.onfinish = finish;
    return () => {
      spin.onfinish = null;
      animations.forEach((animation) => animation.cancel());
      finish();
    };
  }, [flip]);
  const history = game.history({ verbose: true }),
    last = history.at(-1),
    turn = game.turn(),
    expired = clock && clock[turn] === 0,
    over = resigned || expired || game.isGameOver(),
    thinking = cpu && turn === "b" && !over;
  const completed = games.at(-1)?.id === match.id;
  const resultReason = !over
    ? null
    : resigned
      ? "Resignation"
      : expired
        ? "Time"
        : game.isCheckmate()
          ? "Checkmate"
          : game.isStalemate()
            ? "Stalemate"
            : game.isThreefoldRepetition()
              ? "Repetition"
              : game.isInsufficientMaterial()
                ? "Insufficient material"
                : "50-move rule";
  const score = resigned
    ? 0
    : expired || game.isCheckmate()
      ? turn === "b"
        ? 1
        : 0
      : 0.5;
  useLayoutEffect(() => {
    if (!over || completed) return;
    const entry = record(games, match, score, resultReason, game.history());
    setGames([...games, entry]);
    show("result");
  }, [over, completed, match, games, score, resultReason, game]);
  const moves = selected ? game.moves({ square: selected, verbose: true }) : [];
  useLayoutEffect(() => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          moves: game.history(),
          games,
          match,
          resigned,
          cpu,
          flip,
          clock,
          started: !openingPending.current,
        }),
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [fen, cpu, flip, clock, games, match, resigned]);
  useEffect(() => {
    if (!clock || over) return;
    const id = setTimeout(
      () => {
        sound("finish");
        setClock({ ...clock, [turn]: 0, since: null });
        if (modal?.promotion) show(null);
      },
      remaining(clock, turn),
    );
    return () => clearTimeout(id);
  }, [clock, turn, over, modal]);
  const status = resigned
    ? "White resigned"
    : expired
      ? name(turn === "w" ? "b" : "w") + " wins on time"
      : game.isCheckmate()
        ? name(last.color) + " wins by checkmate"
        : game.isStalemate()
          ? "Stalemate"
          : over
            ? "Draw"
            : name(turn) + " to move" + (game.inCheck() ? " · Check" : "");
  function sync() {
    if (!cpu) rotate(game.turn() === "b");
    select(null);
    refresh(game.fen());
    show((current) => (current?.promotion ? null : current));
  }
  function begin(mode) {
    setClock(startClock(minutes));
    game.reset();
    openingPending.current = false;
    sound("start");
    setResigned(false);
    setEngineError(false);
    setMatch({ id: Date.now(), mode, elo: level });
    rotate(false);
    select(null);
    refresh(game.fen());
    show(null);
  }
  function play(move) {
    const left = clock && remaining(clock, turn);
    if (left === 0) return;
    const played = game.move(move);
    if (played.captured) celebrate(board.current.parentElement, played.color);
    sound(played.captured ? roles[played.piece] : "move");
    if (openingPending.current) {
      openingPending.current = false;
      sound("start");
    }
    if (game.isGameOver()) sound("finish");
    if (clock)
      setClock({
        ...clock,
        [turn]: left,
        since: game.isGameOver() ? null : Date.now(),
      });
    sync();
  }
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
    if (thinking) {
      let active = true;
      const fail = () => {
        if (active) setEngineError(true);
      };
      const stop = requestMove(
        history,
        match.elo,
        (uci) => {
          if (!active || game.fen() !== fen) return;
          const reply = pickReply(game, match.elo, uci);
          if (reply) play(reply);
          else fail();
        },
        fail,
      );
      return () => {
        active = false;
        stop();
      };
    }
  }, [fen, cpu, thinking, clock, match, attempt]);
  useEffect(() => {
    if (modal && !dialog.current.open) dialog.current.showModal();
    else if (!modal) dialog.current.close();
  }, [modal]);
  function click(s) {
    if (over || thinking) return;
    const m = moves.find((m) => m.to === s);
    if (m) return m.promotion ? show(m) : play(m);
    select(game.get(s)?.color === turn && selected !== s ? s : null);
  }
  const losses = { w: 0, b: 0 };
  for (const move of history) {
    if (move.captured) {
      losses[move.color === "w" ? "b" : "w"] += value[move.captured];
    }
  }
  const materialBalance = game
    .board()
    .flat()
    .reduce((sum, piece) => {
      if (!piece) return sum;
      return sum + (piece.color === "w" ? 1 : -1) * value[piece.type];
    }, 0);
  function player(c) {
    const lead = c === "w" ? materialBalance : -materialBalance;
    return (
      <div className="player">
        <span className={"avatar " + c}>
          {c === "w" ? <TreeDeciduous size={22} /> : <Castle size={21} />}
        </span>
        {cpu ? (c === "b" ? "Computer" : "You") : name(c)}
        <div className="captures">
          {history
            .filter((m) => m.color === c && m.captured)
            .map((m, i) => (
              <piece
                key={i}
                className={
                  roles[m.captured] +
                  " " +
                  name(c === "w" ? "b" : "w").toLowerCase()
                }
              />
            ))}
        </div>
        {lead > 0 && (
          <span
            className="material-lead"
            title={name(c) + " material advantage"}
          >
            +{lead}
          </span>
        )}
        {clock ? (
          <Clock clock={clock} c={c} active={turn === c && !over} />
        ) : (
          <button
            className="time"
            aria-label={"Set timer for both players, " + name(c)}
            disabled={over || ranked}
            onClick={() => show("timer")}
          >
            <Unlimited />
          </button>
        )}
      </div>
    );
  }
  return (
    <>
      <header>
        <div>
          <strong>
            <svg
              viewBox="0 0 64 60"
              width="54"
              height="52"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M10 38a23 23 0 1 1 44 0M2 46l16-20 5 6 9-15 11 17 5-7 14 19-30 10zM13 44l19-27-7 22 7-6 8 9M32 2v11M27 8h10M9 46l23 5 23-5" />
              <path
                fill="currentColor"
                d="M32 3l2 5-2 5-2-5zM17 17l1 3 3 1-3 1-1 3-1-3-3-1 3-1zm30 0 1 3 3 1-3 1-1 3-1-3-3-1 3-1z"
                stroke="none"
              />
            </svg>
            Vale Chess
          </strong>
          <label className="theme-picker">
            Theme
            <select
              aria-label="Theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              {Object.entries(themes).map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <span className="views" role="group" aria-label="Board view">
            {["2D", "3D"].map((view) => (
              <button
                key={view}
                aria-pressed={threeD === (view === "3D")}
                onClick={() => setThreeD(view === "3D")}
              >
                {view}
              </button>
            ))}
          </span>
          <button
            className="sound-toggle"
            aria-label={silent ? "Enable sound" : "Mute sound"}
            title={silent ? "Enable sound" : "Mute sound"}
            onClick={() => {
              setMuted(!silent);
              setSilent(!silent);
            }}
          >
            {silent ? <VolumeX /> : <Volume2 />}
          </button>
          <button
            className="mixer"
            aria-label="Sound settings"
            title="Sound settings"
            onClick={() => show("audio")}
          >
            <SlidersHorizontal />
          </button>
          <button
            aria-label="How to play"
            className="help"
            onClick={() => show("help")}
          >
            <CircleHelp />
            How to play
          </button>
        </div>
      </header>
      {failed && (
        <div role="alert">
          Browser storage unavailable. This game may be lost on reload.
        </div>
      )}
      <main>
        <section>
          {player(flip ? "w" : "b")}
          <div
            className={
              threeD && theme !== "classic" ? "battlefield" : undefined
            }
          >
            {threeD && theme !== "classic" && (
              <Armies
                battle={battle}
                whiteLosses={losses.w}
                blackLosses={losses.b}
              />
            )}
            <div ref={board} className={threeD ? "board depth" : "board"}>
              {["top", "bottom", "left", "right"].map((edge) => {
                const horizontal = edge === "top" || edge === "bottom";
                const labels = horizontal
                  ? flip
                    ? "hgfedcba"
                    : "abcdefgh"
                  : flip
                    ? "12345678"
                    : "87654321";
                return (
                  <div
                    key={edge}
                    className={"coordinates " + edge}
                    aria-hidden="true"
                  >
                    {[...labels].map((label) => (
                      <span key={label}>{label}</span>
                    ))}
                  </div>
                );
              })}
              {Array.from({ length: 64 }, (_, i) => {
                const j = flip ? 63 - i : i,
                  s = "abcdefgh"[j % 8] + (8 - Math.floor(j / 8)),
                  p = game.get(s),
                  legal = moves.some((m) => m.to === s);
                return (
                  <button
                    key={s}
                    style={
                      threeD
                        ? {
                            "--file-offset": ((i % 8) - 3.5) / 8,
                            "--rank-offset": (Math.floor(i / 8) - 3.5) / 8,
                          }
                        : undefined
                    }
                    title={
                      theme === "pixel" && p
                        ? name(p.color) + " " + roles[p.type]
                        : undefined
                    }
                    aria-label={
                      s + (p ? " " + name(p.color) + " " + roles[p.type] : "")
                    }
                    className={[
                      (i + Math.floor(i / 8)) % 2 ? "dark" : "light",
                      selected === s
                        ? "selected"
                        : [last?.from, last?.to].includes(s)
                          ? "last"
                          : "",
                      legal ? (p ? "take" : "dot") : "",
                      p?.type === "k" && p.color === turn && game.inCheck()
                        ? "check"
                        : "",
                    ].join(" ")}
                    onClick={() => click(s)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (s !== selected) click(s);
                    }}
                  >
                    {p && (
                      <piece
                        style={
                          threeD
                            ? {
                                backgroundImage:
                                  (theme === "pixel"
                                    ? "url(/pixel/3d-"
                                    : "url(/pieces/") +
                                  name(p.color).toLowerCase() +
                                  "-" +
                                  roles[p.type] +
                                  (theme === "pixel" ? ".png?v=2)" : ".png)"),
                              }
                            : undefined
                        }
                        draggable={!thinking && p.color === turn && !over}
                        onDragStart={(e) => {
                          select(s);
                          e.dataTransfer.setData("text/plain", s);
                        }}
                        className={
                          name(p.color).toLowerCase() + " " + roles[p.type]
                        }
                      />
                    )}
                  </button>
                );
              })}
              {theme !== "classic" && flies && (
                <Fireflies pixel={theme === "pixel"} />
              )}
            </div>
          </div>
          {player(flip ? "b" : "w")}
        </section>
        <aside>
          <button
            className="profile-link"
            onClick={() => show("profile")}
            aria-label="Player profile"
          >
            <Trophy size={17} />
            <span>{titleFor(rating).name}</span>
            <b>{rating} Elo</b>
          </button>
          <div className="mode">
            {cpu ? <Bot /> : <Users />}
            {cpu
              ? modes[match.mode] + " · Stockfish " + match.elo
              : "Local multiplayer"}
          </div>
          <h1>
            <span className={"disc " + turn} />
            {theme === "pixel" && selected && !over && !game.inCheck()
              ? name(turn) +
                " " +
                roles[game.get(selected).type] +
                " · " +
                selected
              : status}
          </h1>
          {thinking && engineError && (
            <button
              className="option"
              onClick={() => {
                setEngineError(false);
                retry((n) => n + 1);
              }}
            >
              Engine unavailable · Retry
            </button>
          )}
          <div className="filigree" aria-hidden="true">
            ◇ ✦ ◇
          </div>
          <div className="label">
            <ScrollText />
            Move history
            {theme !== "classic" && (
              <label className="flies-switch">
                <input
                  type="checkbox"
                  checked={flies}
                  onChange={(e) => {
                    const enabled = e.target.checked;
                    setFlies(enabled);
                    try {
                      localStorage.setItem("vale.fireflies", String(enabled));
                    } catch {}
                  }}
                />
                Fireflies
              </label>
            )}
          </div>
          <div className="log" ref={log}>
            {!last ? (
              <div className="empty">
                <ChessKnight size={46} strokeWidth={1.4} />
                No moves yet
              </div>
            ) : (
              history.map((m, i) =>
                i % 2 ? null : (
                  <div className="row" key={i}>
                    <span>{i / 2 + 1}.</span>
                    <b>{m.san}</b>
                    <b>{history[i + 1]?.san}</b>
                  </div>
                ),
              )
            )}
          </div>
          {threeD && theme !== "classic" && (
            <label className="battle-switch">
              <Swords size={18} /> Battle mode
              <input
                type="checkbox"
                role="switch"
                checked={battle}
                onChange={(event) => {
                  const enabled = event.target.checked;
                  setBattle(enabled);
                  try {
                    localStorage.setItem("vale.battle", String(enabled));
                  } catch {}
                }}
              />
            </label>
          )}
          <DaylightControl visible={threeD} />
          <footer>
            {ranked && !over ? (
              <button onClick={() => show("resign")}>
                <Flag />
                Resign
              </button>
            ) : (
              <button
                disabled={!last || expired || (cpu && over)}
                onClick={() => {
                  if (clock) {
                    const left = remaining(clock, turn);
                    if (!left) return;
                    setClock({ ...clock, [turn]: left, since: Date.now() });
                  }
                  if (completed) setGames(games.slice(0, -1));
                  game.undo();
                  if (cpu && game.turn() === "b") game.undo();
                  sync();
                }}
              >
                <Undo2 />
                Undo
              </button>
            )}
            <button onClick={() => rotate(!flip)}>
              <ArrowUpDown />
              Flip board
            </button>
            <button
              className="primary"
              onClick={() => show(ranked && !over ? "resign" : "new")}
            >
              <Swords />
              New game
            </button>
          </footer>
        </aside>
      </main>
      <dialog ref={dialog} onCancel={() => show(null)}>
        <button className="close" aria-label="Close" onClick={() => show(null)}>
          <X />
        </button>
        {modal === "profile" ? (
          <Profile games={games} />
        ) : modal === "result" && completed ? (
          <Result entry={games.at(-1)} show={show} />
        ) : modal === "resign" ? (
          <>
            <h2>Resign ranked game?</h2>
            <p>
              Leaving this game counts as a loss ({change(rating, match.elo, 0)}{" "}
              Elo).
            </p>
            <button className="option" onClick={() => show(null)}>
              Keep playing
            </button>
            <button
              className="option"
              onClick={() => {
                setResigned(true);
                sound("finish");
                if (clock)
                  setClock({
                    ...clock,
                    [turn]: remaining(clock, turn),
                    since: null,
                  });
              }}
            >
              Resign
            </button>
          </>
        ) : modal === "computer" ? (
          <>
            <h2>Vs computer</h2>
            <label>
              Opponent
              <select
                aria-label="Opponent"
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
              >
                {levels.map((l) => (
                  <option value={l.elo} key={l.elo}>
                    {l.elo} · {l.name}
                  </option>
                ))}
              </select>
            </label>
            <p>
              Stockfish 19 Lite · Estimated Vale Elo. Below 1320, opponents
              occasionally choose weaker moves.
            </p>
            <button className="option" onClick={() => begin("casual")}>
              Casual · No rating change
              <ChevronRight />
            </button>
            <button className="option primary" onClick={() => begin("ranked")}>
              Ranked · {rating} Elo
              <ChevronRight />
            </button>
            <p>Ranked games disable undo. Resigning counts as a loss.</p>
            <button className="option" onClick={() => show("new")}>
              Back
            </button>
          </>
        ) : modal === "king" ? (
          <KingSounds back={() => show("audio")} />
        ) : modal === "audio" ? (
          <>
            <h2>Sound settings</h2>
            <button className="option" onClick={() => show("king")}>
              King capture sound <ChevronRight />
            </button>
            <VolumeSlider channel="game" label="Game sounds" />
            <VolumeSlider channel="cheer" label="Cheering" />
            <VolumeSlider channel="forest" label="Forest" />
            <VolumeSlider channel="birds" label="Birdsong" />
            <VolumeSlider channel="wolf" label="Wolf howl" />
            {silent && <p>All sounds are muted.</p>}
            {theme === "classic" && (
              <p>
                Forest, birdsong and wolf howls play in Vale and 8-bit Vale.
              </p>
            )}
            <button
              className="option"
              onClick={() => {
                setMuted(!silent);
                setSilent(!silent);
              }}
            >
              {silent ? <Volume2 /> : <VolumeX />}
              {silent ? "Enable sound" : "Mute all"}
            </button>
          </>
        ) : modal === "help" ? (
          <>
            <h2>How to play</h2>
            <p>
              Click a piece to see its legal moves, then click a destination.
              You can also drag and drop.
            </p>
            <p>
              White starts. Trap the opposing king in check with no legal escape
              to win. To castle, move your king two squares toward the rook.
            </p>
            <p>
              Choose New game to play against the computer or share the board
              with a friend.
            </p>
            <p className="credits">
              Stockfish 19 Lite ·{" "}
              <a href="/stockfish-license.txt" target="_blank" rel="noreferrer">
                GPLv3
              </a>{" "}
              ·{" "}
              <a
                href="https://github.com/nmrugg/stockfish.js"
                target="_blank"
                rel="noreferrer"
              >
                Source
              </a>
            </p>
          </>
        ) : modal === "new" || modal === "timer" ? (
          <>
            <h2>{modal === "timer" ? "Start timer" : "New game"}</h2>
            <label>
              Time per player
              <select
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
              >
                {[0, 1, 3, 5, 10, 15, 30].map((n) => (
                  <option key={n} value={n}>
                    {n ? n + " minutes" : "Unlimited"}
                  </option>
                ))}
              </select>
            </label>
            {minutes > 0 && <p>Clocks keep running while the tab is closed.</p>}
            {modal === "timer" ? (
              <button
                className="option"
                disabled={!minutes}
                onClick={() => {
                  setClock(startClock(minutes));
                  show(null);
                }}
              >
                Start from this position
              </button>
            ) : (
              <>
                {last && <p>Starting a new game replaces this one.</p>}
                {[false, true].map((c) => (
                  <button
                    className="option"
                    key={String(c)}
                    onClick={() => (c ? show("computer") : begin("local"))}
                  >
                    {c ? <Bot /> : <Users />}
                    {c ? "Vs computer" : "Local multiplayer"}
                    <ChevronRight />
                  </button>
                ))}
              </>
            )}
          </>
        ) : (
          modal && (
            <>
              <h2>Promote pawn</h2>
              {["q", "r", "b", "n"].map((t) => (
                <button
                  key={t}
                  aria-label={roles[t]}
                  onClick={() => play({ ...modal, promotion: t })}
                >
                  <piece
                    className={name(turn).toLowerCase() + " " + roles[t]}
                  />
                </button>
              ))}
            </>
          )
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
