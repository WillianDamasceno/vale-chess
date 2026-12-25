import React, { memo } from "react";
import { sound } from "./sound.js";

// Fixed, depth-sorted positions keep both camps stable across moves and reloads.
// Each side has its own clearings around the sloped edges of the board.
const camps = {
  b: [
    [209, 33],
    [307, 35],
    [147, 39],
    [542, 40],
    [398, 40],
    [167, 41],
    [258, 41],
    [334, 42],
    [368, 42],
    [281, 42],
    [488, 46],
    [460, 47],
    [128, 47],
    [236, 47],
    [519, 58],
    [96, 63],
    [433, 67],
    [176, 67],
    [302, 67],
    [548, 69],
    [202, 70],
    [272, 70],
    [146, 72],
    [221, 72],
    [244, 74],
    [338, 75],
    [481, 82],
    [124, 83],
    [514, 86],
    [460, 86],
    [318, 88],
    [395, 89],
    [417, 89],
    [355, 90],
    [535, 93],
    [286, 96],
    [169, 97],
    [106, 98],
    [27, 147],
    [626, 168],
    [25, 196],
    [619, 198],
    [39, 230],
    [626, 230],
    [610, 249],
    [41, 262],
    [14, 277],
    [604, 284],
  ],
  w: [
    [14, 386],
    [606, 392],
    [626, 393],
    [612, 425],
    [17, 430],
    [30, 460],
    [619, 467],
    [17, 502],
    [625, 514],
    [20, 531],
    [448, 587],
    [204, 587],
    [415, 587],
    [118, 588],
    [227, 588],
    [471, 589],
    [287, 590],
    [524, 592],
    [178, 592],
    [498, 592],
    [265, 597],
    [245, 598],
    [354, 599],
    [100, 599],
    [544, 603],
    [382, 603],
    [305, 604],
    [159, 605],
    [326, 608],
    [134, 610],
    [215, 614],
    [487, 617],
    [508, 618],
    [424, 619],
    [402, 619],
    [461, 625],
    [348, 627],
    [278, 629],
    [193, 632],
    [372, 632],
    [251, 632],
    [305, 633],
    [534, 634],
    [156, 634],
    [231, 634],
    [108, 635],
    [443, 636],
    [329, 637],
  ],
};

const groves = [
  [24, 77, 1.02],
  [59, 60, 0.75],
  [45, 105, 0.8],
  [591, 66, 0.82],
  [619, 82, 1.02],
  [590, 105, 0.7],
  [19, 342, 0.67],
  [45, 336, 0.51],
  [619, 343, 0.68],
  [594, 336, 0.52],
  [20, 580, 0.66],
  [52, 622, 1.1],
  [12, 640, 0.74],
  [617, 579, 0.65],
  [591, 615, 0.95],
  [629, 640, 0.84],
];
const rocks = [
  [78, 105],
  [210, 108],
  [436, 108],
  [574, 109],
  [61, 148],
  [571, 265],
  [62, 286],
  [49, 422],
  [584, 432],
  [51, 502],
  [588, 513],
  [65, 548],
  [573, 548],
  [25, 596],
  [622, 598],
];
// Each arena is shared by one opponent from each camp. Keep the paths
// outside the board and leave the wooded corners and central flanks free.
const arenas = [
  ...[42, 84, 590, 632].flatMap((y, row) =>
    Array.from({ length: 8 }, (_, i) => [
      106 + i * 61 + (row % 2) * 5,
      y + ((i * 7 + row) % 5) - 2,
    ]),
  ),
  ...[31, 609].flatMap((x) =>
    [140, 183, 225, 270, 393, 435, 477, 520].map((y) => [x, y]),
  ),
];

