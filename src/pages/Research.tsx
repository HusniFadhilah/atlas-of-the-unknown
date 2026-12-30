import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { questions, edges, byId, datasets, publications, pubById, domainInfo, linkedRefs, DOMAINS, type Domain } from '../data';
import { TREND_YEARS, TREND_META, topicTrends, crossTrends } from '../data/trends';
import { useLang, KIND_LABEL, BARRIER_LABEL, METHOD_LABEL, EDGE_LABEL, EDGE_STATUS } from '../i18n';
import { PageHead, Field, QuestionRow, Refs, Empty, Segmented, SaveButton, PubItem } from '../components/ui';
import { LineChart, Bars, Heat, DataTable } from '../components/Charts';
import { domino } from '../lib/domino';
import { crossroads } from '../lib/crossroads';
import { growth, sliceCounts, aggregate, cooccurrence, keywordCounts, domainMatrix, candidateLeads } from '../lib/gaps';
import { useMetrics } from '../lib/useMetrics';
import { graphJson } from '../lib/export';

const SHORT: Record<Domain, string> = { cosmos: 'Cos', physics: 'Phy', earth: 'Ear', ocean: 'Oce', life: 'Bio', mind: 'Brn', math: 'Mth', ai: 'AI', past: 'His', complex: 'Cpx' };
const sorted = [...questions].sort((a, b) => a.title.en.localeCompare(b.title.en));

export function Domino() {
  const { tr, x } = useLang();
  const [params, setParams] = useSearchParams();
  const start = byId.has(params.get('q') ?? '') ? params.get('q')! : 'dark-matter';
  const [depth, setDepth] = useState(2);
  const [show, setShow] = useState<'documented' | 'all'>('all');
  const q = byId.get(start)!;
  const usable = useMemo(() => (show === 'documented' ? edges.filter(e => e.status === 'documented') : edges), [show]);
  const steps = useMemo(() => domino(start, usable, depth), [start, usable, depth]);
  const tierText = {
    prerequisite: tr('Documented prerequisite', 'Prasyarat terdokumentasi'),
    plausible: tr('Plausible implication', 'Implikasi yang masuk akal'),
    speculative: tr('Speculative', 'Spekulatif'),
  };
  return (
    <>
      <PageHead title={tr('Discovery domino', 'Domino penemuan')}>{tr('Suppose one question advanced. Which others might it touch? Following a link never means those questions would be solved.', 'Andaikan satu pertanyaan maju. Mana lagi yang mungkin terdampak? Mengikuti tautan tidak pernah berarti pertanyaan itu ikut terjawab.')}</PageHead>
      <div className="controls">
        <Field label={tr('If this question advanced', 'Jika pertanyaan ini maju')}><select value={start} onChange={e => setParams({ q: e.target.value }, { replace: true })}>{sorted.map(s => <option key={s.id} value={s.id}>{x(s.title)}</option>)}</select></Field>
        <Field label={tr('Steps to follow', 'Banyak langkah')}><select value={depth} onChange={e => setDepth(+e.target.value)}>{[1, 2, 3].map(n => <option key={n}>{n}</option>)}</select></Field>
      </div>
      <Segmented label={tr('Links to use', 'Tautan yang dipakai')} value={show} onChange={setShow} options={[['all', tr('All links', 'Semua tautan')], ['documented', tr('Documented only', 'Hanya terdokumentasi')]]} />
      <p className="domino-start"><Link to={`/q/${q.slug}`}>{x(q.title)}</Link></p>
      {steps.length === 0 && <Empty>{tr('No onward links are recorded from this question with these settings. That is a gap in the atlas, not proof that nothing depends on it.', 'Tak ada tautan lanjutan dari pertanyaan ini dengan pengaturan tersebut. Itu celah atlas, bukan bukti bahwa tak ada yang bergantung padanya.')}</Empty>}
      {[1, 2, 3].map(d => {
        const row = steps.filter(s => s.depth === d);
        return row.length ? (
          <section key={d}>
            <h2>{tr(`Step ${d}`, `Langkah ${d}`)}</h2>
            <ol className="domino">{row.map(s => (
              <li key={s.id} className={s.tier}>
                <span className="small muted">{tierText[s.tier]}</span>
                <Link to={`/q/${byId.get(s.id)!.slug}`}>{x(byId.get(s.id)!.title)}</Link>
                <span className="small">{tr('via', 'lewat')} “{x(byId.get(s.from)!.title)}”. {x(EDGE_LABEL[s.edge.type])}: {x(s.edge.explanation)}</span>
                <Refs ids={s.edge.refs} />
              </li>
            ))}</ol>
          </section>
        ) : null;
      })}
      <p className="note">{tr('A path takes the label of its weakest link. Solid edge: a recorded prerequisite. Dashed: a reasonable connection. Dotted: speculation. Each question appears once, so loops in the network do not repeat.', 'Sebuah jalur memakai label tautan terlemahnya. Garis utuh: prasyarat tercatat. Putus-putus: hubungan yang wajar. Titik-titik: spekulasi. Tiap pertanyaan muncul sekali, sehingga siklus di jaringan tidak berulang.')}</p>
    </>
  );
}

