import river from '../data/river.json';

type View = { x: number; y: number; h: number }; // centre and visible height, in painting pixels

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const im = new Image();
    im.onload = () => im.decode().then(() => ok(im), () => ok(im));
    im.onerror = no;
    im.src = src;
  });

/** Scroll drives a camera: whole painting, right into the river bank, across to the near bank, back out. */
export function walkUp(section: HTMLElement) {
  const root = document.documentElement;
  const canvas = section.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const says = [...section.querySelectorAll<HTMLElement>('.says > div')];
  const [a, b] = river.details;
  let whole: HTMLImageElement | undefined;
  const layers: (HTMLImageElement | undefined)[] = [];
  let cw = 0, ch = 0, dpr = 1, at = -1, raf = 0;

  const fit = (): View => {
    const m = Math.min(cw, ch) * 0.06;
    const k = Math.min((cw - m * 2) / river.w, (ch - m * 2) / river.h);
    return { x: river.w / 2, y: river.h / 2, h: ch / k };
  };
  // The largest view that stays inside a close-up, so its edges are never on screen.
  const inside = (d: typeof a, s: number): View => ({
    x: d.x + d.w / 2,
    y: d.y + d.h / 2,
    h: Math.min(d.h, d.w / (cw / ch)) * s,
  });

  const path = (): [number, View][] => {
    const f = fit(), p = inside(a, 0.86), q = inside(b, 0.8);
    const mid: View = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 - 60, h: Math.max(p.h, q.h) * 2.3 };
    return [[0, f], [0.06, f], [0.3, p], [0.42, p], [0.52, mid], [0.62, q], [0.76, q], [0.95, f], [1, f]];
  };

  const mix = (u: View, v: View, t: number): View => {
    t = t * t * (3 - 2 * t);
    const h = u.h * (v.h / u.h) ** t; // even zoom speed
    const s = Math.abs(v.h - u.h) > u.h * 0.02 ? (h - u.h) / (v.h - u.h) : t; // hold the focal point still
    return { x: u.x + (v.x - u.x) * s, y: u.y + (v.y - u.y) * s, h };
  };

  const draw = (t: number) => {
    if (!whole || !cw) return;
    const keys = path();
    let i = keys.findIndex(([k]) => k > t);
    if (i < 1) i = keys.length - 1;
    const [t0, u] = keys[i - 1], [t1, v] = keys[i];
    const c = mix(u, v, Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
    const k = (ch / c.h) * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k, 0, 0, k, canvas.width / 2 - c.x * k, canvas.height / 2 - c.y * k);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(whole, 0, 0, river.w, river.h);
    river.details.forEach((d, n) => layers[n] && ctx.drawImage(layers[n]!, d.x, d.y, d.w, d.h));
    const say = t < 0.1 ? 0 : t < 0.46 ? 1 : t < 0.82 ? 2 : 3;
    says.forEach((s, n) => s.classList.toggle('on', n === say));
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
  const wake = () => { raf ||= requestAnimationFrame(tick); };
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cw = canvas.clientWidth; ch = canvas.clientHeight;
    canvas.width = cw * dpr; canvas.height = ch * dpr;
    draw(at < 0 ? progress() : at);
  };

  load('/river/whole.webp').then((im) => {
    whole = im;
    root.classList.add('live');
    new ResizeObserver(size).observe(canvas);
    addEventListener('scroll', wake, { passive: true });
    river.details.forEach((d, n) => load(d.src).then((l) => { layers[n] = l; draw(at < 0 ? progress() : at); }));
  });
}
