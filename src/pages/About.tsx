import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { questions, edges, publications, datasets, DOMAINS, STATUSES, domainInfo } from '../data';
import { STAGES, timelines } from '../data/timelines';
import { useLang, STATUS_META, CLASS_INFO, KIND_LABEL, KIND_INFO, EDGE_LABEL, EDGE_STATUS } from '../i18n';
import { PageHead, Field, Refs, PubItem, Glyph, ClassTag, Empty, Segmented, SaveButton } from '../components/ui';
import { bibtex } from '../lib/export';

export function Timelines() {
  const { tr, x } = useLang();
  const [id, setId] = useState(timelines[0].id);
  const t = timelines.find(v => v.id === id)!;
  return (
    <>
      <PageHead title={tr('From unknown to known', 'Dari tak diketahui menjadi diketahui')}>{tr('How six questions moved. History was messier than any seven-step line.', 'Bagaimana enam pertanyaan bergerak. Sejarah lebih berantakan daripada garis tujuh tahap.')}</PageHead>
      <Segmented label={tr('Story', 'Kisah')} value={id} onChange={setId} options={timelines.map(v => [v.id, x(v.title)])} />
      <ol className="timeline">{t.steps.map((s, i) => (
        <li key={i} className={i === t.steps.length - 1 ? 'open' : undefined}>
          <span className="small muted">{x(STAGES[i])}</span>
          <b className="num">{s.when === 'Today' ? tr('Today', 'Kini') : s.when}</b>
          <p>{x(s.text)}</p>
          <Refs ids={s.refs} />
        </li>
      ))}</ol>
      <p className="note">{tr('Steps without a citation are general historical background from the curator and were not checked against a source for this atlas.', 'Tahap tanpa sitasi adalah latar sejarah umum dari kurator dan tidak dicek terhadap sumber khusus untuk atlas ini.')}</p>
    </>
  );
}

