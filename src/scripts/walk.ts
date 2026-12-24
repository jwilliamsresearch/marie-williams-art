import type { Layer, Stop } from '../components/Walk.astro';

type View = { x: number; y: number; h: number }; // centre and visible height, in the work's own pixels
interface Plan { src: string; w: number; h: number; path: Stop[]; says: number[]; layers: Layer[] }

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const im = new Image();
    im.onload = () => im.decode().then(() => ok(im), () => ok(im));
    im.onerror = no;
    im.src = src;
  });

/** Scroll drives a camera across one work. */
export function walk(section: HTMLElement, first: boolean) {
  const plan: Plan = JSON.parse(section.dataset.plan!);
  const canvas = section.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const says = [...section.querySelectorAll<HTMLElement>('.says > div')];
  const layers: HTMLImageElement[] = [];
  let whole: HTMLImageElement | undefined;
  let cw = 0, ch = 0, dpr = 1, at = -1, raf = 0;
  let stops: [number, View][] = [];

  const view = (v: Stop[1]): View => {
    const { w, h } = plan;
    if (v === 'fit') {
      const m = Math.min(cw, ch) * 0.06;
      return { x: w / 2, y: h / 2, h: ch / Math.min((cw - m * 2) / w, (ch - m * 2) / h) };
    }
    const aspect = cw / ch;
    if (!Array.isArray(v)) {
      // The largest view that stays inside a close-up, so its edges are never on screen.
      const d = plan.layers[v.in];
      return { x: d.x + d.w / 2, y: d.y + d.h / 2, h: Math.min(d.h, d.w / aspect) * v.s };
    }
    // Keep the frame inside the work, so the wall only shows when the whole work does.
    const vh = Math.min(v[2] * h, h, w / aspect), vw = vh * aspect;
    const hold = (c: number, half: number, max: number) => Math.min(max - half, Math.max(half, c));
    return { x: hold(v[0] * w, vw / 2, w), y: hold(v[1] * h, vh / 2, h), h: vh };
  };

  const mix = (u: View, v: View, t: number): View => {
    t = t * t * (3 - 2 * t);
    const h = u.h * (v.h / u.h) ** t; // even zoom speed
    const near = Math.abs(v.h - u.h) / u.h;
    const s = near > 0.25 ? (h - u.h) / (v.h - u.h) : t; // when zooming, hold the focal point still
    return { x: u.x + (v.x - u.x) * s, y: u.y + (v.y - u.y) * s, h };
  };

  const draw = (t: number) => {
    const say = plan.says.filter((s) => t >= s).length;
    says.forEach((s, n) => s.classList.toggle('on', n === say));
    if (!whole || !cw) return;
    let i = stops.findIndex(([k]) => k > t);
    if (i < 1) i = stops.length - 1;
    const [t0, u] = stops[i - 1], [t1, v] = stops[i];
    const c = mix(u, v, Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
    const k = (ch / c.h) * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k, 0, 0, k, canvas.width / 2 - c.x * k, canvas.height / 2 - c.y * k);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(whole, 0, 0, plan.w, plan.h);
    plan.layers.forEach((d, n) => layers[n] && ctx.drawImage(layers[n], d.x, d.y, d.w, d.h));
  };

  const progress = () => {
    const r = section.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  };
  const tick = () => {
    const to = progress();
    at = at < 0 || Math.abs(to - at) < 0.0002 ? to : at + (to - at) * 0.14;
    draw(at);
    raf = at === to ? 0 : requestAnimationFrame(tick);
  };
  const now = () => draw(at < 0 ? progress() : at);

  section.classList.add('live');
  new ResizeObserver(() => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cw = canvas.clientWidth; ch = canvas.clientHeight;
    if (!cw || !ch) return;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    stops = plan.path.map(([t, v]) => [t, view(v)]);
    now();
  }).observe(canvas);
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(tick); }, { passive: true });

  const fetchAll = () => {
    load(plan.src).then((im) => { whole = im; now(); }, () => section.classList.remove('live'));
    plan.layers.forEach((d, n) => load(d.src).then((l) => { layers[n] = l; now(); }, () => {}));
  };
  if (first) return fetchAll();
  const near = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { near.disconnect(); fetchAll(); }
  }, { rootMargin: '200% 0px' });
  near.observe(section);
}
