export interface Card { question: string; domain: string; status: string; unknownLabel: string; unknown: string; refsLabel: string; refs: string[]; brand: string; reviewed: string }
export const SIZES = { story: [1080, 1920], square: [1080, 1080], wide: [1920, 1080] } as const;

export function wrap(text: string, width: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (measure(next) > width && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the card, shrinking the text until everything fits. */
export function drawCard(canvas: HTMLCanvasElement, card: Card, size: keyof typeof SIZES): boolean {
  const [w, h] = SIZES[size];
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const pad = 80, col = size === 'wide' ? 1400 : w - pad * 2;
  const blocks = (scale: number) => {
    const set = (px: number, family: string, weight = 400) => { ctx.font = `${weight} ${Math.round(px * scale)}px ${family}`; };
    const out: { font: string; color: string; lines: string[]; lh: number; gap: number }[] = [];
    const add = (text: string, px: number, color: string, family = '"Inter Variable", sans-serif', gap = 28, weight = 400) => {
      set(px, family, weight);
      out.push({ font: ctx.font, color, lines: wrap(text, col, s => ctx.measureText(s).width), lh: px * scale * 1.3, gap: gap * scale });
    };
    add(`${card.domain}. ${card.status}.`, 30, '#FBBF24', undefined, 30);
    add(card.question, 68, '#F8FAFC', '"Space Grotesk Variable", sans-serif', 44, 600);
    add(card.unknownLabel, 28, '#A78BFA', undefined, 8, 600);
    add(card.unknown, 34, '#D7DEEC', undefined, 40);
    add(card.refsLabel, 26, '#22D3EE', undefined, 8, 600);
    card.refs.slice(0, 3).forEach(r => add(r, 24, '#9AA7C2', undefined, 8));
    return out;
  };
  const height = (b: ReturnType<typeof blocks>) => b.reduce((s, x) => s + x.lines.length * x.lh + x.gap, 0);
  let scale = 1, b = blocks(scale);
  while (height(b) > h - pad * 2 - 100 && scale > 0.4) b = blocks((scale -= 0.04));
  ctx.fillStyle = '#050816'; ctx.fillRect(0, 0, w, h);
  // the atlas mark: solid contour (known) giving way to dashed contour (unknown)
  ctx.strokeStyle = '#60A5FA'; ctx.lineWidth = 3;
  [0, 1, 2, 3].forEach(i => { ctx.setLineDash(i < 2 ? [] : [18, 16]); ctx.globalAlpha = 0.5 - i * 0.09; ctx.beginPath(); ctx.arc(w + 40, -40, 220 + i * 95, 0, Math.PI * 2); ctx.stroke(); });
  ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.textBaseline = 'top';
  let y = pad + 20;
  for (const x of b) { ctx.font = x.font; ctx.fillStyle = x.color; x.lines.forEach(l => { ctx.fillText(l, pad, y); y += x.lh; }); y += x.gap; }
  ctx.font = '600 30px "Space Grotesk Variable", sans-serif'; ctx.fillStyle = '#F8FAFC'; ctx.fillText(card.brand, pad, h - pad - 30);
  ctx.font = '400 22px "Inter Variable", sans-serif'; ctx.fillStyle = '#9AA7C2'; ctx.textAlign = 'right'; ctx.fillText(card.reviewed, w - pad, h - pad - 24); ctx.textAlign = 'left';
  return true;
}
