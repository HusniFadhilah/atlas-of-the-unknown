import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { questions, edges, byId, domainInfo, DOMAINS, STATUSES, linkedRefs, type Domain, type Status, type Question } from '../data';
import { useLang, STATUS_META, EDGE_LABEL, EDGE_STATUS } from '../i18n';
import MapView, { Legend } from '../components/MapView';
import { PageHead, Field, Segmented, StatusTag, Refs, SaveButton, Empty } from '../components/ui';
import { Bars } from '../components/Charts';
import { COMMUNITY_COLORS } from '../components/graphData';
import { useMetrics } from '../lib/useMetrics';
import { shortestPath } from '../lib/graph';
import { graphJson } from '../lib/export';

export function filterQuestions(list: Question[], f: { domain?: string; status?: string; text?: string; tier?: string }, lang: 'en' | 'id'): Question[] {
  const needle = f.text?.trim().toLowerCase();
  return list.filter(q =>
    (!f.domain || q.domain === f.domain || q.alsoDomains.includes(f.domain as Domain))
    && (!f.status || q.statuses.includes(f.status as Status))
    && (!f.tier || q.tier === f.tier)
    && (!needle || `${q.title[lang]} ${q.title.en} ${q.formulation[lang]} ${q.keywords.join(' ')}`.toLowerCase().includes(needle)));
}

