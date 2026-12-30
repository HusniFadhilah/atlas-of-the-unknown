import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { bySlug, byId, edges, pubById, datasetById, domainInfo, linkedRefs, questions, type Question } from '../data';
import { useLang, STATUS_META, KIND_LABEL, BARRIER_LABEL, METHOD_LABEL, EDGE_LABEL, EDGE_STATUS, CLASS_INFO, RELATION_LABEL } from '../i18n';
import { StatusTag, ClassTag, Refs, PubItem, SaveButton, Segmented, Empty } from '../components/ui';
import Viz from '../components/Viz';
import EvidenceGraph from '../components/EvidenceGraph';
import ShareCard from '../components/ShareCard';
import { useLibrary } from '../lib/library';
import { bibtex, questionMarkdown } from '../lib/export';
import { citation } from '../lib/builder';

function Relations({ q }: { q: Question }) {
  const { x, tr } = useLang();
  const rel = edges.filter(e => e.source === q.id || e.target === q.id);
  return (
    <ul className="rels">{rel.map((e, i) => {
      const other = byId.get(e.source === q.id ? e.target : e.source)!;
      return (
        <li key={i} className={e.status}>
          <span className="small muted">{e.source === q.id ? `${tr('This question', 'Pertanyaan ini')}: ${x(EDGE_LABEL[e.type]).toLowerCase()}` : `${tr('The other question', 'Pertanyaan lain')} ${x(EDGE_LABEL[e.type]).toLowerCase()} ${tr('this one', 'pertanyaan ini')}`}</span>
          <Link to={`/q/${other.slug}`}>{x(other.title)}</Link>
          <span className="small">{x(e.explanation)}</span>
          <span className="small muted">{x(EDGE_STATUS[e.status])}. {x(domainInfo[other.domain].name)}</span>
          <Refs ids={e.refs} />
        </li>
      );
    })}</ul>
  );
}

function Helper({ q }: { q: Question }) {
  const { tr, x, lang } = useLang();
  const prompt = () => {
    const pubs = linkedRefs(q).map(id => pubById.get(id)!);
    const lines = [
      lang === 'en' ? 'Answer only from the record below. Keep evidence, hypothesis and speculation separate. Cite only the listed sources by their ID. Say so when the record does not contain the answer.' : 'Jawab hanya dari catatan di bawah. Pisahkan bukti, hipotesis, dan spekulasi. Sitasi hanya sumber tercantum dengan ID-nya. Katakan bila jawabannya tidak ada di catatan.',
      '', x(q.formulation), '',
      ...q.known.map(k => `[evidence ${k.cls}] ${x(k.text)} (${k.refs.join(', ')})`),
      ...q.hypotheses.map(h => `[hypothesis ${h.cls}] ${x(h.name)}: ${x(h.text)} (${h.refs.join(', ')})`),
      ...q.unknown.map(u => `[unknown] ${x(u.text)}`),
      '', ...pubs.map(p => `${p.id}: ${citation(p)}`),
    ];
    return lines.join('\n');
  };
  const [shown, setShown] = useState(false);
  return (
    <section id="helper">
      <h2>{tr('Ask an assistant, with guard rails', 'Tanya asisten, dengan pagar pengaman')}</h2>
      <p>{tr('This app has no built-in AI model, so nothing here is generated on the fly. You can copy a prompt containing only this record and its sources into an assistant you already use. Check what it says against the sources.', 'Aplikasi ini tidak memuat model AI, jadi tak ada teks yang dibuat mendadak. Anda bisa menyalin prompt berisi hanya catatan ini beserta sumbernya ke asisten yang biasa Anda pakai. Periksa jawabannya dengan sumber.')}</p>
      <p className="actions">
        <SaveButton label={tr('Save prompt (.txt)', 'Simpan prompt (.txt)')} filename={`atlas-${q.slug}-prompt.txt`} content={prompt} />
        <button type="button" className="btn ghost" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? tr('Hide prompt', 'Sembunyikan prompt') : tr('Show prompt to copy', 'Tampilkan prompt untuk disalin')}</button>
      </p>
      {shown && <textarea readOnly rows={10} value={prompt()} onFocus={e => e.currentTarget.select()} aria-label="prompt" />}
    </section>
  );
}