export function Methodology() {
  const { tr, x } = useLang();
  const full = questions.filter(q => q.tier === 'flagship').length;
  return (
    <>
      <PageHead title={tr('Scientific methodology', 'Metodologi ilmiah')}>{tr('How entries were made, what the labels mean, and where to distrust them.', 'Bagaimana entri dibuat, arti labelnya, dan di mana Anda patut curiga.')}</PageHead>
      <section><h2>{tr('Who wrote this', 'Siapa penulisnya')}</h2>
        <p>{tr('An AI model (Claude, made by Anthropic) drafted and curated the content on 2026-12-31. References were checked to exist, mostly through Crossref metadata. Nobody with domain expertise has reviewed the entries, and checking that a paper exists is not the same as checking that every sentence matches it. Read the source before relying on a claim.', 'Model AI (Claude, buatan Anthropic) menyusun dan mengurasi isinya pada 2026-12-31. Keberadaan referensi diperiksa, sebagian besar lewat metadata Crossref. Belum ada pakar bidang yang meninjau entri, dan memastikan sebuah makalah ada tidak sama dengan memastikan tiap kalimat sesuai dengannya. Baca sumbernya sebelum mengandalkan klaim.')}</p></section>
      <section><h2>{tr('Two depths of entry', 'Dua kedalaman entri')}</h2>
        <p>{tr(`${full} questions have a full entry with findings, gaps, hypotheses, evidence and references. The other ${questions.length - full} are candidates: a formulation and first-pass tags, clearly marked unreviewed. A few candidates had only their status checked.`, `${full} pertanyaan punya entri lengkap berisi temuan, celah, hipotesis, bukti, dan referensi. ${questions.length - full} lainnya kandidat: rumusan dan label awal, ditandai jelas belum ditinjau. Beberapa kandidat hanya diperiksa statusnya.`)}</p></section>
      <section><h2>{tr('Status labels', 'Label status')}</h2>
        <p>{tr('A question can carry several. No percentage of “how much is known” is given, because nothing could justify one.', 'Satu pertanyaan bisa punya beberapa. Tidak ada persentase “seberapa banyak diketahui” karena tak ada dasar yang membenarkannya.')}</p>
        <ul className="statuskey">{STATUSES.map(s => <li key={s}><Glyph status={s} size={14} /><b>{x(STATUS_META[s].label)}</b><span>{x(STATUS_META[s].meaning)}</span></li>)}</ul></section>
      <section><h2>{tr('Evidence classes', 'Kelas bukti')}</h2>
        <ul className="claims">{(Object.keys(CLASS_INFO) as (keyof typeof CLASS_INFO)[]).map(c => <li key={c}><ClassTag cls={c} /><div><b>{x(CLASS_INFO[c].label)}</b><p>{x(CLASS_INFO[c].why)}</p></div></li>)}</ul></section>
      <section><h2>{tr('Kinds of unknown', 'Jenis ketidaktahuan')}</h2>
        <dl className="facts">{(Object.keys(KIND_LABEL) as (keyof typeof KIND_LABEL)[]).map(k => <div key={k}><dt>{x(KIND_LABEL[k])}</dt><dd>{x(KIND_INFO[k].what)}</dd></div>)}</dl></section>
      <section><h2>{tr('Relationships and graph measures', 'Hubungan dan ukuran graf')}</h2>
        <p>{tr(`${edges.length} directed relationships were written by the curator, each with an explanation and an evidence state: ${Object.values(EDGE_STATUS).map(x).join(', ').toLowerCase()}. Types: ${Object.values(EDGE_LABEL).map(x).join(', ').toLowerCase()}.`, `${edges.length} hubungan berarah ditulis kurator, masing-masing dengan penjelasan dan status bukti: ${Object.values(EDGE_STATUS).map(x).join(', ').toLowerCase()}. Jenis: ${Object.values(EDGE_LABEL).map(x).join(', ').toLowerCase()}.`)}</p>
        <p>{tr('Degree counts links. Betweenness counts how often a node lies on shortest paths. Louvain groups densely linked nodes. Parallel links are merged and direction is ignored for these measures. None of them measures scientific importance.', 'Derajat menghitung tautan. Betweenness menghitung seberapa sering simpul berada di jalur terpendek. Louvain mengelompokkan simpul yang rapat. Tautan ganda digabung dan arah diabaikan. Tak satu pun mengukur kepentingan ilmiah.')}</p>
        <p>{tr('In the galaxy, position follows domain and links, colour shows the first status, size grows with the number of linked sources, and brightness with evidence coverage.', 'Di galaksi, posisi mengikuti domain dan tautan, warna menunjukkan status pertama, ukuran mengikuti jumlah sumber tertaut, dan kecerahan mengikuti cakupan bukti.')}</p></section>
      <section><h2>{tr('Content review guidelines', 'Pedoman tinjauan isi')}</h2>
        <ol>
          <li>{tr('Check the formulation against an authoritative statement of the question.', 'Cek rumusan terhadap pernyataan otoritatif pertanyaannya.')}</li>
          <li>{tr('Read each cited source; match every finding to what it actually says.', 'Baca tiap sumber; cocokkan tiap temuan dengan isinya.')}</li>
          <li>{tr('Look for retractions, corrections and newer contrary results.', 'Cari retraksi, koreksi, dan hasil baru yang bertentangan.')}</li>
          <li>{tr('Record a new dated status entry; never overwrite history.', 'Catat entri status baru bertanggal; jangan menimpa riwayat.')}</li>
          <li>{tr('Mark preprints and announcements as such until peer reviewed.', 'Tandai pracetak dan pengumuman apa adanya sampai ditelaah sejawat.')}</li>
        </ol></section>
    </>
  );
}

interface Hit { doi: string; title: string; year?: number; venue?: string }