export default function Galaxy() {
  const { tr, x, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const domain = params.get('domain') ?? '';
  const status = params.get('status') ?? '';
  const selected = params.get('node');
  const [text, setText] = useState('');
  const [view, setView] = useState<'map' | 'list' | 'analysis'>('map');
  const [colorBy, setColorBy] = useState<'status' | 'community'>('status');
  const [to, setTo] = useState('');

  const set = (k: string, v: string) => setParams(p => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true });
  const nodes = useMemo(() => filterQuestions(questions, { domain, status }, lang), [domain, status, lang]);
  const ids = useMemo(() => new Set(nodes.map(n => n.id)), [nodes]);
  const links = useMemo(() => edges.filter(e => ids.has(e.source) && ids.has(e.target)), [ids]);
  const metrics = useMetrics(nodes, links);
  const q = selected ? byId.get(selected) : undefined;
  const hits = text.trim() ? filterQuestions(nodes, { text }, lang).slice(0, 8) : [];
  const path = useMemo(() => (selected && to ? shortestPath(nodes, links, selected, to) : null), [selected, to, nodes, links]);
  const color = colorBy === 'community' && metrics ? (n: Question) => COMMUNITY_COLORS[(metrics.community[n.id] ?? 0) % COMMUNITY_COLORS.length] : undefined;
  const present = STATUSES.filter(s => nodes.some(n => n.statuses[0] === s));
  const rel = q ? edges.filter(e => e.source === q.id || e.target === q.id) : [];
  const name = (id: string) => x(byId.get(id)!.title);

  return (
    <>
      <PageHead title={tr('Knowledge galaxy', 'Galaksi pengetahuan')}>{tr('Every point is a question from the atlas database. Filter a region, pick a point, follow its links.', 'Tiap titik adalah pertanyaan dari basis data atlas. Saring wilayah, pilih titik, ikuti tautannya.')}</PageHead>
      <div className="controls">
        <Field label={tr('Domain', 'Domain')}><select value={domain} onChange={e => set('domain', e.target.value)}><option value="">{tr('All domains', 'Semua domain')}</option>{DOMAINS.map(d => <option key={d} value={d}>{x(domainInfo[d].name)}</option>)}</select></Field>
        <Field label={tr('Status', 'Status')}><select value={status} onChange={e => set('status', e.target.value)}><option value="">{tr('Any status', 'Semua status')}</option>{STATUSES.filter(s => questions.some(n => n.statuses.includes(s))).map(s => <option key={s} value={s}>{x(STATUS_META[s].label)}</option>)}</select></Field>
        <Field label={tr('Find a question', 'Cari pertanyaan')}><input type="search" value={text} onChange={e => setText(e.target.value)} placeholder={tr('e.g. black holes', 'mis. lubang hitam')} /></Field>
      </div>
      {hits.length > 0 && <ul className="hits">{hits.map(h => <li key={h.id}><button type="button" onClick={() => { set('node', h.id); setText(''); setTo(''); }}>{x(h.title)}</button></li>)}</ul>}
      {text.trim() && !hits.length && <Empty>{tr('No question matches. Try a broader word or clear the filters.', 'Tidak ada yang cocok. Coba kata lebih umum atau hapus saringan.')}</Empty>}
      <Segmented label={tr('Display', 'Tampilan')} value={view} onChange={setView} options={[['map', tr('Map', 'Peta')], ['list', tr('List', 'Daftar')], ['analysis', tr('Network analysis', 'Analisis jaringan')]]} />
      <p className="small muted" role="status">{tr(`${nodes.length} questions, ${links.length} relationships shown.`, `${nodes.length} pertanyaan, ${links.length} hubungan ditampilkan.`)}</p>

      <div className={view === 'map' ? 'galaxy-layout' : ''}>
        {view === 'map' && (
          <div>
            {nodes.length ? <MapView nodes={nodes} edges={links} selected={selected} onSelect={id => { set('node', id); setTo(''); }} color={color} path={path ?? undefined} /> : <Empty>{tr('No questions match these filters. Choose “All domains” or “Any status”.', 'Tak ada pertanyaan dengan saringan ini. Pilih “Semua domain” atau “Semua status”.')}</Empty>}
            <Segmented label={tr('Colour by', 'Warnai menurut')} value={colorBy} onChange={setColorBy} options={[['status', tr('Colour: status', 'Warna: status')], ['community', tr('Colour: cluster', 'Warna: klaster')]]} />
            {colorBy === 'status' ? <Legend statuses={present} /> : <p className="small muted">{tr('Colours mark clusters found by Louvain community detection on the links shown. A cluster means densely linked in this atlas, nothing more.', 'Warna menandai klaster hasil deteksi komunitas Louvain pada tautan yang tampil. Klaster hanya berarti rapat tertaut di atlas ini.')}</p>}
          </div>
        )}
        {view === 'map' && (
          <aside className="panel" aria-live="polite">
            {q ? (
              <>
                <h2>{x(q.title)}</h2>
                <p>{q.statuses.map(s => <StatusTag key={s} status={s} />)}</p>
                <p className="small">{x(q.plain ?? q.statusNote)}</p>
                <p className="actions"><Link className="btn" to={`/q/${q.slug}`}>{tr('Open question', 'Buka pertanyaan')}</Link><Link className="btn ghost" to={`/domino?from=${q.id}`}>{tr('Run domino', 'Jalankan domino')}</Link><button type="button" className="btn ghost" onClick={() => set('node', '')}>{tr('Clear', 'Kosongkan')}</button></p>
                <Field label={tr('Shortest path to', 'Jalur terpendek ke')}><select value={to} onChange={e => setTo(e.target.value)}><option value="">{tr('Choose a question', 'Pilih pertanyaan')}</option>{nodes.filter(n => n.id !== q.id).map(n => <option key={n.id} value={n.id}>{x(n.title)}</option>)}</select></Field>
                {to && (path ? <><ol className="path">{path.map(id => <li key={id}><button type="button" className="link" onClick={() => { set('node', id); setTo(''); }}>{name(id)}</button></li>)}</ol><p className="small muted">{tr('Fewest links in this atlas. It does not show that one question causes or solves another.', 'Jumlah tautan paling sedikit di atlas ini. Tidak berarti satu pertanyaan menyebabkan atau menjawab yang lain.')}</p></> : <Empty>{tr('No path with the current filters. They are in separate components.', 'Tak ada jalur dengan saringan ini. Keduanya di komponen terpisah.')}</Empty>)}
                <h3>{tr('Relationships', 'Hubungan')}</h3>
                <ul className="rels">{rel.map((e, i) => {
                  const other = e.source === q.id ? e.target : e.source;
                  return <li key={i} className={e.status}><span className="small muted">{e.source === q.id ? x(EDGE_LABEL[e.type]) : `${name(e.source)}: ${x(EDGE_LABEL[e.type]).toLowerCase()}`}</span><button type="button" className="link" onClick={() => { set('node', other); setTo(''); }}>{e.source === q.id ? name(other) : tr('this question', 'pertanyaan ini')}</button><span className="small">{x(e.explanation)}</span><span className="small muted">{x(EDGE_STATUS[e.status])}</span><Refs ids={e.refs} /></li>;
                })}</ul>
              </>
            ) : <Empty>{tr('Pick a point to see its status, relationships and paths.', 'Pilih satu titik untuk melihat status, hubungan, dan jalurnya.')}</Empty>}
          </aside>
        )}
      </div>

      {view === 'list' && (
        <DataList nodes={nodes} degree={metrics?.degree} />
      )}

      {view === 'analysis' && (metrics ? (
        <div className="stack">
          <p>{tr('These measures describe the links recorded in this atlas. A central question is well connected here; that does not make it more important, more urgent or easier to solve.', 'Ukuran ini menggambarkan tautan yang tercatat di atlas. Pertanyaan yang sentral berarti banyak tertaut di sini; bukan berarti lebih penting, lebih mendesak, atau lebih mudah dijawab.')}</p>
          <section><h2>{tr('Most linked (degree)', 'Paling banyak tertaut (derajat)')}</h2><p className="small muted">{tr('Degree counts direct neighbours.', 'Derajat menghitung tetangga langsung.')}</p>
            <Bars label="degree" format={v => `${v}`} items={Object.entries(metrics.degree).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, v]) => ({ name: name(id), value: v }))} /></section>
          <section><h2>{tr('Bridges (betweenness)', 'Jembatan (betweenness)')}</h2><p className="small muted">{tr('The share of shortest paths that run through a question. High values often mark links between fields.', 'Porsi jalur terpendek yang melewati suatu pertanyaan. Nilai tinggi sering menandai penghubung antarbidang.')}</p>
            <Bars label="betweenness" format={v => v.toFixed(3)} items={Object.entries(metrics.betweenness).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, v]) => ({ name: name(id), value: v }))} /></section>
          <section><h2>{tr('Connected components', 'Komponen terhubung')}</h2><p>{tr(`${metrics.components.length} separate piece(s). The largest holds ${metrics.components[0]?.length ?? 0} questions.`, `${metrics.components.length} bagian terpisah. Yang terbesar berisi ${metrics.components[0]?.length ?? 0} pertanyaan.`)}</p></section>
          <section><h2>{tr('Clusters (community detection)', 'Klaster (deteksi komunitas)')}</h2>
            {[...new Set(Object.values(metrics.community))].map(c => {
              const members = Object.keys(metrics.community).filter(id => metrics.community[id] === c);
              return members.length > 1 && <details key={c}><summary><i className="swatch" style={{ background: COMMUNITY_COLORS[c % COMMUNITY_COLORS.length] }} />{[...new Set(members.map(m => x(domainInfo[byId.get(m)!.domain].name)))].slice(0, 3).join(', ')} ({members.length})</summary><ul>{members.map(m => <li key={m}><Link to={`/q/${byId.get(m)!.slug}`}>{name(m)}</Link></li>)}</ul></details>;
            })}
          </section>
          <p><SaveButton label={tr('Export graph (JSON)', 'Ekspor graf (JSON)')} filename="atlas-graph.json" content={() => graphJson(nodes, links)} /></p>
        </div>
      ) : <Empty>{tr('Calculating…', 'Menghitung…')}</Empty>)}
    </>
  );
}

function DataList({ nodes, degree }: { nodes: Question[]; degree?: Record<string, number> }) {
  const { tr, x } = useLang();
  return (
    <div className="scroll">
      <table>
        <thead><tr><th>{tr('Question', 'Pertanyaan')}</th><th>{tr('Domain', 'Domain')}</th><th>{tr('Status', 'Status')}</th><th>{tr('Links', 'Tautan')}</th><th>{tr('Publications', 'Publikasi')}</th></tr></thead>
        <tbody>{nodes.map(n => <tr key={n.id}><td><Link to={`/q/${n.slug}`}>{x(n.title)}</Link></td><td>{x(domainInfo[n.domain].name)}</td><td>{x(STATUS_META[n.statuses[0]].label)}</td><td className="num">{degree?.[n.id] ?? '…'}</td><td className="num">{linkedRefs(n).length}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
