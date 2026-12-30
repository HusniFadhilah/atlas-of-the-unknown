import { useState } from 'react';
import type { Question } from '../data/schema';
import { pubById } from '../data';
import { useLang, RELATION_LABEL, KINDS_EV, CLASS_INFO } from '../i18n';
import { Refs } from './ui';

export const RELATION_STYLE = {
  supports: { color: '#34D399', dash: undefined }, replicates: { color: '#60A5FA', dash: undefined }, extends: { color: '#22D3EE', dash: '8 3' },
  challenges: { color: '#FB7185', dash: '6 4' }, context: { color: '#8796B8', dash: '2 4' },
} as const;

export default function EvidenceGraph({ q }: { q: Question }) {
  const { tr, x } = useLang();
  const [pick, setPick] = useState<number | null>(null);
  const pubs = [...new Set(q.evidence.flatMap(e => e.refs))];
  const rows = Math.max(pubs.length, q.evidence.length, q.hypotheses.length);
  const H = rows * 42 + 20, W = 640;
  const y = (i: number, n: number) => 10 + ((i + 0.5) * (H - 20)) / n;
  const active = pick === null ? null : q.evidence[pick];
  const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  return (
    <div>
      <ul className="legend">{(Object.keys(RELATION_STYLE) as (keyof typeof RELATION_STYLE)[]).filter(r => q.evidence.some(e => e.relation === r)).map(r => <li key={r}><i style={{ borderTop: `2px ${RELATION_STYLE[r].dash ? 'dashed' : 'solid'} ${RELATION_STYLE[r].color}` }} />{x(RELATION_LABEL[r])}</li>)}</ul>
      <div className="scroll">
        <svg viewBox={`0 0 ${W} ${H}`} className="egraph" role="group" aria-label={tr('Evidence graph: sources, findings and the hypotheses they bear on', 'Graf bukti: sumber, temuan, dan hipotesis terkait')}>
          {q.evidence.map((e, i) => (
            <g key={i} opacity={pick === null || pick === i ? 1 : 0.2}>
              {e.refs.map(r => <line key={r} x1={150} y1={y(pubs.indexOf(r), pubs.length)} x2={264} y2={y(i, q.evidence.length)} stroke="#4A5D92" />)}
              {e.hyp !== null && <line x1={376} y1={y(i, q.evidence.length)} x2={466} y2={y(e.hyp, q.hypotheses.length)} stroke={RELATION_STYLE[e.relation].color} strokeWidth={2} strokeDasharray={RELATION_STYLE[e.relation].dash} />}
            </g>
          ))}
          {pubs.map((id, i) => <g key={id}><circle cx={150} cy={y(i, pubs.length)} r={4} fill="#22D3EE" /><text x={142} y={y(i, pubs.length) + 4} textAnchor="end" className="vlabel">{cut(`${pubById.get(id)!.authors.split(',')[0].replace(' et al.', '')} ${pubById.get(id)!.year}`, 22)}</text></g>)}
          {q.evidence.map((e, i) => (
            <g key={i} role="button" tabIndex={0} className="node" aria-pressed={pick === i} aria-label={`${x(RELATION_LABEL[e.relation])}: ${x(e.text)}`}
              onClick={() => setPick(pick === i ? null : i)} onKeyDown={k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); setPick(pick === i ? null : i); } }}>
              <rect x={264} y={y(i, q.evidence.length) - 14} width={112} height={28} rx={3} fill={pick === i ? '#1F2D54' : '#111C39'} stroke={RELATION_STYLE[e.relation].color} />
              <text x={320} y={y(i, q.evidence.length) + 4} textAnchor="middle" className="vlabel">{x(KINDS_EV[e.kind])} {e.cls}</text>
            </g>
          ))}
          {q.hypotheses.map((h, i) => <g key={i}><circle cx={466} cy={y(i, q.hypotheses.length)} r={5} fill="#A78BFA" /><text x={478} y={y(i, q.hypotheses.length) + 4} className="vlabel"><title>{x(h.name)}</title>{cut(x(h.name), 24)}</text></g>)}
        </svg>
      </div>
      <div className="note" aria-live="polite">
        {active ? <><p><b>{x(RELATION_LABEL[active.relation])}{active.hyp !== null ? `: ${x(q.hypotheses[active.hyp].name)}` : ''}</b></p><p>{x(active.text)}</p><p className="small muted">{x(CLASS_INFO[active.cls].label)}. {x(CLASS_INFO[active.cls].why)}</p><Refs ids={active.refs} /></>
          : <p className="small muted">{tr('Tap a finding in the middle column to read it. All links here were written by the curator; no automatically extracted citation links are shown.', 'Ketuk temuan di kolom tengah untuk membacanya. Semua tautan di sini ditulis kurator; tidak ada tautan sitasi yang diekstrak otomatis.')}</p>}
      </div>
    </div>
  );
}
