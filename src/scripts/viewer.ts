const box = document.querySelector<HTMLDialogElement>('.viewer')!;
const sheet = box.querySelector<HTMLElement>('.viewer-sheet')!;
const img = sheet.querySelector('img')!;
const zoomBtn = box.querySelector<HTMLButtonElement>('[data-do=zoom]')!;
const pieces = [...document.querySelectorAll<HTMLAnchorElement>('a.piece')];
let at = 0, zoomed = false;

/** Zoomed size: the photo's own pixels, or 1.8x the fitted size if that is larger. */
function zoom(on: boolean, px = 0.5, py = 0.5) {
  zoomed = on;
  box.classList.toggle('close-up', on);
  zoomBtn.textContent = on ? 'Step back' : 'Look closer';
  img.style.width = '';
  if (!on) return;
  img.style.width = 'auto';
  box.classList.remove('close-up');
  const fitted = Math.min(sheet.clientWidth / +pieces[at].dataset.w!, sheet.clientHeight / +pieces[at].dataset.h!) * +pieces[at].dataset.w!;
  box.classList.add('close-up');
  img.style.width = `${Math.max(+pieces[at].dataset.w!, fitted * 1.8)}px`;
  sheet.scrollLeft = px * img.clientWidth - sheet.clientWidth / 2;
  sheet.scrollTop = py * img.clientHeight - sheet.clientHeight / 2;
}
function show(n: number) {
  at = (n + pieces.length) % pieces.length;
  zoom(false);
  img.width = +pieces[at].dataset.w!;
  img.height = +pieces[at].dataset.h!;
  img.alt = pieces[at].dataset.alt ?? pieces[at].querySelector('img')?.alt ?? '';
  img.src = pieces[at].href;
}
function open(n: number) {
  show(n);
  box.showModal();
}
pieces.forEach((p, n) => p.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  open(n);
}));
const act: Record<string, () => void> = {
  prev: () => show(at - 1),
  next: () => show(at + 1),
  zoom: () => zoom(!zoomed),
  close: () => box.close(),
};
box.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-do]');
  if (b) act[b.dataset.do!]();
  else if (e.target === sheet && !zoomed) box.close();
});
box.addEventListener('keydown', (e) => {
  if (zoomed) return; // arrow keys pan the picture when zoomed in
  if (e.key === 'ArrowRight') act.next();
  if (e.key === 'ArrowLeft') act.prev();
});
box.addEventListener('close', () => zoom(false));

// Click to look closer at that spot; drag to move around.
let from: { x: number; y: number; l: number; t: number } | null = null, moved = false;
img.addEventListener('pointerdown', (e) => {
  moved = false;
  if (zoomed && e.pointerType === 'mouse') {
    from = { x: e.clientX, y: e.clientY, l: sheet.scrollLeft, t: sheet.scrollTop };
    img.setPointerCapture(e.pointerId);
  }
});
img.addEventListener('pointermove', (e) => {
  if (!from) return;
  if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 4) moved = true;
  sheet.scrollTo(from.l - (e.clientX - from.x), from.t - (e.clientY - from.y));
});
img.addEventListener('pointerup', () => (from = null));
img.addEventListener('pointercancel', () => (from = null));
img.addEventListener('dragstart', (e) => e.preventDefault());
img.addEventListener('click', (e) => {
  if (moved) return;
  const r = img.getBoundingClientRect();
  zoom(!zoomed, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
});
export {};
