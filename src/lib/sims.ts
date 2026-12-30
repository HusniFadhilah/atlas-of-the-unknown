/* Small, honest toy models. Each is a teaching device, not a research-grade simulator. */

export function rng(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Two-body orbit with leapfrog integration, GM = 1, start at r = 1 with speed v × circular speed. */
export function orbit(v: number, steps = 4000, dt = 0.01) {
  let x = 1, y = 0, vx = 0, vy = v;
  const path: [number, number][] = [[x, y]];
  const acc = () => { const r3 = Math.pow(x * x + y * y, 1.5); return [-x / r3, -y / r3]; };
  const energy = () => (vx * vx + vy * vy) / 2 - 1 / Math.hypot(x, y);
  const e0 = energy();
  let [ax, ay] = acc();
  for (let i = 0; i < steps; i++) {
    vx += (ax * dt) / 2; vy += (ay * dt) / 2; x += vx * dt; y += vy * dt; [ax, ay] = acc(); vx += (ax * dt) / 2; vy += (ay * dt) / 2;
    if (i % 8 === 0) path.push([x, y]);
    const r = Math.hypot(x, y);
    if (r > 12 || r < 0.02) break;
  }
  return { path, e0, e1: energy(), bound: e0 < 0 };
}

/** Circular speed (arbitrary units) from a disc-like mass alone, and with an added pseudo-isothermal halo. */
export function rotation(discMass: number, haloStrength: number, core = 4) {
  return Array.from({ length: 40 }, (_, i) => {
    const r = (i + 1) * 0.75;
    const inner = discMass * (1 - Math.exp(-r / 3) * (1 + r / 3));
    const visible = Math.sqrt(inner / r);
    const halo = haloStrength * Math.sqrt(Math.max(0, 1 - (core / r) * Math.atan(r / core)));
    return { r, visible, total: Math.hypot(visible, halo) };
  });
}

/** Far-field double-slit intensity; `coherence` 0 removes interference (which-path information). */
export function doubleSlit(sep: number, width: number, coherence: number, n = 241) {
  return Array.from({ length: n }, (_, i) => {
    const s = ((i / (n - 1)) * 2 - 1) * 1.5;
    const b = Math.PI * width * s, envelope = b === 0 ? 1 : (Math.sin(b) / b) ** 2;
    return { x: s, y: (envelope * (1 + coherence * Math.cos(2 * Math.PI * sep * s))) / 2 };
  });
}

export function samplePattern(dist: { x: number; y: number }[], count: number, seed: number) {
  const r = rng(seed), total = dist.reduce((s, d) => s + d.y, 0);
  return Array.from({ length: count }, () => {
    let u = r() * total, k = 0;
    while (k < dist.length - 1 && (u -= dist[k].y) > 0) k++;
    return { x: dist[k].x, y: r() };
  });
}

export const COLLATZ_MAX = 1_000_000_000;
export const COLLATZ_STEPS = 2000;
/** Returns the orbit, or null when the input is outside the safe range. */
export function collatz(n: number): number[] | null {
  if (!Number.isInteger(n) || n < 1 || n > COLLATZ_MAX) return null;
  const out = [n];
  while (n !== 1 && out.length < COLLATZ_STEPS) { n = n % 2 ? 3 * n + 1 : n / 2; out.push(n); }
  return out;
}

/** A tiny one-hidden-layer network fitted to a noisy sine on [-1, 1], then evaluated on a shifted range. */
export function trainNet(hidden: number, epochs: number, noise: number, shift: number, seed = 1) {
  const r = rng(seed);
  const f = (x: number) => Math.sin(Math.PI * x);
  const train = Array.from({ length: 40 }, () => { const x = r() * 2 - 1; return [x, f(x) + (r() - 0.5) * noise]; });
  const w = Array.from({ length: hidden }, () => [(r() - 0.5) * 6, (r() - 0.5) * 4, (r() - 0.5) * 0.5]);
  let bias = 0;
  const predict = (x: number) => w.reduce((s, [a, b, c]) => s + c * Math.tanh(a * x + b), bias);
  const lr = 0.04;
  for (let e = 0; e < epochs; e++) {
    for (const [x, y] of train) {
      const err = predict(x) - y;
      for (const u of w) {
        const h = Math.tanh(u[0] * x + u[1]), g = err * u[2] * (1 - h * h);
        u[2] -= lr * err * h; u[0] -= lr * g * x; u[1] -= lr * g;
      }
      bias -= lr * err;
    }
  }
  const mse = (pts: number[][]) => pts.reduce((s, [x, y]) => s + (predict(x) - y) ** 2, 0) / pts.length;
  const grid = (from: number) => Array.from({ length: 80 }, (_, i) => { const x = from + (i / 79) * 2; return [x, f(x)]; });
  return { train, predict, f, trainError: mse(train), inError: mse(grid(-1)), shiftError: mse(grid(-1 + shift)) };
}

/** Lotka–Volterra prey and predator, integrated with RK4. */
export function lotkaVolterra(a: number, b: number, c: number, d: number, prey = 10, pred = 5, steps = 600, dt = 0.05) {
  const f = (x: number, y: number) => [a * x - b * x * y, d * x * y - c * y];
  const out = [{ t: 0, prey, pred }];
  let x = prey, y = pred;
  for (let i = 1; i <= steps; i++) {
    const k1 = f(x, y), k2 = f(x + (dt * k1[0]) / 2, y + (dt * k1[1]) / 2), k3 = f(x + (dt * k2[0]) / 2, y + (dt * k2[1]) / 2), k4 = f(x + dt * k3[0], y + dt * k3[1]);
    x += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    y += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    out.push({ t: i * dt, prey: x, pred: y });
  }
  return out;
}

/** SIR spreading on a ring lattice with random rewiring (small-world). */
export function diffusion(rewire: number, p: number, recover = 0.3, n = 80, seed = 5) {
  const r = rng(seed);
  const adj = Array.from({ length: n }, () => new Set<number>());
  for (let i = 0; i < n; i++) for (const k of [1, 2]) {
    let j = (i + k) % n;
    if (r() < rewire) j = Math.floor(r() * n);
    if (j !== i) { adj[i].add(j); adj[j].add(i); }
  }
  let state: number[] = Array(n).fill(0); state[0] = 1;
  const frames = [state];
  while (state.includes(1) && frames.length < 120) {
    const next = [...state];
    state.forEach((s, i) => {
      if (s !== 1) return;
      adj[i].forEach(j => { if (state[j] === 0 && r() < p) next[j] = 1; });
      if (r() < recover) next[i] = 2;
    });
    state = next; frames.push(state);
  }
  return { adj: adj.map(s => [...s]), frames };
}

/** Stommel two-box overturning model (non-dimensional): dT = η1 − T(1+|q|), dS = η2 − S(η3+|q|), q = T − S. */
export function stommel(freshwater: number, start: 'warm' | 'salty', eta1 = 3, eta3 = 0.3, steps = 3000, dt = 0.02) {
  let T = start === 'warm' ? 2.4 : 2.7, S = start === 'warm' ? 0.4 : 3;
  const out: { t: number; q: number }[] = [];
  for (let i = 0; i < steps; i++) {
    const q = T - S;
    T += dt * (eta1 - T * (1 + Math.abs(q)));
    S += dt * (freshwater - S * (eta3 + Math.abs(q)));
    if (i % 25 === 0) out.push({ t: i * dt, q: T - S });
  }
  return out;
}
