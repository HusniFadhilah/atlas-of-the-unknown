import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { questions, byId, datasets, datasetById, publications, pubById, linkedRefs, domainInfo, DOMAINS } from '../data';
import { useLang } from '../i18n';
import { PageHead, Field, QuestionRow, Empty, Segmented, SaveButton, PubItem } from '../components/ui';
import { TEMPLATES, FIELDS, draft, type Concept, type Template, type Field as F } from '../lib/builder';
import { conceptMarkdown, datasetCsv, bibtex } from '../lib/export';
import { useLibrary } from '../lib/library';
import { parseLibrary, mergeLibrary, emptyLibrary } from '../lib/storage';
import { duplicateDatasets } from '../lib/gaps';

export function Datasets() {
  const { tr, x, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const only = params.get('id');
  const [text, setText] = useState('');
  const [domain, setDomain] = useState('');
  const dupes = new Set(duplicateDatasets(datasets).map(d => d.id));
  const list = datasets.filter(d => !dupes.has(d.id)
    && (!only || d.id === only)
    && (!domain || questions.some(q => q.domain === domain && q.datasets.includes(d.id)))
    && (!text || `${d.name} ${x(d.description)} ${d.source} ${x(d.coverage)}`.toLowerCase().includes(text.toLowerCase())));
  const how = { landing_page: tr('landing page read', 'halaman utama dibaca'), repository: tr('repository read', 'repositori dibaca'), api: tr('API queried', 'API dikueri') };
  return (
    <>
      <PageHead title={tr('Dataset discovery', 'Pencarian set data')}>{tr('Public datasets whose existence was checked. Licences and access rules can change; read the provider’s terms before use.', 'Set data publik yang keberadaannya sudah dicek. Lisensi dan aturan akses bisa berubah; baca ketentuan penyedia sebelum dipakai.')}</PageHead>
      <div className="controls">
        <Field label={tr('Search', 'Cari')}><input type="search" value={text} onChange={e => setText(e.target.value)} /></Field>
        <Field label={tr('Linked to domain', 'Terkait domain')}><select value={domain} onChange={e => setDomain(e.target.value)}><option value="">{tr('Any', 'Semua')}</option>{DOMAINS.map(d => <option key={d} value={d}>{x(domainInfo[d].name)}</option>)}</select></Field>
      </div>
      {only && <p><button type="button" className="btn ghost" onClick={() => setParams({}, { replace: true })}>{tr('Show all datasets', 'Tampilkan semua set data')}</button></p>}
      <p className="small muted" role="status">{tr(`${list.length} datasets`, `${list.length} set data`)}</p>
      {!list.length && <Empty>{tr('No dataset matches. Clear the search or choose another domain.', 'Tak ada set data yang cocok. Hapus pencarian atau pilih domain lain.')}</Empty>}
      <ul className="datasets">{list.map(d => {
        const used = questions.filter(q => q.datasets.includes(d.id));
        return (
          <li key={d.id}>
            <h2><a href={d.url} target="_blank" rel="noreferrer">{d.name}</a></h2>
            <p>{x(d.description)}</p>
            <dl className="facts">
              {([[tr('Source', 'Sumber'), d.source], [tr('Licence', 'Lisensi'), x(d.license)], [tr('Coverage', 'Cakupan'), x(d.coverage)], [tr('Period', 'Periode'), x(d.temporal)], [tr('Format', 'Format'), d.format], [tr('Access', 'Akses'), x(d.access)], [tr('Limitations', 'Keterbatasan'), x(d.limitations)], [tr('Uses', 'Kegunaan'), x(d.applications)]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <p className="small muted">{tr('Checked', 'Diperiksa')} {d.checked.date}: {how[d.checked.how]}.</p>
            {used.length > 0 && <p className="small">{tr('Questions', 'Pertanyaan')}: {used.map((q, i) => <span key={q.id}>{i ? '; ' : ''}<Link to={`/q/${q.slug}`}>{x(q.title)}</Link></span>)}</p>}
          </li>
        );
      })}</ul>
      <SaveButton label={tr('Export this list (CSV)', 'Ekspor daftar (CSV)')} filename="atlas-datasets.csv" content={() => datasetCsv(list, lang)} />
    </>
  );
}

function useLabels(): Record<F, string> {
  const { tr } = useLang();
  return {
    title: tr('Title', 'Judul'), background: tr('Background', 'Latar belakang'), problem: tr('Problem statement', 'Rumusan masalah'), motivation: tr('Motivation', 'Motivasi'),
    gap: tr('Research gap', 'Celah riset'), questions: tr('Research questions', 'Pertanyaan riset'), hypotheses: tr('Hypotheses', 'Hipotesis'), datasets: tr('Datasets', 'Set data'),
    methodology: tr('Methodology', 'Metodologi'), evaluation: tr('Evaluation', 'Evaluasi'), limitations: tr('Limitations', 'Keterbatasan'), references: tr('References', 'Referensi'),
  };
}

export function Builder() {
  const { tr, x, lang } = useLang();
  const labels = useLabels();
  const [params] = useSearchParams();
  const { library, persistent, update } = useLibrary();
  const [qid, setQid] = useState(() => (byId.has(params.get('q') ?? '') ? params.get('q')! : ''));
  const [template, setTemplate] = useState<Template>('master');
  const [concept, setConcept] = useState<Concept | null>(null);
  const [msg, setMsg] = useState('');
  const opened = params.get('c');
  useEffect(() => {
    const found = library.concepts.find(c => c.id === opened);
    if (found) { setConcept(found); setQid(found.questionId); setTemplate(found.template); }
  }, [opened, library.concepts]);

  const names: Record<Template, string> = { undergraduate: tr('Undergraduate thesis', 'Skripsi'), master: tr('Master’s thesis', 'Tesis magister'), doctoral: tr('Doctoral proposal', 'Proposal doktoral'), journal: tr('Journal article', 'Artikel jurnal'), computational: tr('Computational study', 'Studi komputasional') };
  const ordered = [...questions].sort((a, b) => Number(b.tier === 'flagship') - Number(a.tier === 'flagship') || a.n - b.n);
  const generate = () => {
    const q = byId.get(qid);
    if (!q) return;
    setConcept(draft(q, template, lang, linkedRefs(q).map(i => pubById.get(i)!), q.datasets.map(i => datasetById.get(i)!)));
    setMsg('');
  };
  const save = () => {
    if (!concept) return;
    const c = { ...concept, updated: new Date().toISOString() };
    update(l => ({ ...l, concepts: [...l.concepts.filter(k => k.id !== c.id), c] }));
    setConcept(c);
    setMsg(persistent ? tr('Concept saved to your collections.', 'Konsep tersimpan di koleksi.') : tr('Kept until you close the page. Export it to keep it.', 'Tersimpan sampai halaman ditutup. Ekspor agar tidak hilang.'));
  };
  const q = byId.get(qid);
  return (
    <>
      <PageHead title={tr('Research opportunity builder', 'Perancang peluang riset')}>{tr('Pick a question and a format. The draft is assembled by rules from the atlas record; you edit everything. Nothing is invented for you.', 'Pilih pertanyaan dan format. Draf dirakit aturan dari catatan atlas; semuanya bisa Anda sunting. Tak ada yang dikarang.')}</PageHead>
      <div className="controls">
        <Field label={tr('Question', 'Pertanyaan')}><select value={qid} onChange={e => setQid(e.target.value)}><option value="">{tr('Choose a question', 'Pilih pertanyaan')}</option>{ordered.map(o => <option key={o.id} value={o.id}>{o.tier === 'flagship' ? '★ ' : ''}{x(o.title)}</option>)}</select></Field>
        <Field label={tr('Template', 'Templat')}><select value={template} onChange={e => setTemplate(e.target.value as Template)}>{TEMPLATES.map(t => <option key={t} value={t}>{names[t]}</option>)}</select></Field>
      </div>
      <p><button type="button" className="btn" onClick={generate} disabled={!qid}>{tr('Create draft', 'Buat draf')}</button></p>
      {q && q.tier !== 'flagship' && <p className="note">{tr('This question has no full review, so most sections will start as blanks to complete. ★ marks fully reviewed questions.', 'Pertanyaan ini belum ditinjau lengkap, jadi sebagian besar bagian kosong untuk diisi. ★ menandai yang ditinjau lengkap.')}</p>}
      {concept && (
        <form className="concept" onSubmit={e => { e.preventDefault(); save(); }}>
          {FIELDS.map(f => <Field key={f} label={labels[f]}>{f === 'title'
            ? <input value={concept[f]} onChange={e => setConcept({ ...concept, [f]: e.target.value })} />
            : <textarea rows={Math.min(10, Math.max(3, Math.ceil(concept[f].length / 55)))} value={concept[f]} onChange={e => setConcept({ ...concept, [f]: e.target.value })} />}</Field>)}
          <p className="actions">
            <button type="submit" className="btn">{tr('Save concept', 'Simpan konsep')}</button>
            <SaveButton ghost label={tr('Export Markdown', 'Ekspor Markdown')} filename={`concept-${concept.questionId}.md`} content={() => conceptMarkdown(concept, labels)} />
            <SaveButton ghost label={tr('Export JSON', 'Ekspor JSON')} filename={`concept-${concept.questionId}.json`} content={() => JSON.stringify(concept, null, 2)} />
          </p>
          <p role="status" className="small">{msg}</p>
        </form>
      )}
    </>
  );
}

export function Collections() {
  const { tr } = useLang();
  const labels = useLabels();
  const { library, persistent, ready, update } = useLibrary();
  const [tab, setTab] = useState<'questions' | 'concepts' | 'literature'>('questions');
  const [msg, setMsg] = useState('');
  const [armed, setArmed] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const saved = library.saved.map(i => byId.get(i)).filter(q => !!q);
  const noted = Object.keys(library.notes).filter(k => library.notes[k] && !library.saved.includes(k)).map(i => byId.get(i)).filter(q => !!q);
  const lit = [...new Set(saved.flatMap(linkedRefs))].map(i => pubById.get(i)).filter(p => !!p);
  const importFile = async (f?: File) => {
    if (!f) return;
    const parsed = parseLibrary(await f.text());
    if (!parsed) { setMsg(tr('That file is not an atlas collection export.', 'Berkas itu bukan ekspor koleksi atlas.')); return; }
    update(l => mergeLibrary(l, parsed));
    setMsg(tr('Imported and merged.', 'Diimpor dan digabung.'));
  };
  return (
    <>
      <PageHead title={tr('My research collections', 'Koleksi riset saya')}>{persistent ? tr('Stored only in this browser. Export to move it elsewhere.', 'Disimpan hanya di peramban ini. Ekspor untuk memindahkannya.') : tr('This browser is not allowing storage. Export before you close the page.', 'Peramban ini tidak mengizinkan penyimpanan. Ekspor sebelum menutup halaman.')}</PageHead>
      {!ready && <p role="status">{tr('Loading…', 'Memuat…')}</p>}
      <Segmented label={tr('Show', 'Tampilkan')} value={tab} onChange={setTab} options={[['questions', `${tr('Questions', 'Pertanyaan')} (${saved.length})`], ['concepts', `${tr('Concepts', 'Konsep')} (${library.concepts.length})`], ['literature', `${tr('Literature', 'Pustaka')} (${lit.length})`]]} />
      {tab === 'questions' && <>
        {saved.length ? <ul className="qlist">{saved.map(q => <QuestionRow key={q.id} q={q} extra={<>{library.notes[q.id] && <p className="small note">{library.notes[q.id]}</p>}<button type="button" className="btn ghost small" onClick={() => update(l => ({ ...l, saved: l.saved.filter(i => i !== q.id) }))}>{tr('Remove', 'Hapus')}</button></>} />)}</ul>
          : <Empty>{tr('Nothing saved yet. Open a question and choose “Save to collection”.', 'Belum ada. Buka sebuah pertanyaan dan pilih “Simpan ke koleksi”.')} <Link to="/questions">{tr('Browse questions', 'Lihat pertanyaan')}</Link></Empty>}
        {noted.length > 0 && <><h2>{tr('Notes on unsaved questions', 'Catatan pada pertanyaan yang belum disimpan')}</h2><ul className="qlist">{noted.map(q => <QuestionRow key={q.id} q={q} extra={<p className="small note">{library.notes[q.id]}</p>} />)}</ul></>}
      </>}
      {tab === 'concepts' && (library.concepts.length ? <ul className="leads">{library.concepts.map(c => <li key={c.id}><Link to={`/builder?c=${c.id}`}>{c.title}</Link><span className="small muted">{c.updated.slice(0, 10)}</span>
        <span className="actions"><SaveButton ghost label="Markdown" filename={`concept-${c.questionId}.md`} content={() => conceptMarkdown(c, labels)} /><button type="button" className="btn ghost" onClick={() => update(l => ({ ...l, concepts: l.concepts.filter(k => k.id !== c.id) }))}>{tr('Delete', 'Hapus')}</button></span></li>)}</ul>
        : <Empty>{tr('No saved concepts.', 'Belum ada konsep tersimpan.')} <Link to="/builder">{tr('Build one', 'Buat satu')}</Link></Empty>)}
      {tab === 'literature' && (lit.length ? <><SaveButton ghost label="BibTeX" filename="atlas-collection.bib" content={() => bibtex(lit)} /><ul className="pubs">{lit.map(p => <PubItem key={p.id} p={p} />)}</ul></> : <Empty>{tr('Saved questions with references will list them here.', 'Referensi dari pertanyaan tersimpan akan muncul di sini.')}</Empty>)}
      <h2>{tr('Move or clear', 'Pindahkan atau hapus')}</h2>
      <p className="actions">
        <SaveButton label={tr('Export collection (JSON)', 'Ekspor koleksi (JSON)')} filename="atlas-collection.json" content={() => JSON.stringify(library, null, 2)} />
        <button type="button" className="btn ghost" onClick={() => file.current?.click()}>{tr('Import collection', 'Impor koleksi')}</button>
        <input ref={file} type="file" accept="application/json,.json" hidden aria-label={tr('Collection file', 'Berkas koleksi')} onChange={e => { void importFile(e.target.files?.[0]); e.target.value = ''; }} />
        <button type="button" className="btn ghost" onClick={() => { if (armed) { update(() => emptyLibrary()); setArmed(false); setMsg(tr('Collection cleared.', 'Koleksi dikosongkan.')); } else setArmed(true); }}>{armed ? tr('Tap again to clear everything', 'Ketuk lagi untuk menghapus semua') : tr('Clear collection', 'Kosongkan koleksi')}</button>
      </p>
      <p role="status" className="small">{msg}</p>
      <p className="small muted">{tr(`The library holds ${publications.length} sources in total.`, `Pustaka memuat ${publications.length} sumber.`)}</p>
    </>
  );
}
