import type { Work } from '../data/works';

const box = document.querySelector<HTMLDialogElement>('.viewer')!;
const sheet = box.querySelector<HTMLElement>('.viewer-sheet')!;
const work = sheet.querySelector<HTMLElement>('.viewer-work')!;
const img = work.querySelector('img')!;
const zoomBtn = box.querySelector<HTMLButtonElement>('[data-do=zoom]')!;
const pieces = [...document.querySelectorAll<HTMLAnchorElement>('a.piece')];
let at = 0, W = 1, H = 1;
let fit = 1, k = 1, x = 0, y = 0; // scale, and the picture's top-left corner in the sheet

const zoomed = () => k > fit * 1.02;
// A work with close-up photographs laid over it can be looked at from nearer.
const most = () => Math.max(fit * 3, work.children.length > 1 ? 2 : 1.5);

function place(glide = false) {
  const sw = sheet.clientWidth, sh = sheet.clientHeight, w = W * k, h = H * k;
  x = w <= sw ? (sw - w) / 2 : Math.min(0, Math.max(sw - w, x));
  y = h <= sh ? (sh - h) / 2 : Math.min(0, Math.max(sh - h, y));
  work.style.transition = glide ? '' : 'none';
  work.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
  box.classList.toggle('close-up', zoomed());
  zoomBtn.textContent = zoomed() ? 'Step back' : 'Look closer';
}
/** Zoom to scale `to`, keeping the point (px, py) of the sheet still. */
function zoom(to: number, px = sheet.clientWidth / 2, py = sheet.clientHeight / 2, glide = true) {
  to = Math.min(most(), Math.max(fit, to));
  x = px - ((px - x) * to) / k;
  y = py - ((py - y) * to) / k;
  k = to;
  place(glide);
}
function reset() {
  const m = Math.min(sheet.clientWidth, sheet.clientHeight) * 0.04;
  fit = Math.min((sheet.clientWidth - m * 2) / W, (sheet.clientHeight - m) / H);
  k = fit;
  place();
}
function show(n: number) {
  at = (n + pieces.length) % pieces.length;
  const p = pieces[at];
  W = +p.dataset.w!; H = +p.dataset.h!;
  img.removeAttribute('src');
  img.width = W; img.height = H;
  img.alt = p.querySelector('img')?.alt ?? '';
  img.src = p.href;
  const closer: NonNullable<Work['closer']> = JSON.parse(p.dataset.closer ?? '[]');
  work.replaceChildren(img, ...closer.map((c) => {
    const near = new Image();
    near.alt = '';
    near.src = c.src;
    Object.assign(near.style, { left: `${c.x}px`, top: `${c.y}px`, width: `${c.w}px`, height: `${c.h}px` });
    return near;
  }));
  reset();
}
const toggle = (px?: number, py?: number) => zoom(zoomed() ? fit : Math.max(fit * 2.2, Math.min(1, most())), px, py);

pieces.forEach((p, n) => p.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  box.showModal();
  show(n);
}));
const act: Record<string, () => void> = {
  prev: () => show(at - 1),
  next: () => show(at + 1),
  zoom: () => toggle(),
  close: () => box.close(),
};
box.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-do]');
  if (b) act[b.dataset.do!]();
});
box.addEventListener('keydown', (e) => {
  const pan: Record<string, [number, number]> = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] };
  if (e.key === '+' || e.key === '=') zoom(k * 1.4);
  else if (e.key === '-') zoom(k / 1.4);
  else if (zoomed() && pan[e.key]) { x += pan[e.key][0]; y += pan[e.key][1]; place(true); }
  else if (e.key === 'ArrowRight') act.next();
  else if (e.key === 'ArrowLeft') act.prev();
  else return;
  e.preventDefault();
});
new ResizeObserver(() => box.open && reset()).observe(sheet);

const spot = (e: { clientX: number; clientY: number }): [number, number] => {
  const r = sheet.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
};
sheet.addEventListener('wheel', (e) => {
  e.preventDefault();
  zoom(k * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : e.ctrlKey ? 0.01 : 0.0022)), ...spot(e), false);
}, { passive: false });

// One finger or the mouse drags, two fingers pinch, a click or tap looks closer at that spot.
const down = new Map<number, [number, number]>();
let moved = false;
sheet.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  if (!down.size) moved = false;
  down.set(e.pointerId, spot(e));
  sheet.setPointerCapture(e.pointerId);
});
sheet.addEventListener('pointermove', (e) => {
  const was = down.get(e.pointerId);
  if (!was) return;
  const is = spot(e);
  if (down.size === 2) {
    const other = [...down].find(([id]) => id !== e.pointerId)![1];
    const gap = (a: [number, number]) => Math.hypot(a[0] - other[0], a[1] - other[1]);
    moved = true;
    zoom((k * gap(is)) / Math.max(1, gap(was)), (is[0] + other[0]) / 2, (is[1] + other[1]) / 2, false);
  } else {
    if (!moved && Math.hypot(is[0] - was[0], is[1] - was[1]) < 5) return;
    moved = true;
    x += is[0] - was[0]; y += is[1] - was[1];
    place();
  }
  down.set(e.pointerId, is);
});
const up = (e: PointerEvent) => {
  if (!down.delete(e.pointerId) || down.size || moved || e.type === 'pointercancel') return;
  const [px, py] = spot(e);
  const on = px >= x && py >= y && px <= x + W * k && py <= y + H * k;
  if (on) toggle(px, py);
  else box.close();
};
sheet.addEventListener('pointerup', up);
sheet.addEventListener('pointercancel', up);
work.addEventListener('dragstart', (e) => e.preventDefault());
