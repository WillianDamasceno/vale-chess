export const kingOptions = {
  "command-strike": "King’s command + Royal execution",
  original: "Scepter & bell (original)",
  execution: "Royal execution",
  thunder: "Thunder of the King",
  horn: "War horn",
  command: "King’s command",
  judgment: "Divine judgment",
  earth: "Earthshatter",
  dragon: "Dragon’s wrath",
  decree: "Royal decree",
  charge: "Army charge",
};
export const kingURL = (id) =>
  import.meta.env.BASE_URL +
  (id === "original" ? "king.wav" : "kings/" + id + ".wav");
let chosen = "command-strike";
try {
  const saved = localStorage.getItem("vale.kingSound.v2");
  if (Object.hasOwn(kingOptions, saved)) chosen = saved;
} catch {}
export function kingChoice() {
  return chosen;
}
export function chooseKing(id) {
  chosen = id;
  clips.king.src = kingURL(id);
  try {
    localStorage.setItem("vale.kingSound.v2", id);
  } catch {}
}
const clips = {};
const gains = {
  move: 0.85,
  pawn: 0.42,
  rook: 0.95,
  knight: 0.26,
  bishop: 0.21,
  queen: 0.36,
  king: 0.21,
  start: 0.27,
  finish: 0.54,
};
const paths = { king: kingURL(chosen), bishop: kingURL("judgment") };
for (const [name, volume] of Object.entries({ ...gains, cheer: 0.24 })) {
  const clip = new Audio(
    paths[name] ?? import.meta.env.BASE_URL + name + ".wav",
  );
  clip.preload = "auto";
  clip.volume = volume;
  clips[name] = clip;
}

export function isMuted() {
  try {
    return localStorage.getItem("vale.muted") === "true";
  } catch {
    return false;
  }
}

let muted = isMuted();

export function setMuted(value) {
  muted = value;
  if (muted) Object.values(clips).forEach((clip) => clip.pause());
  try {
    localStorage.setItem("vale.muted", String(value));
  } catch {
    // Keep the preference for this session when storage is unavailable.
  }
}

export function sound(name) {
  if (muted) return;
  if (name === "start") clips.finish.pause();
  if (name === "finish") clips.start.pause();
  const clip = clips[name];
  clip.currentTime = 0;
  clip.play().catch(() => {
    // Browsers may block playback until the first user interaction.
  });
}

const loops = ["forest", "birds"];
const ambience = {};
for (const name of [...loops, "wolf"]) {
  const clip = new Audio(import.meta.env.BASE_URL + name + ".wav");
  clip.preload = "none";
  clip.loop = loops.includes(name);
  ambience[name] = clip;
}

const levels = { game: 100, forest: 35, birds: 30, wolf: 20 };
function applyVolume(channel) {
  const gain = levels[channel] / 100;
  if (channel === "game") {
    for (const [name, base] of Object.entries(gains)) {
      clips[name].volume = base * gain;
    }
  } else {
    (clips[channel] ?? ambience[channel]).volume = gain;
  }
}
function loadVolume(channel) {
  try {
    const stored = localStorage.getItem("vale.volume." + channel);
    const level = Number(stored);
    if (
      stored !== null &&
      Number.isInteger(level) &&
      level >= 0 &&
      level <= 100
    )
      levels[channel] = level;
  } catch {}
  applyVolume(channel);
}

for (const channel of Object.keys(levels)) loadVolume(channel);
// Preserve the previous effective gain until the user sets a separate level.
levels.cheer = Math.round(clips.cheer.volume * levels.game);
loadVolume("cheer");
setVolume("cheer", levels.cheer);

export function getVolume(channel) {
  return levels[channel];
}

export function setVolume(channel, level) {
  levels[channel] = level;
  applyVolume(channel);
  try {
    localStorage.setItem("vale.volume." + channel, String(level));
  } catch {
    // Keep the setting in memory when storage is unavailable.
  }
}

function startLoop(clip) {
  const gestures = ["click", "keydown", "touchend"];
  function stopListening() {
    for (const event of gestures)
      window.removeEventListener(event, start, true);
  }
  function start() {
    if (!clip.paused) return;
    clip
      .play()
      .then(stopListening)
      .catch(() => {
        // Autoplay may require a user gesture.
      });
  }
  for (const event of gestures) window.addEventListener(event, start, true);
  start();
  return () => {
    stopListening();
    clip.pause();
  };
}

export function playAmbience() {
  const stops = loops.map((name) => startLoop(ambience[name]));
  const wolf = ambience.wolf;
  let timer;
  function scheduleHowl() {
    const minutes = 3 + Math.random() * 5;
    timer = setTimeout(() => {
      if (!muted && levels.wolf > 0) {
        wolf.currentTime = 0;
        wolf.play().catch(() => {
          // Skip this call if browser playback is blocked.
        });
      }
      scheduleHowl();
    }, minutes * 60_000);
  }
  scheduleHowl();
  return () => {
    clearTimeout(timer);
    wolf.pause();
    stops.forEach((stop) => stop());
  };
}
