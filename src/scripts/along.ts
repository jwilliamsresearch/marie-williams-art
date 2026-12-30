/**
 * On a wide screen with a mouse or trackpad, scrolling walks sideways along the line of works.
 * Base.astro decides whether to (class "along" on <html>) before the page first paints. Phones, tablets and
 * visitors who prefer reduced motion get the same works one above the other.
 */
const root = document.documentElement;
const walk = document.querySelector<HTMLElement>('.walk')!;
const strip = walk.querySelector<HTMLElement>('.strip')!;
const on = () => root.classList.contains('along');
let far = 0;

function move() {
  strip.style.transform = on() ? `translate3d(${-Math.min(far, Math.max(0, scrollY - walk.offsetTop))}px, 0, 0)` : '';
}
function measure() {
  far = on() ? Math.max(0, strip.offsetWidth - root.clientWidth) : 0;
  walk.style.height = on() ? `${far + innerHeight}px` : '';
  move();
}
const sizes = new ResizeObserver(measure);
sizes.observe(strip);
sizes.observe(root);
new MutationObserver(measure).observe(root, { attributeFilter: ['class'] });
addEventListener('scroll', move, { passive: true });

// Sideways swipes on a trackpad, and the left and right arrow keys, walk too.
addEventListener('wheel', (e) => {
  if (!on() || e.ctrlKey || document.querySelector('dialog[open]') || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault();
  scrollBy({ top: e.deltaX, behavior: 'instant' });
}, { passive: false });
addEventListener('keydown', (e) => {
  if (!on() || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || document.querySelector('dialog[open]')) return;
  const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!way) return;
  e.preventDefault();
  scrollBy({ top: way * innerWidth * 0.5 });
});

// Tabbing to something mostly off screen brings it into view.
strip.addEventListener('focusin', (e) => {
  if (!on()) return;
  const r = (e.target as HTMLElement).getBoundingClientRect();
  const middle = r.left + r.width / 2;
  if (middle < 0 || middle > innerWidth) scrollBy({ top: middle - innerWidth / 2 });
});

// The browser can't tell that works further along are about to come into view, so fetch them once the first is in.
const fetchRest = () => on() && strip.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
if (document.readyState === 'complete') fetchRest();
else addEventListener('load', fetchRest);