export function Crossroads() {
  const { tr, x } = useLang();
  const [picked, setPicked] = useState<Domain[]>(['ocean', 'ai']);
  const data = useMemo(() => crossroads(picked, questions, edges, datasets, linkedRefs), [picked]);
  const toggle = (d: Domain) => setPicked(p => (p.includes(d) ? p.filter(v => v !== d) : [...p, d]));
  const enough = picked.length >= 2;
  const trend = crossTrends.filter(t => t.domains.every(d => picked.includes(d as Domain)));
  return (
    <>
      <PageHead title={tr('Knowledge crossroads', 'Persimpangan pengetahuan')}>{tr('Choose two or more fields and see what the records say they have in common.', 'Pilih dua bidang atau lebih dan lihat kesamaannya menurut catatan atlas.')}</PageHead>
      <div className="chips" role="group" aria-label={tr('Disciplines', 'Disiplin')}>{DOMAINS.map(d => <button type="button" key={d} aria-pressed={picked.includes(d)} onClick={() => toggle(d)}>{x(domainInfo[d].name)}</button>)}</div>
      {!enough ? <Empty>{tr('Pick at least two fields.', 'Pilih minimal dua bidang.')}</Empty> : <>
        <h2>{tr('Computed from the atlas records', 'Dihitung dari catatan atlas')}</h2>
        <dl className="facts">
          <div><dt>{tr('Methods present in every chosen field', 'Metode yang ada di semua bidang terpilih')}</dt><dd>{data.sharedMethods.map(m => x(METHOD_LABEL[m])).join(', ') || tr('None recorded', 'Tak tercatat')}</dd></div>
          <div><dt>{tr('Shared obstacles', 'Hambatan bersama')}</dt><dd>{data.sharedBarriers.map(m => x(BARRIER_LABEL[m])).join(', ') || tr('None recorded', 'Tak tercatat')}</dd></div>
          <div><dt>{tr('Shared keywords', 'Kata kunci bersama')}</dt><dd>{data.sharedKeywords.join(', ') || tr('None recorded', 'Tak tercatat')}</dd></div>
        </dl>
        <h3>{tr('Recorded bridges', 'Jembatan tercatat')}</h3>
        {data.bridges.length ? <ul className="rels">{data.bridges.map((e, i) => <li key={i} className={e.status}><Link to={`/q/${byId.get(e.source)!.slug}`}>{x(byId.get(e.source)!.title)}</Link><span className="small muted">{x(EDGE_LABEL[e.type])}. {x(EDGE_STATUS[e.status])}</span><Link to={`/q/${byId.get(e.target)!.slug}`}>{x(byId.get(e.target)!.title)}</Link><span className="small">{x(e.explanation)}</span></li>)}</ul>
          : <Empty>{tr('No direct relationship is recorded between these fields. It may still exist in the literature.', 'Belum ada hubungan langsung yang tercatat antara bidang ini. Di literatur bisa saja ada.')}</Empty>}
        {data.unresolved.length > 0 && <><h3>{tr('Unresolved questions at the crossing', 'Pertanyaan terbuka di persimpangan')}</h3><ul className="qlist">{data.unresolved.map(q => <QuestionRow key={q.id} q={q} />)}</ul></>}
        {data.datasets.length > 0 && <><h3>{tr('Datasets', 'Set data')}</h3><ul>{data.datasets.map(d => <li key={d.id}><Link to={`/datasets?id=${d.id}`}>{d.name}</Link></li>)}</ul></>}
        {data.publications.length > 0 && <><h3>{tr('Publications', 'Publikasi')}</h3><details><summary>{tr(`${data.publications.length} sources`, `${data.publications.length} sumber`)}</summary><ul className="pubs">{data.publications.map(id => pubById.get(id)).filter(p => !!p).map(p => <PubItem key={p.id} p={p} />)}</ul></details></>}
        {trend.map(t => <section key={t.a + t.b}><h3>{tr('Publications mentioning both', 'Publikasi yang menyebut keduanya')}: “{t.a}” + “{t.b}”</h3><LineChart label={`${t.a} + ${t.b}`} x={TREND_YEARS} yTitle={tr('Works per year', 'Karya per tahun')} series={[{ name: tr('Works', 'Karya'), values: t.counts }]} /><p className="small muted">{TREND_META.source}, {TREND_META.retrieved}. {tr('Keyword matches in titles and abstracts; the 2025 rise partly reflects index changes.', 'Kecocokan kata kunci di judul dan abstrak; lonjakan 2025 sebagian karena perubahan indeks.')}</p></section>)}
        <h2>{tr('Conceptual prompts, not data', 'Pancingan konseptual, bukan data')}</h2>
        <ul>
          <li>{tr(`Which assumption is routine in ${x(domainInfo[picked[0]].name)} but untested in ${x(domainInfo[picked[1]].name)}?`, `Asumsi apa yang lazim di ${x(domainInfo[picked[0]].name)} tetapi belum diuji di ${x(domainInfo[picked[1]].name)}?`)}</li>
          <li>{tr('Could a method from one field be validated on a problem in the other where the answer is already known?', 'Bisakah metode satu bidang divalidasi pada masalah bidang lain yang jawabannya sudah diketahui?')}</li>
          <li>{tr('What measurement would both communities accept as deciding?', 'Pengukuran apa yang akan diterima kedua komunitas sebagai penentu?')}</li>
        </ul>
      </>}
    </>
  );
}