export function Sources() {
  const { tr } = useLang();
  const [params] = useSearchParams();
  const ref = params.get('ref');
  const [text, setText] = useState('');
  const [term, setTerm] = useState('');
  const [live, setLive] = useState<{ state: 'idle' | 'loading' | 'error' | 'done'; hits: Hit[] }>({ state: 'idle', hits: [] });
  const sandboxed = 'claude' in globalThis;
  useEffect(() => { if (ref) document.getElementById(`ref-${ref}`)?.scrollIntoView({ block: 'center' }); }, [ref]);
  const list = publications.filter(p => !text || `${p.title} ${p.authors} ${p.venue} ${p.year} ${p.doi ?? ''}`.toLowerCase().includes(text.toLowerCase())).sort((a, b) => a.authors.localeCompare(b.authors));
  const search = async () => {
    if (!term.trim()) return;
    setLive({ state: 'loading', hits: [] });
    try {
      const r = await fetch(`https://api.crossref.org/works?rows=8&select=DOI,title,issued,container-title&query=${encodeURIComponent(term)}`, { signal: AbortSignal.timeout(10000) });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      setLive({ state: 'done', hits: (j.message.items as { DOI: string; title?: string[]; issued?: { 'date-parts': number[][] }; 'container-title'?: string[] }[]).map(i => ({ doi: i.DOI, title: i.title?.[0] ?? i.DOI, year: i.issued?.['date-parts']?.[0]?.[0], venue: i['container-title']?.[0] })) });
    } catch { setLive({ state: 'error', hits: [] }); }
  };
  return (
    <>
      <PageHead title={tr('Sources', 'Sumber')}>{tr(`${publications.length} sources and ${datasets.length} datasets, with how and when each was checked.`, `${publications.length} sumber dan ${datasets.length} set data, beserta cara dan waktu pemeriksaannya.`)}</PageHead>
      <section>
        <h2>{tr('Live literature search', 'Pencarian literatur langsung')}</h2>
        {sandboxed ? <p className="note">{tr('This private preview cannot reach outside services, so live search is off here. It works when the app is hosted or run locally.', 'Pratinjau privat ini tidak bisa menjangkau layanan luar, jadi pencarian langsung dimatikan. Fitur ini berjalan bila aplikasi di-hosting atau dijalankan lokal.')}</p> : <>
          <form className="controls" onSubmit={e => { e.preventDefault(); void search(); }}><Field label={tr('Search Crossref', 'Cari di Crossref')}><input type="search" value={term} onChange={e => setTerm(e.target.value)} /></Field><button type="submit" className="btn">{tr('Search', 'Cari')}</button></form>
          <p role="status">{live.state === 'loading' ? tr('Searching…', 'Mencari…') : live.state === 'error' ? tr('Crossref did not answer. Check your connection and try again; the library below still works.', 'Crossref tidak menjawab. Periksa koneksi lalu coba lagi; pustaka di bawah tetap berfungsi.') : live.state === 'done' && !live.hits.length ? tr('No results.', 'Tak ada hasil.') : ''}</p>
          {live.hits.length > 0 && <><p className="small muted">{tr('Raw results, not reviewed and not part of the atlas.', 'Hasil mentah, belum ditinjau dan bukan bagian atlas.')}</p><ul className="pubs">{live.hits.map(h => <li className="pub" key={h.doi}><a href={`https://doi.org/${h.doi}`} target="_blank" rel="noreferrer">{h.title}</a><span>{h.venue} {h.year}</span></li>)}</ul></>}
        </>}
      </section>
      <section>
        <h2>{tr('Library', 'Pustaka')}</h2>
        <div className="controls"><Field label={tr('Filter', 'Saring')}><input type="search" value={text} onChange={e => setText(e.target.value)} /></Field></div>
        <SaveButton ghost label="BibTeX" filename="atlas-sources.bib" content={() => bibtex(list)} />
        {list.length ? <ul className="pubs">{list.map(p => <PubItem key={p.id} p={p} highlight={p.id === ref} />)}</ul> : <Empty>{tr('No source matches.', 'Tak ada sumber yang cocok.')}</Empty>}
      </section>
      <section>
        <h2>{tr('Licences and data notes', 'Lisensi dan catatan data')}</h2>
        <ul>
          <li>{tr('Coastlines and depth contours: Natural Earth, public domain.', 'Garis pantai dan kontur kedalaman: Natural Earth, domain publik.')}</li>
          <li>{tr('Exoplanet plot: Open Exoplanet Catalogue tables (MIT, as stated by the repository).', 'Plot eksoplanet: tabel Open Exoplanet Catalogue (MIT, menurut repositori).')}</li>
          <li>{tr('Publication trends: OpenAlex counts (CC0).', 'Tren publikasi: hitungan OpenAlex (CC0).')}</li>
          <li>{tr('Fonts: Space Grotesk, Inter and JetBrains Mono, SIL Open Font License.', 'Font: Space Grotesk, Inter, dan JetBrains Mono, SIL Open Font License.')}</li>
          <li>{tr('Papers are linked, not reproduced.', 'Makalah hanya ditautkan, tidak disalin.')}</li>
        </ul>
        <p><Link to="/datasets">{tr('Dataset details', 'Rincian set data')}</Link></p>
      </section>
    </>
  );
}

export function About() {
  const { tr, x } = useLang();
  return (
    <>
      <PageHead title={tr('About', 'Tentang')}>{tr('Mapping the boundaries of human knowledge.', 'Memetakan batas pengetahuan manusia.')}</PageHead>
      <p>{tr('Atlas of the Unknown is a place to explore questions that are still open: what has been found, where it stops, and what might move it.', 'Atlas of the Unknown adalah tempat menjelajahi pertanyaan yang masih terbuka: apa yang sudah ditemukan, di mana batasnya, dan apa yang mungkin menggerakkannya.')}</p>
      <p>{tr('It works without an account, a server or a paid AI service. Your collection stays in your browser.', 'Berjalan tanpa akun, server, atau layanan AI berbayar. Koleksi Anda tetap di peramban.')}</p>
      <ul>{DOMAINS.map(d => <li key={d}><Link to={`/questions?domain=${d}`}>{x(domainInfo[d].name)}</Link></li>)}</ul>
      <p className="closing">{tr('The greatest discoveries are still questions.', 'Penemuan terbesar masih berupa pertanyaan.')}</p>
    </>
  );
}
