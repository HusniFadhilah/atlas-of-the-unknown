import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { questions, domainInfo, DOMAINS, STATUSES, UNKNOWN_KINDS, BARRIERS, METHODS, edges } from '../data';
import { useLang, STATUS_META, KIND_LABEL, KIND_INFO, BARRIER_LABEL, METHOD_LABEL } from '../i18n';
import { PageHead, Field, QuestionRow, Empty, Segmented, Glyph } from '../components/ui';
import { Bars } from '../components/Charts';
import { filterQuestions } from './Galaxy';

export function Domains() {
  const { tr, x } = useLang();
  return (
    <>
      <PageHead title={tr('Explore domains', 'Jelajahi domain')}>{tr('Ten regions, ten questions each. The counts show how far review has got.', 'Sepuluh wilayah, masing-masing sepuluh pertanyaan. Angkanya menunjukkan sejauh mana tinjauan berjalan.')}</PageHead>
      {DOMAINS.map(d => {
        const qs = questions.filter(q => q.domain === d);
        const cross = edges.filter(e => { const a = qs.some(q => q.id === e.source), b = qs.some(q => q.id === e.target); return a !== b; }).length;
        return (
          <section key={d} className="domain-block">
            <h2><Link to={`/questions?domain=${d}`}>{x(domainInfo[d].name)}</Link></h2>
            <p>{x(domainInfo[d].blurb)}</p>
            <p className="small muted">{tr(`${qs.length} questions, ${qs.filter(q => q.tier === 'flagship').length} fully reviewed, ${cross} links to other domains.`, `${qs.length} pertanyaan, ${qs.filter(q => q.tier === 'flagship').length} ditinjau lengkap, ${cross} tautan ke domain lain.`)} <Link to={`/galaxy?domain=${d}`}>{tr('See it in the galaxy', 'Lihat di galaksi')}</Link></p>
            <ul className="qlist">{qs.filter(q => q.tier === 'flagship').map(q => <QuestionRow key={q.id} q={q} />)}</ul>
          </section>
        );
      })}
    </>
  );
}

export function Questions() {
  const { tr, x, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const get = (k: string) => params.get(k) ?? '';
  const set = (k: string, v: string) => setParams(p => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true });
  const list = filterQuestions(questions, { domain: get('domain'), status: get('status'), tier: get('tier'), text: get('text') }, lang)
    .sort((a, b) => Number(b.tier === 'flagship') - Number(a.tier === 'flagship') || a.n - b.n);
  return (
    <>
      <PageHead title={tr('Question explorer', 'Penjelajah pertanyaan')}>{tr('Search and filter every question. Fully reviewed entries come first.', 'Cari dan saring semua pertanyaan. Entri yang ditinjau lengkap tampil lebih dulu.')}</PageHead>
      <div className="controls">
        <Field label={tr('Search', 'Cari')}><input type="search" value={get('text')} onChange={e => set('text', e.target.value)} placeholder={tr('Word or topic', 'Kata atau topik')} /></Field>
        <Field label={tr('Domain', 'Domain')}><select value={get('domain')} onChange={e => set('domain', e.target.value)}><option value="">{tr('All domains', 'Semua domain')}</option>{DOMAINS.map(d => <option key={d} value={d}>{x(domainInfo[d].name)}</option>)}</select></Field>
        <Field label={tr('Status', 'Status')}><select value={get('status')} onChange={e => set('status', e.target.value)}><option value="">{tr('Any status', 'Semua status')}</option>{STATUSES.filter(s => questions.some(q => q.statuses.includes(s))).map(s => <option key={s} value={s}>{x(STATUS_META[s].label)}</option>)}</select></Field>
        <Field label={tr('Review depth', 'Kedalaman tinjauan')}><select value={get('tier')} onChange={e => set('tier', e.target.value)}><option value="">{tr('All entries', 'Semua entri')}</option><option value="flagship">{tr('Full review', 'Tinjauan lengkap')}</option><option value="candidate">{tr('Candidates', 'Kandidat')}</option></select></Field>
      </div>
      <p className="small muted" role="status">{tr(`${list.length} of ${questions.length} questions`, `${list.length} dari ${questions.length} pertanyaan`)}</p>
      {list.length ? <ul className="qlist">{list.map(q => <QuestionRow key={q.id} q={q} />)}</ul>
        : <><Empty>{tr('Nothing matches these filters.', 'Tak ada yang cocok dengan saringan ini.')}</Empty><button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>{tr('Clear filters', 'Hapus saringan')}</button></>}
    </>
  );
}

