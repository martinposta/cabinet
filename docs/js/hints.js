// First-visit hints that the wall moves (Martin, 2026-11-27 – some visitors never found out). Three, for now
// switchable to compare them; only with a mouse (a tablet gets none, by decision):
//   cursor – an open hand instead of the candle (closed while dragging; body.drag-hint, cabinet.css) until the
//            wall is first moved
//   pan    – the view arrives from below, gliding up to where it opens (camera.arrive)
//   panel  – "Click and drag to move" at the bottom; gone after 4 s, on a click or on the first move
// They show once ever: the first move (a 40 px drag or an arrow key) is remembered in localStorage. `?hint=…`
// (e.g. ?hint=pan,panel or ?hint=none) picks them and shows them every time, for trying them out.

const KEY = "kabinet-moved";
const seen = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const remember = () => { try { localStorage.setItem(KEY, "1"); } catch { /* private window: shown again next time */ } };

export function wallHints({ camera, opensOnExhibit }) {
  const q = new URLSearchParams(location.search).get("hint");
  const forced = q !== null;
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (!forced && seen()) return;
  const want = new Set(forced ? q.split(",") : ["cursor", "pan", "panel"]);
  const B = document.body;
  let done = false, panel = null, sx = null, sy = null;

  const hidePanel = () => {
    if (!panel) return;
    const p = panel; panel = null;
    p.classList.remove("on");
    setTimeout(() => p.remove(), 600);
  };
  const finish = () => {
    if (done) return;
    done = true;
    B.classList.remove("drag-hint", "dragging-hint");
    hidePanel();
    if (!forced) remember();
    removeEventListener("pointerdown", down, true); removeEventListener("pointermove", move, true);
    removeEventListener("pointerup", up, true); removeEventListener("keydown", key, true);
  };
  const down = e => { sx = e.clientX; sy = e.clientY; hidePanel(); };
  const move = e => { if (sx != null && e.buttons && Math.hypot(e.clientX - sx, e.clientY - sy) > 40) finish(); };
  const up = () => { sx = sy = null; };
  const key = e => { hidePanel(); if (e.key.startsWith("Arrow")) finish(); };
  addEventListener("pointerdown", down, true); addEventListener("pointermove", move, true);
  addEventListener("pointerup", up, true); addEventListener("keydown", key, true);

  if (want.has("cursor")) B.classList.add("drag-hint");
  // an exhibit page opens on its exhibit: no glide behind it, no panel over it
  if (opensOnExhibit) return;
  if (want.has("pan")) camera.arrive();
  if (want.has("panel")) {
    panel = document.createElement("div");
    panel.className = "drag-panel"; panel.setAttribute("role", "status");
    panel.innerHTML = '<img src="img/cursors/grab-64.png" alt="" width="32" height="32"><span>Click and drag to move</span>';
    panel.addEventListener("click", hidePanel);
    B.appendChild(panel);
    setTimeout(() => panel?.classList.add("on"), 500);
    setTimeout(hidePanel, 4500);
  }
}
