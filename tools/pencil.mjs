// Draws the pencil line the site hangs on, as an SVG tile that repeats without a seam.
// Run: node tools/pencil.mjs   (writes src/assets/pencil.svg)
import { writeFileSync } from 'node:fs';
const W = 2400, H = 16;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
/** A wandering value that comes back to where it started after W pixels. */
const wander = (size, waves) => {
  const parts = waves.map((n) => [n, rnd() * Math.PI * 2, size * (0.4 + rnd() * 0.6)]);
  return (x) => parts.reduce((s, [n, p, a]) => s + (a * Math.sin((x / W) * Math.PI * 2 * n + p)) / waves.length, 0);
};
const stroke = (y, width) => {
  const top = [], low = [];
  for (let x = 0; x <= W; x += 6) {
    const w = Math.max(0.12, width(x)) / 2;
    top.push(`${x} ${(y(x) - w).toFixed(2)}`);
    low.unshift(`${x} ${(y(x) + w).toFixed(2)}`);
  }
  return `M${top.join('L')}L${low.join('L')}z`;
};
const drift = wander(1.6, [1, 3, 7]), shake = wander(0.5, [23, 41, 67]);
const press = wander(0.75, [5, 13, 37, 90]), again = wander(2.6, [2, 5, 9]), light = wander(0.9, [3, 8, 21]);
const main = stroke((x) => H / 2 + drift(x) + shake(x), (x) => 0.8 + press(x));
const second = stroke((x) => H / 2 + drift(x) + again(x) + shake(x + 90), (x) => 0.12 + light(x));
writeFileSync(new URL('../src/assets/pencil.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="#23262b"><path opacity=".8" d="${main}"/><path opacity=".38" d="${second}"/></svg>\n`);