export function UnknownMap() {
  const { tr, x } = useLang();
  const [by, setBy] = useState<'kind' | 'barrier' | 'method'>('kind');
  const [params, setParams] = useSearchParams();
  const [domain, setDomain] = useState('');
  const keys: readonly string[] = by === 'kind' ? UNKNOWN_KINDS : by === 'barrier' ? BARRIERS : METHODS;
  const label = (k: string) => x(by === 'kind' ? KIND_LABEL[k as keyof typeof KIND_LABEL] : by === 'barrier' ? BARRIER_LABEL[k as keyof typeof BARRIER_LABEL] : METHOD_LABEL[k as keyof typeof METHOD_LABEL]);
  const has = (k: string) => (q: (typeof questions)[number]) => ((by === 'kind' ? q.unknownKinds : by === 'barrier' ? q.barrierTypes : q.methods) as string[]).includes(k);
  const pool = questions.filter(q => !domain || q.domain === domain);
  const key = keys.includes(params.get('k') ?? '') ? params.get('k')! : null;
  const chosen = key ? pool.filter(has(key)) : [];
  return (
    <>
      <PageHead title={tr('Unknown map', 'Peta ketidaktahuan')}>{tr('Not all unknowns are alike. Group the questions by what is missing, what blocks progress, or which methods they use.', 'Tidak semua ketidaktahuan sama. Kelompokkan pertanyaan menurut apa yang kurang, apa yang menghambat, atau metode apa yang dipakai.')}</PageHead>
      <Segmented label={tr('Group by', 'Kelompokkan menurut')} value={by} onChange={v => { setBy(v); setParams({}, { replace: true }); }} options={[['kind', tr('Kind of unknown', 'Jenis ketidaktahuan')], ['barrier', tr('Barrier', 'Hambatan')], ['method', tr('Method', 'Metode')]]} />
      <div className="controls"><Field label={tr('Domain', 'Domain')}><select value={domain} onChange={e => setDomain(e.target.value)}><option value="">{tr('All domains', 'Semua domain')}</option>{DOMAINS.map(d => <option key={d} value={d}>{x(domainInfo[d].name)}</option>)}</select></Field></div>
      <div className="tiles">
        {keys.map(k => (
          <button type="button" key={k} aria-pressed={key === k} onClick={() => setParams({ k }, { replace: true })}>
            <b>{label(k)}</b><span className="num">{pool.filter(has(k)).length}</span>
            {by === 'kind' && <small>{x(KIND_INFO[k as keyof typeof KIND_INFO].what)}</small>}
          </button>
        ))}
      </div>
      <p className="small muted">{tr('One question can appear under several headings. Tags on candidate entries are first-pass and unreviewed.', 'Satu pertanyaan bisa muncul di beberapa kelompok. Label entri kandidat masih tahap awal dan belum ditinjau.')}</p>
      {key ? (
        <section>
          <h2>{label(key)}</h2>
          {by === 'kind' && <p><b>{tr('Ways in', 'Cara masuk')}:</b> {x(KIND_INFO[key as keyof typeof KIND_INFO].strategy)}</p>}
          <h3>{tr('By domain', 'Menurut domain')}</h3>
          <Bars label={tr('Questions per domain', 'Pertanyaan per domain')} format={v => `${v}`} items={DOMAINS.map(d => ({ name: x(domainInfo[d].name), value: chosen.filter(q => q.domain === d).length })).filter(i => i.value)} />
          <ul className="qlist">{chosen.map(q => <QuestionRow key={q.id} q={q} />)}</ul>
        </section>
      ) : <Empty><Glyph status="unreviewed" /> {tr('Choose a heading above to list its questions.', 'Pilih satu kelompok di atas untuk melihat pertanyaannya.')}</Empty>}
    </>
  );
}
