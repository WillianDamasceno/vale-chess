import React, { useState } from "react";
import { Trophy, Lock, Check, ChevronRight } from "lucide-react";
import { initial, levels, titleFor, scoreOf, peakOf } from "./ranking.js";
const signed = (n) => (n > 0 ? "+" + n : String(n));
const outcome = (g) =>
  g.score === 0.5
    ? "Draw"
    : g.mode === "local"
      ? g.score
        ? "White wins"
        : "Black wins"
      : g.score
        ? "Win"
        : "Loss";
export const modes = {
  local: "Local multiplayer",
  casual: "Casual",
  ranked: "Ranked",
};
function Chart({ games }) {
  const ratings = [
    games.find((g) => g.mode === "ranked")?.before ?? initial,
    ...games.filter((g) => g.mode === "ranked").map((g) => g.after),
  ];
  const low = Math.min(...ratings) - 10,
    high = Math.max(...ratings) + 10;
  const x = (i) => 12 + (356 * i) / Math.max(1, ratings.length - 1),
    y = (v) => 10 + ((high - v) * 93) / (high - low);
  return (
    <div className="trend">
      <div>
        <strong>Elo history</strong>
        <span>{ratings.length - 1} ranked</span>
      </div>
      {ratings.length === 1 ? (
        <p>Finish a ranked game to start your chart.</p>
      ) : (
        <>
          <svg
            viewBox="0 0 380 116"
            role="img"
            aria-label={`Elo from ${ratings[0]} to ${ratings.at(-1)}, peak ${peakOf(games)}`}
          >
            {[15, 56, 97].map((h) => (
              <path
                key={h}
                d={`M12 ${h}H368`}
                stroke="currentColor"
                opacity=".14"
              />
            ))}
            <polyline
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3"
              strokeLinejoin="round"
              points={ratings.map((v, i) => x(i) + "," + y(v)).join(" ")}
            />
            {ratings.map((v, i) => (
              <circle
                key={i}
                cx={x(i)}
                cy={y(v)}
                r={i === ratings.length - 1 ? 5 : 3}
                fill="var(--accent)"
              >
                <title>
                  {i === 0 ? "Start" : "Game " + i} · {v}
                </title>
              </circle>
            ))}
          </svg>
          <div>
            <span>Start {ratings[0]}</span>
            <span>Peak {peakOf(games)}</span>
            <span>Now {scoreOf(games)}</span>
          </div>
        </>
      )}
    </div>
  );
}
export function Profile({ games }) {
  const [tab, setTab] = useState("Overview");
  const [filter, setFilter] = useState("all");
  const rating = scoreOf(games),
    peak = peakOf(games);
  const matches = games.filter((g) => g.mode !== "local");
  const visible = games.filter((g) => filter === "all" || g.mode === filter);
  return (
    <div className="profile">
      <h2>Player profile</h2>
      <div className="rank-head">
        <Trophy />
        {titleFor(rating).name} · {rating} Elo
      </div>
      <nav>
        {["Overview", "Matches", "Titles"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>
      {tab === "Overview" ? (
        <>
          <div className="counts">
            {["Wins", "Draws", "Losses"].map((label, i) => (
              <div key={label}>
                <b>{matches.filter((g) => g.score === 1 - i / 2).length}</b>
                {label}
              </div>
            ))}
          </div>
          <p>Results against the computer, ranked and casual.</p>
          <Chart games={games} />
          <p>
            Only ranked games change Vale Elo. New players start at {initial}{" "}
            with K = 32. Ratings are local to this browser and independent of
            FIDE.
          </p>
        </>
      ) : tab === "Titles" ? (
        <>
          <p>
            Titles stay unlocked once earned. Your displayed title follows your
            current rating.
          </p>
          {levels.map((l) => (
            <div className="rank-line" key={l.elo}>
              {l.elo <= peak ? (
                <Check aria-label="Unlocked" />
              ) : (
                <Lock aria-label="Locked" />
              )}
              {l.name}
              <b>{l.elo}</b>
            </div>
          ))}
        </>
      ) : (
        <>
          <select
            aria-label="Filter matches"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All matches</option>
            {Object.entries(modes).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          {!visible.length && <p>No completed games yet.</p>}
          {visible
            .slice()
            .reverse()
            .map((g) => (
              <details key={g.id}>
                <summary>
                  {outcome(g)} · {modes[g.mode]} {g.mode !== "local" && g.elo}{" "}
                  {g.mode === "ranked" && `(${signed(g.delta)})`}
                </summary>
                <p>
                  {new Date(g.date).toLocaleString()} · {g.reason}
                </p>
                {g.mode !== "local" && (
                  <p>
                    {titleFor(g.elo).name} · {g.before} → {g.after} Elo
                  </p>
                )}
                <p>
                  {g.moves
                    .map((m, i) => (i % 2 ? m : `${i / 2 + 1}. ${m}`))
                    .join(" ")}
                </p>
              </details>
            ))}
        </>
      )}
    </div>
  );
}
export function Result({ entry, show }) {
  return (
    <div className="result">
      <Trophy size={32} />
      <h2>
        {outcome(entry)} · {entry.reason}
      </h2>
      {entry.mode === "ranked" ? (
        <div className="rating-change">
          {entry.before} → {entry.after} Elo <b>{signed(entry.delta)}</b>
        </div>
      ) : (
        <p>{modes[entry.mode]} · Elo unchanged</p>
      )}
      {entry.unlock && <p>Title unlocked · {entry.unlock}</p>}
      <button className="option" onClick={() => show("profile")}>
        Player profile <ChevronRight />
      </button>
      <button className="option primary" onClick={() => show("new")}>
        New game
      </button>
    </div>
  );
}