export const Armies = memo(function Armies({
  whiteLosses,
  blackLosses,
  battle,
}) {
  const losses = { w: whiteLosses, b: blackLosses };
  return (
    <svg aria-hidden="true" className="armies" viewBox="0 0 640 640">
      <defs>
        <radialGradient id="firelight">
          <stop stopColor="#fff098" stopOpacity=".95" />
          <stop offset=".22" stopColor="#ffac30" stopOpacity=".76" />
          <stop offset=".58" stopColor="#ff7112" stopOpacity=".32" />
          <stop offset="1" stopColor="#ff7214" stopOpacity="0" />
        </radialGradient>
        <g id="guard" stroke="#161521" strokeWidth="1.4" strokeLinejoin="round">
          <path fill="#191a22" d="M-6 -9h12v9h-4v-6h-4v6h-4z" />
          <path fill="currentColor" d="M-5 -19h10l4 14h-17z" />
          <path
            fill="currentColor"
            stroke="#d7ac5e"
            d="M-10 -15l5-2 5 2v7l-5 4-5-4z"
          />
          <path fill="#ca902d" stroke="none" d="M-5 -15l2 4-2 4-2-4z" />
        </g>
        <g
          id="helmet"
          stroke="#161521"
          strokeWidth="1.4"
          strokeLinejoin="round"
        >
          <path fill="#b1ac99" d="M-6 -17v-5l2-4 4-2 5 3 1 8z" />
        </g>
        <g id="visor" stroke="#161521" strokeWidth="1.4" strokeLinejoin="round">
          <path fill="#242331" d="M-5 -21h10v3h-4v3h-2v-3h-4z" />
          <path stroke="#f7cf79" d="M0 -27v7" />
        </g>
        <g id="blade" stroke="#252136" strokeWidth="1">
          <path
            d="M0 0l4 1 4-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path d="M7 0v-20l2-4 2 4v20z" fill="#eef6ff" />
          <path stroke="#edbb61" strokeWidth="2.5" d="M4 -7h10M9 -7v6" />
        </g>
        <g id="fir">
          <ellipse cx="4" cy="-3" rx="22" ry="7" fill="#101506" opacity=".55" />
          <path
            fill="#59391e"
            stroke="#291c13"
            strokeWidth="2"
            d="M-4 0v-24h8V0z"
          />
        </g>
        <g id="fir-crown">
          {[0, 1, 2].map((i) => (
            <g
              key={i}
              transform={`translate(0 ${-10 - i * 17}) scale(${1 - i * 0.16})`}
            >
              <path
                fill="#102d24"
                stroke="#182419"
                strokeWidth="2"
                d="M0 -40L12 -18L8 -19L22 0L9 -3L10 1L0 -2L-14 1L-11 -3L-23 0L-9 -20L-13 -17Z"
              />
              <path
                fill="#346044"
                d="M0 -39L-12 -18L-8 -20L-20 -3L-9 -8L-12 -3L0 -10L8 -6L4 -14L11 -9Z"
              />
              <path
                fill="#84984b"
                d="M0 -39L-12 -18L-6 -23L-17 -7L-8 -12L-4 -21L-1 -17Z"
              />
            </g>
          ))}
        </g>
        <g id="stone">
          <ellipse cx="2" cy="0" rx="17" ry="5" fill="#18180faa" />
          <path
            stroke="#342f26"
            fill="#54544c"
            d="M-15 -3L-10 -14L2 -18L12 -12L16 -2L5 2L-9 1Z"
          />
          <path fill="#88877b" d="M-15 -3L-10 -14L2 -18L12 -12L3 -10L-2 -2Z" />
          <path fill="#cac1a7" d="M-12 -9L-10 -14L2 -18L9 -14L-2 -14Z" />
          <path fill="#6d7c40" d="M-13 -6L-6 -8L-3 -4L4 -3L-3 0L-14 -1Z" />
        </g>
      </defs>
      {groves.map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <use href="#fir" />
          <use
            href="#fir-crown"
            className="fir-crown"
            style={{
              animationDelay: `-${(640 - x) / 145 + y / 700}s`,
              animationDuration: `${6.4 + k * 0.8}s`,
            }}
          />
        </g>
      ))}
      {rocks.map(([x, y], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) scale(${0.63 + (i % 4) * 0.12})`}
        >
          <use href="#stone" />
          <use href="#stone" transform="translate(15 4) scale(.54)" />
          <use href="#stone" transform="translate(-11 5) scale(.36)" />
        </g>
      ))}
      {["b", "w"].map((side) => (
        <g
          key={side}
          data-army={side}
          color={side === "b" ? "#161726" : "#fff4cf"}
        >
          {camps[side].map(([x, y], i) => {
            const order = (i * 17) % camps[side].length;
            const size = 0.81 + ((x + y) % 13) / 100;
            const facing = x > 320 !== ((x + y) % 5 === 0) ? -1 : 1;
            const fallen = order < losses[side];
            const fighting =
              battle && order >= Math.max(whiteLosses, blackLosses);
            const direction = (side === "b") === (i % 2 === 0) ? 1 : -1;
            const [cx, cy] = arenas[i];
            const pose = battle
              ? `translate(${cx - direction * 16} ${cy + direction * 2}) scale(${direction * 0.76} .76)`
              : `translate(${x} ${y}) scale(${facing * size} ${size})`;
            return (
              <g key={i} transform={pose}>
                <g
                  style={{
                    "--pace": 3.2 + ((i * 7) % 15) * 0.14 + "s",
                    "--offset": -((i * 1.73) % 5) + "s",
                    "--delay": (order % 3) * 90 + "ms",
                    "--watch": 8 + (x % 47) / 10 + "s",
                    "--grip": 4 + (y % 31) / 10 + "s",
                    "--phase": -((x * 17 + y * 29) % 1300) / 100 + "s",
                  }}
                >
                  <path
                    className={fallen ? "bloodstain visible" : "bloodstain"}
                    fill="#8b141a"
                    stroke="#530d12"
                    strokeWidth="1"
                    d="M-11 -7 Q-12 -12 -4 -12 L2 -15 Q8 -17 13 -12 L18 -11 Q23 -7 17 -4 L13 -3 Q13 2 5 1 L-2 -1 Q-11 1 -11 -7Z M-15 -5h2v2h-2z M16 0h3v2h-3z"
                  />
                  <g
                    className={fallen ? "fallen" : "standing"}
                    data-duel={fighting ? side : undefined}
                  >
                    {fighting && side === "b" && (
                      <path
                        className="clash"
                        fill="#fff8aa"
                        d="M21 -28l1 6 6 -2 -5 5 4 4 -6 -2 -4 5 1 -6 -5 -3 6 -1Z"
                      />
                    )}
                    <g className={fallen ? undefined : "soldier"}>
                      <ellipse
                        cx="0"
                        cy="0"
                        rx="8"
                        ry="2.5"
                        fill="#130f09"
                        opacity=".45"
                      />
                      <use href="#guard" />
                      <g className="helmet">
                        <use href="#helmet" />
                        <use className="visor" href="#visor" />
                      </g>
                      <g transform="translate(4 -14)">
                        <g className="sword">
                          <use className="grip" href="#blade" />
                        </g>
                      </g>
                      {!fallen && order % 6 === 5 && (
                        <g
                          className="torch"
                          transform="translate(-9 -14)"
                          style={{ "--flicker": `-${(i * 0.137).toFixed(2)}s` }}
                        >
                          <ellipse
                            cx="1"
                            cy="11"
                            rx="30"
                            ry="14"
                            fill="url(#firelight)"
                            opacity=".66"
                          />
                          <path
                            stroke="#381c13"
                            strokeWidth="4"
                            d="M0 3L-4 -12"
                          />
                          <path
                            stroke="#d68a3b"
                            strokeWidth="1.6"
                            d="M0 2L-4 -12"
                          />
                          <path
                            fill="#61341e"
                            stroke="#ffbc52"
                            d="M-8 -14H0L-2 -9H-6Z"
                          />
                          <g transform="translate(-4 -14)">
                            <g className="flame">
                              <circle cy="-5" r="32" fill="url(#firelight)" />
                              <path
                                fill="#ff6b0b"
                                d="M0 2Q-7 0 -4 -8L-2 -5Q-3 -11 1 -15Q0 -9 4 -7L5 -10Q7 0 0 2"
                              />
                              <path
                                fill="#fff493"
                                d="M0 1Q-4 -1 0 -9Q5 -1 0 1"
                              />
                            </g>
                          </g>
                        </g>
                      )}
                      <path
                        className="gleam"
                        opacity="0"
                        fill="#fff994"
                        d="M2 -49l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"
                      />
                    </g>
                  </g>
                </g>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
});

export function celebrate(field, side) {
  const army = field.querySelector('[data-army="' + side + '"]');
  if (!army?.animate) return;
  sound("cheer");
  const reduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const pixel = document.body.dataset.theme === "pixel";
  army.querySelectorAll(".soldier").forEach((soldier, i) => {
    const timing = {
      duration: 1150,
      delay: (i * 37) % 175,
      easing: pixel ? "steps(10)" : "ease-in-out",
    };
    const gleam = soldier.querySelector(".gleam");
    gleam.animate(
      [
        { opacity: 0 },
        { opacity: 1 },
        { opacity: 0 },
        { opacity: 1 },
        { opacity: 0 },
      ],
      timing,
    );
    if (reduced) return;
    soldier.animate(
      [0, -10, 0, -7, 0, -4, 0].map((y) => ({
        transform: `translateY(${y}px)`,
      })),
      timing,
    );
    soldier.querySelector(".sword").animate(
      [35, -18, -8, -22, -10, -20, 35].map((angle) => ({
        transform: `rotate(${angle}deg)`,
      })),
      timing,
    );
  });
}
