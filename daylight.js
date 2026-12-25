// Each real second advances the world clock by one in-game minute.
const key = "vale.daybreak";
const minute = 1000;
const period = 24 * 60 * minute;
const dawn = 6 * 60;
let start = Date.now();
try {
  const saved = Number(localStorage.getItem(key));
  if (Number.isSafeInteger(saved) && saved > 0) start = saved;
  else localStorage.setItem(key, String(start));
} catch {
  // Keep the same clock throughout the session if storage is unavailable.
}

export function worldTime() {
  const elapsed = Date.now() - start + dawn * minute;
  return Math.floor((((elapsed % period) + period) % period) / minute);
}

// Blend four-hour twilights with a gentle noon-to-midnight brightness curve.
export function lightingAt(time) {
  const distance = Math.abs(time - 720);
  const t = Math.max(0, Math.min(1, (distance - 240) / 240));
  const twilight = t * t * (3 - 2 * t);
  const sun = (1 - Math.cos((distance * Math.PI) / 720)) / 2;
  return {
    darkness: 0.8 * twilight + 0.2 * sun,
    amber: Math.cos(Math.min(1, Math.abs(distance - 360) / 150) * Math.PI / 2) ** 2,
    fire: Math.max(0, Math.min(1, (twilight - 0.35) / 0.55)),
  };
}

function illuminate(time) {
  const { darkness, amber, fire } = lightingAt(time);
  const { style, dataset } = document.body;
  dataset.light = time >= dawn && time < dawn + 720 ? "day" : "night";
  style.setProperty("--darkness", darkness.toFixed(5));
  style.setProperty("--amber", amber.toFixed(5));
  style.setProperty("--fire", fire.toFixed(5));
}

export function setWorldTime(time) {
  illuminate(time);
  start = Date.now() - (time - dawn) * minute;
  try {
    localStorage.setItem(key, String(start));
  } catch {}
}

export function followDaylight(update) {
  let timer;
  function sync() {
    clearTimeout(timer);
    const time = worldTime();
    illuminate(time);
    update(time);
    timer = setTimeout(
      sync,
      minute - ((((Date.now() - start) % minute) + minute) % minute),
    );
  }
  sync();
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pageshow", sync);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("pageshow", sync);
    delete document.body.dataset.light;
  };
}
