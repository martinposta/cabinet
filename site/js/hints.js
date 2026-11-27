// First-visit hint that the wall moves (Martin, 2026-11-27 – some visitors never found out): a quiet
// "Click and drag to move" low on the screen, there until the visitor first moves the wall (a 40 px drag or an
// arrow key). Only with a mouse – a tablet gets none, by decision. Shown once ever: the first move is remembered
// in localStorage. `?hint` shows it every time, for trying it out. Hidden while the viewer is open (cabinet.css),
// so a visit that starts on an exhibit gets it after closing it.

const KEY = "kabinet-moved";
const seen = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const remember = () => { try { localStorage.setItem(KEY, "1"); } catch { /* private window: shown again next time */ } };

export function wallHints() {
  const forced = new URLSearchParams(location.search).has("hint");
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (!forced && seen()) return;
  let sx = null, sy = null;
  const panel = document.createElement("div");
  panel.className = "drag-panel"; panel.setAttribute("role", "status");
  panel.innerHTML = '<img src="img/cursors/grab-64.png" alt="" width="32" height="32"><span>Click and drag to move</span>';
  document.body.appendChild(panel);
  setTimeout(() => panel.classList.add("on"), 500);

  const finish = () => {
    if (!forced) remember();
    panel.classList.remove("on");
    setTimeout(() => panel.remove(), 600);
    removeEventListener("pointerdown", down, true); removeEventListener("pointermove", move, true);
    removeEventListener("pointerup", up, true); removeEventListener("keydown", key, true);
  };
  const down = e => { sx = e.clientX; sy = e.clientY; };
  const move = e => { if (sx != null && e.buttons && !document.body.classList.contains("viewer-open") && Math.hypot(e.clientX - sx, e.clientY - sy) > 40) finish(); };
  const up = () => { sx = sy = null; };
  const key = e => { if (e.key.startsWith("Arrow") && !document.body.classList.contains("viewer-open")) finish(); };
  addEventListener("pointerdown", down, true); addEventListener("pointermove", move, true);
  addEventListener("pointerup", up, true); addEventListener("keydown", key, true);
}
