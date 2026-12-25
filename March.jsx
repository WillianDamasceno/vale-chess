import React, { useLayoutEffect, useRef } from "react";

// The home rows and the two flanks meet outside the corners of the board.
function route(a, b) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const home = (p) => p.x > 65 && p.x < 575;
  let d = `M${a.x} ${a.y}`;
  if (home(a) !== home(b)) {
    const corner = home(a) ? { x: b.x, y: a.y } : { x: a.x, y: b.y };
    const radius = Math.min(
      46,
      Math.abs(a.x - b.x) / 2,
      Math.abs(a.y - b.y) / 2,
    );
    const near = (p) =>
      [
        corner.x + Math.sign(p.x - corner.x) * radius,
        corner.y + Math.sign(p.y - corner.y) * radius,
      ].join(" ");
    d += ` L${near(a)} Q${corner.x} ${corner.y} ${near(b)}`;
  }
  path.setAttribute("d", d + ` L${b.x} ${b.y}`);
  return path;
}

function syncDuel(node) {
  const id = node.dataset.pair;
  if (!id) return;
  const pair = [
    ...node.ownerSVGElement.querySelectorAll(`[data-pair="${id}"]`),
  ];
  const ready =
    pair.length === 2 && pair.every((el) => !el.hasAttribute("data-walking"));
  for (const el of pair) {
    const body = el.querySelector(".standing");
    if (ready) body.dataset.duel = el.parentNode.dataset.army;
    else delete body.dataset.duel;
  }
}

export function March({ x, y, active, pair, children, ...props }) {
  const ref = useRef(null);
  const current = useRef({ x, y });
  useLayoutEffect(() => {
    const node = ref.current;
    const start = current.current;
    const finish = () => {
      current.current = { x, y };
      node.setAttribute("transform", `translate(${x} ${y})`);
      node.removeAttribute("data-walking");
      node.style.removeProperty("--heading");
      syncDuel(node);
    };
    if (
      !active ||
      (start.x === x && start.y === y) ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      finish();
      return;
    }
    const path = route(start, { x, y });
    const length = path.getTotalLength();
    const duration = length / 0.092 + 260;
    const ramp = Math.min(0.35, 260 / duration);
    node.setAttribute("data-walking", "");
    syncDuel(node);
    const began = performance.now();
    let frame;
    function walk(time) {
      const t = Math.max(0, (time - began) / duration);
      if (t >= 1) return finish();
      // Accelerate and brake only at the ends, keeping a steady stride around bends.
      const ease = (u) => (u * u) / (2 * ramp);
      const progress =
        t < ramp
          ? ease(t)
          : t > 1 - ramp
            ? 1 - ramp - ease(1 - t)
            : t - ramp / 2;
      const point = path.getPointAtLength((length * progress) / (1 - ramp));
      const dx = point.x - current.current.x;
      if (Math.abs(dx) > 0.04)
        node.style.setProperty("--heading", String(Math.sign(dx)));
      current.current = point;
      node.setAttribute("transform", `translate(${point.x} ${point.y})`);
      frame = requestAnimationFrame(walk);
    }
    frame = requestAnimationFrame(walk);
    return () => cancelAnimationFrame(frame);
  }, [x, y, active]);
  useLayoutEffect(() => {
    if (pair !== undefined) syncDuel(ref.current);
    else ref.current.querySelector(".standing")?.removeAttribute("data-duel");
  }, [pair]);
  return (
    <g ref={ref} data-pair={pair} {...props}>
      {children}
    </g>
  );
}