export function Gaps() {
  const { tr, x } = useLang();
  const [tab, setTab] = useState<'leads' | 'trends' | 'network' | 'terms' | 'citations'>('leads');
  const [from, setFrom] = useState(2016), [to, setTo] = useState(2024);
  const [topic, setTopic] = useState('interpretability');
  const [domain, setDomain] = useState<string>('');
  const [cell, setCell] = useState<[number, number] | null>(null);
  const win = { from: Math.min(from, to), to: Math.max(from, to) };
  const pool = useMemo(() => questions.filter(q => !domain || q.domain === domain), [domain]);
  const leads = useMemo(() => candidateLeads(questions, edges).filter(c => !domain || byId.get(c.question)!.domain === domain || (c.other && byId.get(c.other)!.domain === domain)), [domain]);
  const metrics = useMetrics(questions, edges);
  const matrix = useMemo(() => domainMatrix(questions, edges), []);
  const series = topicTrends.find(t => t.question === topic) ?? topicTrends[0];
  const years = TREND_YEARS.filter(y => y >= win.from && y <= win.to);
  const g = growth(series.counts, win);
  const communities = useMemo(() => {
    if (!metrics) return [];
    const m = new Map<number, string[]>();
    Object.entries(metrics.community).forEach(([id, c]) => m.set(c, [...(m.get(c) ?? []), id]));
    return [...m.values()].filter(v => v.length > 2).sort((a, b) => b.length - a.length);
  }, [metrics]);
  const yearSelect = (v: number, set: (n: number) => void, label: string) => <Field label={label}><select value={v} onChange={e => set(+e.target.value)}>{TREND_YEARS.map(y => <option key={y}>{y}</option>)}</select></Field>;
  const top = (m: Record<string, number>) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, value]) => ({ name: x(byId.get(id)!.title), value }));
  const cited = useMemo(() => publications.filter(p => p.citedBy !== undefined).sort((a, b) => b.citedBy! - a.citedBy!).slice(0, 10), []);

  return (
    <>
      <PageHead title={tr('Research gap finder', 'Pencari celah riset')}>{tr('Signals that may point to under-explored ground. Each result is a candidate research opportunity that needs a human to check the literature. There is no novelty score.', 'Sinyal yang mungkin menunjuk wilayah yang kurang digarap. Tiap hasil adalah kandidat peluang riset yang perlu diperiksa manusia terhadap literatur. Tidak ada skor kebaruan.')}</PageHead>
      <Segmented label={tr('Analysis', 'Analisis')} value={tab} onChange={setTab} options={[['leads', tr('Candidates', 'Kandidat')], ['trends', tr('Trends', 'Tren')], ['network', tr('Network', 'Jaringan')], ['terms', tr('Terms and methods', 'Istilah dan metode')], ['citations', tr('Citations', 'Sitasi')]]} />
      {(tab === 'leads' || tab === 'terms') && <div className="controls"><Field label={tr('Domain', 'Domain')}><select value={domain} onChange={e => setDomain(e.target.value)}><option value="">{tr('All domains', 'Semua domain')}</option>{DOMAINS.map(d => <option key={d} value={d}>{x(domainInfo[d].name)}</option>)}</select></Field></div>}

      {tab === 'leads' && <>
        <p className="small muted">{tr(`${leads.length} candidates from fixed rules. They reflect what this library holds.`, `${leads.length} kandidat dari aturan tetap. Mencerminkan isi pustaka ini saja.`)}</p>
        {leads.length ? <ul className="leads">{leads.map((c, i) => <li key={i}><Link to={`/q/${byId.get(c.question)!.slug}`}>{x(byId.get(c.question)!.title)}</Link>{c.other && <Link to={`/q/${byId.get(c.other)!.slug}`}>{x(byId.get(c.other)!.title)}</Link>}<span className="small">{x(c.reason)}</span><Link className="small" to={`/builder?q=${c.question}`}>{tr('Draft a concept', 'Susun konsep')}</Link></li>)}</ul> : <Empty>{tr('No rule fires for this domain.', 'Tak ada aturan yang terpicu untuk domain ini.')}</Empty>}
      </>}

      {tab === 'trends' && <>
        <div className="controls">
          <Field label={tr('Topic', 'Topik')}><select value={series.question} onChange={e => setTopic(e.target.value)}>{topicTrends.map(t => <option key={t.question} value={t.question}>{t.query}</option>)}</select></Field>
          {yearSelect(from, setFrom, tr('From', 'Dari'))}{yearSelect(to, setTo, tr('To', 'Sampai'))}
        </div>
        <h2>“{series.query}”</h2>
        <LineChart label={series.query} x={years} yTitle={tr('Works per year', 'Karya per tahun')} series={[{ name: tr('Works', 'Karya'), values: sliceCounts(series.counts, win) }]} />
        <p>{g === null ? tr('Not enough years to compare.', 'Tahun belum cukup untuk dibandingkan.') : tr(`Change from ${win.from} to ${win.to}: ${g >= 0 ? '+' : ''}${Math.round(g * 100)}%.`, `Perubahan ${win.from} ke ${win.to}: ${g >= 0 ? '+' : ''}${Math.round(g * 100)}%.`)} <Link to={`/q/${byId.get(series.question)!.slug}`}>{tr('Open the question', 'Buka pertanyaannya')}</Link></p>
        <h3>{tr('All tracked topics together', 'Semua topik terpantau')}</h3>
        <LineChart label={tr('All topics', 'Semua topik')} x={years} series={[{ name: tr('Works', 'Karya'), values: aggregate(topicTrends, win).map(r => r.total) }]} />
        <p className="small muted">{tr(`${TREND_META.source} title and abstract matches, retrieved ${TREND_META.retrieved}. The 2025 jump across most topics is likely an index change, so the default range stops at 2024. Counts include off-topic matches.`, `Kecocokan judul dan abstrak ${TREND_META.source}, diambil ${TREND_META.retrieved}. Lonjakan 2025 di sebagian besar topik kemungkinan karena perubahan indeks, sehingga rentang bawaan berhenti di 2024. Hitungan memuat kecocokan yang tak relevan.`)}</p>
      </>}

      {tab === 'network' && <>
        <h2>{tr('Links between domains', 'Tautan antardomain')}</h2>
        <p className="small muted">{tr('Recorded relationships only. Tap a cell to read them.', 'Hanya hubungan tercatat. Ketuk sel untuk membacanya.')}</p>
        <Heat label={tr('Relationships between domains', 'Hubungan antardomain')} labels={DOMAINS.map(d => x(domainInfo[d].name))} short={DOMAINS.map(d => SHORT[d])} matrix={matrix} picked={cell} onPick={(i, j) => setCell([i, j])} />
        {cell && <><h3>{x(domainInfo[DOMAINS[cell[0]]].name)} × {x(domainInfo[DOMAINS[cell[1]]].name)}</h3>
          <ul className="rels">{edges.filter(e => { const a = byId.get(e.source)!.domain, b = byId.get(e.target)!.domain, i = DOMAINS[cell[0]], j = DOMAINS[cell[1]]; return (a === i && b === j) || (a === j && b === i); }).map((e, k) => <li key={k} className={e.status}><Link to={`/q/${byId.get(e.source)!.slug}`}>{x(byId.get(e.source)!.title)}</Link><span className="small">{x(e.explanation)}</span><Link to={`/q/${byId.get(e.target)!.slug}`}>{x(byId.get(e.target)!.title)}</Link></li>)}</ul></>}
        <h2>{tr('Topic clusters', 'Klaster topik')}</h2>
        <p className="small muted">{tr('Louvain community detection on the relationship graph. Clusters reflect which links were recorded.', 'Deteksi komunitas Louvain pada graf hubungan. Klaster mencerminkan tautan yang dicatat.')}</p>
        {!metrics ? <p role="status">{tr('Calculating…', 'Menghitung…')}</p> : <>
          <ul className="leads">{communities.slice(0, 8).map((c, i) => <li key={i}><b>{tr('Cluster', 'Klaster')} {i + 1} ({c.length})</b><span className="small">{c.map(id => x(byId.get(id)!.title)).join('; ')}</span></li>)}</ul>
          <h3>{tr('Most links', 'Tautan terbanyak')}</h3><Bars label="degree" format={v => `${v}`} items={top(metrics.degree)} />
          <h3>{tr('Most often on the shortest path between others', 'Paling sering di jalur terpendek antarsimpul')}</h3><Bars label="betweenness" format={v => v.toFixed(3)} items={top(metrics.betweenness)} />
          <p className="small muted">{tr(`${metrics.components.length} separate components. Centrality describes position in this graph, not scientific importance.`, `${metrics.components.length} komponen terpisah. Sentralitas menggambarkan posisi di graf ini, bukan kepentingan ilmiah.`)}</p>
          <SaveButton ghost label={tr('Network snapshot (JSON)', 'Cuplikan jaringan (JSON)')} filename="atlas-network.json" content={() => graphJson(questions, edges)} />
        </>}
      </>}

      {tab === 'terms' && <>
        <h2>{tr('Recurring keywords', 'Kata kunci berulang')}</h2>
        <Bars label={tr('Keyword frequency', 'Frekuensi kata kunci')} format={v => `${v}`} items={keywordCounts(pool).slice(0, 12).map(k => ({ name: k.k, value: k.n, note: k.domains.join(', ') }))} />
        <h3>{tr('Keywords that appear together', 'Kata kunci yang muncul bersama')}</h3>
        <DataTable head={[tr('Term', 'Istilah'), tr('With', 'Dengan'), tr('Questions', 'Pertanyaan')]} rows={cooccurrence(pool).slice(0, 25).map(c => [c.a, c.b, c.n])} />
        <h3>{tr('Method diversity', 'Keragaman metode')}</h3>
        <Bars label={tr('Questions per method', 'Pertanyaan per metode')} format={v => `${v}`} items={Object.entries(METHOD_LABEL).map(([k, l]) => ({ name: x(l), value: pool.filter(q => (q.methods as string[]).includes(k)).length })).filter(i => i.value).sort((a, b) => b.value - a.value)} />
        <h3>{tr('Kinds of unknown', 'Jenis ketidaktahuan')}</h3>
        <Bars label={tr('Questions per kind', 'Pertanyaan per jenis')} format={v => `${v}`} items={Object.entries(KIND_LABEL).map(([k, l]) => ({ name: x(l), value: pool.filter(q => (q.unknownKinds as string[]).includes(k)).length })).filter(i => i.value).sort((a, b) => b.value - a.value)} />
      </>}

      {tab === 'citations' && <>
        <h2>{tr('Most cited sources in this library', 'Sumber paling banyak disitasi di pustaka ini')}</h2>
        <p className="small muted">{tr('Counts from Crossref at retrieval. They measure attention, not correctness, and favour older work. No reference-to-reference citation graph was collected.', 'Hitungan Crossref saat diambil. Mengukur perhatian, bukan kebenaran, dan memihak karya lama. Graf sitasi antar-rujukan tidak dikumpulkan.')}</p>
        <Bars label={tr('Citation counts', 'Jumlah sitasi')} format={v => v.toLocaleString('en')} items={cited.map(p => ({ name: `${p.authors.split(',')[0]} ${p.year}: ${p.title}`, value: p.citedBy! }))} />
      </>}
    </>
  );
}
