import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { EvClass, Publication, Question, Status } from '../data/schema';
import { domainInfo, pubById } from '../data';
import { useLang, STATUS_META, CLASS_INFO, type Shape } from '../i18n';
import { saveFile } from '../lib/export';

export const shapePath: Record<Shape, string> = {
  circle: 'M8 2a6 6 0 1 1 0 12a6 6 0 1 1 0-12z',
  square: 'M3 3h10v10H3z',
  diamond: 'M8 1l7 7-7 7-7-7z',
  triangle: 'M8 2l7 12H1z',
  ring: 'M8 1a7 7 0 1 1 0 14a7 7 0 1 1 0-14zm0 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8z',
  hex: 'M5 2h6l4 6-4 6H5L1 8z',
  cross: 'M6 1h4v5h5v4h-5v5H6v-5H1V6h5z',
};

export function Glyph({ status, size = 12 }: { status: Status; size?: number }) {
  const m = STATUS_META[status];
  return <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" style={{ flex: 'none' }}><path d={shapePath[m.shape]} fill={m.color} fillRule="evenodd" /></svg>;
}

export function StatusTag({ status }: { status: Status }) {
  const { x } = useLang();
  return <span className="tag" style={{ borderColor: `${STATUS_META[status].color}66` }} title={x(STATUS_META[status].meaning)}><Glyph status={status} />{x(STATUS_META[status].label)}</span>;
}

export function ClassTag({ cls }: { cls: EvClass }) {
  const { x } = useLang();
  return <span className={`cls cls-${cls}`} title={`${x(CLASS_INFO[cls].label)}. ${x(CLASS_INFO[cls].why)}`} aria-label={x(CLASS_INFO[cls].label)}>{cls}</span>;
}

export function Refs({ ids }: { ids: string[] }) {
  return ids.length ? (
    <span className="refs">
      {ids.map(id => {
        const p = pubById.get(id);
        return p ? <Link key={id} to={`/sources?ref=${id}`} title={p.title}>{p.authors.split(',')[0].replace(' et al.', '')} {p.year}</Link> : null;
      })}
    </span>
  ) : null;
}

export function PubItem({ p, highlight }: { p: Publication; highlight?: boolean }) {
  const { tr } = useLang();
  const href = p.doi ? `https://doi.org/${p.doi}` : p.url!;
  return (
    <li className={highlight ? 'pub highlight' : 'pub'} id={`ref-${p.id}`}>
      <a href={href} target="_blank" rel="noreferrer">{p.title}</a>
      <span>{p.authors} ({p.year}). {p.venue}.</span>
      <span className="muted small">
        {p.doi ? <span className="num">doi:{p.doi}</span> : tr('Web source', 'Sumber web')}
        {p.type === 'preprint' && <b className="warn"> {tr('Preprint, not peer reviewed.', 'Pracetak, belum ditelaah sejawat.')}</b>}
        {p.notices.map(n => <b className="warn" key={n.type + n.date}> {n.type} ({n.date}).</b>)}
        {' '}{p.provider === 'crossref' ? tr('Record checked in Crossref', 'Catatan diperiksa di Crossref') : p.provider === 'web_page' ? tr('Page read directly', 'Halaman dibaca langsung') : tr('Not machine-checked', 'Belum diperiksa mesin')}, {p.retrieved}.
        {p.citedBy !== undefined && <> {tr('Cited by', 'Disitasi')} <span className="num">{p.citedBy.toLocaleString('en')}</span>.</>}
      </span>
    </li>
  );
}

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="page-head"><h1>{title}</h1>{children && <p>{children}</p>}</header>;
}

export function QuestionRow({ q, extra }: { q: Question; extra?: ReactNode }) {
  const { x, tr } = useLang();
  return (
    <li className={q.tier === 'flagship' ? 'qrow flagship' : 'qrow'}>
      <Link to={`/q/${q.slug}`}>{x(q.title)}</Link>
      <span className="qrow-meta">
        <StatusTag status={q.statuses[0]} />
        <span className="muted">{x(domainInfo[q.domain].name)}</span>
        {q.tier === 'flagship' && <span className="muted">{tr('Full review', 'Tinjauan lengkap')}</span>}
      </span>
      {extra}
    </li>
  );
}

export function SaveButton({ label, filename, content, ghost }: { label: string; filename: string; content: () => string | Blob; ghost?: boolean }) {
  const { tr } = useLang();
  const [state, setState] = useState<string>('');
  const run = async () => {
    const data = content();
    const r = await saveFile(filename, data);
    if (r === 'saved') setState(tr('Saved', 'Tersimpan'));
    else if (typeof data === 'string' && navigator.clipboard) {
      try { await navigator.clipboard.writeText(data); setState(tr('Download unavailable; copied instead', 'Unduhan tidak tersedia; disalin')); }
      catch { setState(tr('Could not save', 'Gagal menyimpan')); }
    } else setState(tr('Could not save', 'Gagal menyimpan'));
    setTimeout(() => setState(''), 3500);
  };
  return <span className="save"><button type="button" className={ghost ? 'btn ghost' : 'btn'} onClick={run}>{label}</button><span role="status" className="muted small">{state}</span></span>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([v, text]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{text}</button>)}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}