export default function QuestionPage() {
  const { slug } = useParams();
  const { tr, x, lang } = useLang();
  const { library, persistent, update } = useLibrary();
  const [relation, setRelation] = useState<'all' | 'supports' | 'challenges'>('all');
  const q = bySlug.get(slug ?? '');
  if (!q) return <><h1>{tr('Question not found', 'Pertanyaan tidak ditemukan')}</h1><p><Link to="/questions">{tr('Browse all questions', 'Lihat semua pertanyaan')}</Link></p></>;

  const saved = library.saved.includes(q.id);
  const pubs = linkedRefs(q).map(id => pubById.get(id)!).filter(Boolean);
  const full = q.tier === 'flagship';
  const statusText = q.statuses.map(s => x(STATUS_META[s].label)).join(', ');
  const sets = q.datasets.map(d => datasetById.get(d)!);
  const evidence = q.evidence.filter(e => relation === 'all' || (relation === 'challenges' ? e.relation === 'challenges' : e.relation !== 'challenges'));
  const sections: [string, string][] = full
    ? [['question', tr('The question', 'Pertanyaan')], ['known', tr('What we know', 'Yang diketahui')], ['unknown', tr('What we do not know', 'Yang belum diketahui')], ['hypotheses', tr('Hypotheses', 'Hipotesis')], ['evidence', tr('Evidence', 'Bukti')], ['barriers', tr('Barriers', 'Hambatan')], ['related', tr('Related', 'Terkait')], ['research', tr('Research', 'Riset')], ['references', tr('References', 'Referensi')]]
    : [];
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ block: 'start' });

  return (
    <article className="question">
      <p className="crumb"><Link to={`/questions?domain=${q.domain}`}>{x(domainInfo[q.domain].name)}</Link></p>
      <h1>{x(q.title)}</h1>
      <p>{q.statuses.map(s => <StatusTag key={s} status={s} />)}</p>
      <p className="actions">
        <button type="button" className="btn" aria-pressed={saved} onClick={() => update(l => ({ ...l, saved: saved ? l.saved.filter(i => i !== q.id) : [...l.saved, q.id] }))}>{saved ? tr('Saved to collection', 'Tersimpan di koleksi') : tr('Save to collection', 'Simpan ke koleksi')}</button>
        <Link className="btn ghost" to={`/builder?q=${q.id}`}>{tr('Build a research concept', 'Rancang konsep riset')}</Link>
        <Link className="btn ghost" to={`/galaxy?node=${q.id}`}>{tr('Show in galaxy', 'Lihat di galaksi')}</Link>
      </p>
      {full && <nav className="jump" aria-label={tr('Sections', 'Bagian')}>{sections.map(([id, label]) => <button type="button" key={id} onClick={() => jump(id)}>{label}</button>)}</nav>}

      <section id="question">
        <h2>{tr('The question', 'Pertanyaan')}</h2>
        <p className="formulation">{x(q.formulation)}</p>
        {q.plain && <p>{x(q.plain)}</p>}
        <div className="statusbox">
          <h3>{tr('Status and why', 'Status dan alasannya')}</h3>
          <p>{x(q.statusNote)}</p>
          <p className="small muted">{tr('Scope', 'Cakupan')}: {x(q.statusScope)}</p>
          <p className="small muted">{q.reviewed ? `${tr('AI-checked', 'Diperiksa AI')} ${q.reviewed}` : tr('Not reviewed', 'Belum ditinjau')}</p>
          <Refs ids={q.statusRefs} />
        </div>
        {q.viz && <Viz k={q.viz} />}
      </section>

      {!full && (
        <>
          <p className="note">{q.reviewed ? tr('Only the status of this entry was checked. It has no full evidence review.', 'Hanya status entri ini yang diperiksa. Belum ada tinjauan bukti lengkap.') : tr('This is a candidate question. The atlas has not collected its evidence or checked its sources, so no findings are shown.', 'Ini pertanyaan kandidat. Atlas belum mengumpulkan bukti atau memeriksa sumbernya, jadi tidak ada temuan yang ditampilkan.')}</p>
          <section>
            <h2>{tr('First-pass tags, unreviewed', 'Label awal, belum ditinjau')}</h2>
            <dl className="facts">
              <dt>{tr('Kinds of unknown', 'Jenis ketidaktahuan')}</dt><dd>{q.unknownKinds.map(k => x(KIND_LABEL[k])).join(', ')}</dd>
              <dt>{tr('Likely barriers', 'Kemungkinan hambatan')}</dt><dd>{q.barrierTypes.map(k => x(BARRIER_LABEL[k])).join(', ')}</dd>
              <dt>{tr('Methods', 'Metode')}</dt><dd>{q.methods.map(k => x(METHOD_LABEL[k])).join(', ')}</dd>
              <dt>{tr('Keywords', 'Kata kunci')}</dt><dd>{q.keywords.join(', ')}</dd>
            </dl>
            <p><a href={`https://openalex.org/works?search=${encodeURIComponent(q.title.en.replace(/\?$/, ''))}`} target="_blank" rel="noreferrer">{tr('Search the literature on OpenAlex', 'Cari literaturnya di OpenAlex')}</a></p>
          </section>
          <section><h2>{tr('Related questions', 'Pertanyaan terkait')}</h2><Relations q={q} /></section>
          {pubs.length > 0 && <section><h2>{tr('References', 'Referensi')}</h2><p className="small muted">{tr('Sources for the status and relationships of this entry.', 'Sumber untuk status dan hubungan entri ini.')}</p><ul className="pubs">{pubs.map(p => <PubItem key={p.id} p={p} />)}</ul></section>}
        </>
      )}

      {full && (
        <>
          <section><h2>{tr('Why it matters', 'Mengapa penting')}</h2><p>{x(q.matters!)}</p></section>
          <section id="known" className="shore">
            <h2>{tr('What we know', 'Yang kita ketahui')}</h2>
            <ul className="claims">{q.known.map((k, i) => <li key={i}><ClassTag cls={k.cls} /><div><p>{x(k.text)}</p><Refs ids={k.refs} /></div></li>)}</ul>
          </section>
          <section id="unknown" className="sea">
            <h2>{tr('What we do not know', 'Yang belum kita ketahui')}</h2>
            <ul className="claims">{q.unknown.map((u, i) => <li key={i}><div><p>{x(u.text)}</p><span className="small muted">{x(KIND_LABEL[u.kind])}</span></div></li>)}</ul>
          </section>
          <section id="hypotheses" className="sea">
            <h2>{tr('Current hypotheses', 'Hipotesis saat ini')}</h2>
            <ul className="claims">{q.hypotheses.map((h, i) => <li key={i} className={h.cls === 'E' ? 'spec' : undefined}><ClassTag cls={h.cls} /><div><h3>{x(h.name)}</h3><p>{x(h.text)}</p><Refs ids={h.refs} /></div></li>)}</ul>
          </section>
          <section id="evidence">
            <h2>{tr('Scientific evidence', 'Bukti ilmiah')}</h2>
            <Segmented label={tr('Filter evidence', 'Saring bukti')} value={relation} onChange={setRelation} options={[['all', tr('All', 'Semua')], ['supports', tr('Supporting and context', 'Mendukung dan konteks')], ['challenges', tr('Conflicting', 'Menentang')]]} />
            {evidence.length ? <ul className="claims">{evidence.map((e, i) => <li key={i}><ClassTag cls={e.cls} /><div><p className="small muted">{x(RELATION_LABEL[e.relation])}{e.hyp !== null ? `: ${x(q.hypotheses[e.hyp].name)}` : ''}</p><p>{x(e.text)}</p><Refs ids={e.refs} /></div></li>)}</ul>
              : <Empty>{tr('No conflicting evidence is recorded for this question. That reflects this atlas’s coverage, not a proof that none exists.', 'Tak ada bukti penentang yang tercatat untuk pertanyaan ini. Itu cerminan cakupan atlas, bukan bukti bahwa tidak ada.')}</Empty>}
            <details className="small"><summary>{tr('What the letters A to E mean', 'Arti huruf A sampai E')}</summary><ul>{Object.values(CLASS_INFO).map(c => <li key={c.label.en}><b>{x(c.label)}.</b> {x(c.why)}</li>)}</ul></details>
            <h3>{tr('Evidence graph', 'Graf bukti')}</h3>
            <EvidenceGraph q={q} />
          </section>
          <section id="barriers">
            <h2>{tr('Why it remains unresolved', 'Mengapa belum terjawab')}</h2>
            <dl className="facts">{q.barriers.map((b, i) => <div key={i}><dt>{x(BARRIER_LABEL[b.type])}</dt><dd>{x(b.text)}</dd></div>)}</dl>
            <h3>{tr('Limits of this entry', 'Batas entri ini')}</h3>
            <p>{x(q.limitations!)}</p>
          </section>
          <section><h2>{tr('What could resolve it', 'Apa yang dapat menuntaskannya')}</h2><ul>{q.resolve.map((r, i) => <li key={i}>{x(r)}</li>)}</ul></section>
          <section id="related"><h2>{tr('Related questions', 'Pertanyaan terkait')}</h2><Relations q={q} /></section>
          <section id="research">
            <h2>{tr('Research opportunities', 'Peluang riset')}</h2>
            <p className="small muted">{tr('Curator suggestions to check against current literature, not verified gaps.', 'Saran kurator yang perlu dicek terhadap literatur terkini, bukan celah terverifikasi.')}</p>
            <ul>{q.opportunities.map((r, i) => <li key={i}>{x(r)}</li>)}</ul>
            <h3>{tr('Datasets', 'Set data')}</h3>
            {sets.length ? <ul>{sets.map(d => <li key={d.id}><Link to={`/datasets?id=${d.id}`}>{d.name}</Link>. {x(d.description)} {(() => { const o = questions.filter(n => n.id !== q.id && n.datasets.includes(d.id)); return o.length ? <span className="small muted">{tr('Also used for', 'Juga dipakai untuk')}: {o.map(n => x(n.title)).join('; ')}</span> : null; })()}</li>)}</ul> : <Empty>{tr('No dataset is linked yet.', 'Belum ada set data tertaut.')}</Empty>}
          </section>
          <section id="references">
            <h2>{tr('References', 'Referensi')}</h2>
            <ul className="pubs">{pubs.map(p => <PubItem key={p.id} p={p} />)}</ul>
          </section>
          <section>
            <h2>{tr('Last reviewed', 'Tinjauan terakhir')}</h2>
            <ul>{q.history.map((h, i) => <li key={i}><span className="num">{h.date}</span>: {h.statuses.map(s => x(STATUS_META[s].label)).join(', ')}. {x(h.note)}</li>)}</ul>
          </section>
        </>
      )}

      <section>
        <h2>{tr('My notes', 'Catatan saya')}</h2>
        <textarea rows={4} aria-label={tr('My notes', 'Catatan saya')} value={library.notes[q.id] ?? ''} onChange={e => { const v = e.target.value; update(l => ({ ...l, notes: { ...l.notes, [q.id]: v } })); }} placeholder={tr('Ideas, doubts, things to read', 'Ide, keraguan, bacaan')} />
        <p className="small muted">{persistent ? tr('Kept in this browser only.', 'Disimpan di peramban ini saja.') : tr('This browser is not allowing storage, so notes last until you close the page. Export them to keep them.', 'Peramban ini tidak mengizinkan penyimpanan, jadi catatan hilang saat halaman ditutup. Ekspor untuk menyimpannya.')}</p>
      </section>

      <section>
        <h2>{tr('Export and share', 'Ekspor dan bagikan')}</h2>
        <p className="actions">
          <SaveButton label={tr('Summary (Markdown)', 'Ringkasan (Markdown)')} filename={`atlas-${q.slug}.md`} content={() => questionMarkdown(q, lang, statusText, pubs) + (library.notes[q.id] ? `\n## ${tr('My notes', 'Catatan saya')}\n\n${library.notes[q.id]}\n` : '')} />
          {pubs.length > 0 && <SaveButton ghost label={tr('Literature list (BibTeX)', 'Daftar pustaka (BibTeX)')} filename={`atlas-${q.slug}.bib`} content={() => bibtex(pubs)} />}
          {full && <SaveButton ghost label={tr('Evidence map (JSON)', 'Peta bukti (JSON)')} filename={`atlas-${q.slug}-evidence.json`} content={() => JSON.stringify({ question: q.id, reviewed: q.reviewed, hypotheses: q.hypotheses, evidence: q.evidence, linkOrigin: 'curator' }, null, 2)} />}
        </p>
        <ShareCard q={q} />
      </section>

      {full && <Helper q={q} />}
    </article>
  );
}
