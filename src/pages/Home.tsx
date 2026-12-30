import { Link, useNavigate } from 'react-router';
import { questions, edges, publications, domainInfo, DOMAINS, bySlug } from '../data';
import { useLang } from '../i18n';
import MapView from '../components/MapView';
import { QuestionRow } from '../components/ui';

export default function Home() {
  const { tr, x } = useLang();
  const go = useNavigate();
  const flagships = questions.filter(q => q.tier === 'flagship');
  const start = ['dark-matter', 'origin-of-life', 'riemann-hypothesis', 'deep-ocean-biodiversity', 'consciousness'].map(s => bySlug.get(s)).filter(q => !!q);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>{tr('Mapping the boundaries of human knowledge.', 'Memetakan batas pengetahuan manusia.')}</h1>
          <p>{tr(`Travel through ${questions.length} unanswered questions. See what is established, where the evidence stops, and what might be tried next.`, `Jelajahi ${questions.length} pertanyaan yang belum terjawab. Lihat apa yang sudah mapan, di mana bukti berhenti, dan apa yang bisa dicoba berikutnya.`)}</p>
          <p className="actions">
            <Link className="btn" to="/galaxy">{tr('Explore the galaxy', 'Jelajahi galaksi')}</Link>
            <Link className="btn ghost" to="/questions">{tr('Search questions', 'Cari pertanyaan')}</Link>
          </p>
        </div>
        <MapView ambient nodes={questions} edges={edges} selected={null} onSelect={id => go(`/q/${questions.find(q => q.id === id)!.slug}`)} />
        <p className="small muted hero-note">{tr('Each point is a question and each line a recorded relationship. Tap a point to open it.', 'Tiap titik adalah pertanyaan dan tiap garis adalah hubungan tercatat. Ketuk titik untuk membukanya.')}</p>
      </section>

      <section>
        <h2>{tr('Start at a frontier', 'Mulai dari satu garis depan')}</h2>
        <ul className="qlist">{start.map(q => <QuestionRow key={q.id} q={q} />)}</ul>
      </section>

      <section>
        <h2>{tr('Ten regions of the atlas', 'Sepuluh wilayah atlas')}</h2>
        <ul className="regions">
          {DOMAINS.map(d => <li key={d}><Link to={`/questions?domain=${d}`}>{x(domainInfo[d].name)}</Link><span>{x(domainInfo[d].blurb)}</span></li>)}
        </ul>
      </section>

      <section className="honesty">
        <h2>{tr('How far to trust this atlas', 'Seberapa jauh atlas ini bisa dipercaya')}</h2>
        <ul>
          <li className="solid">{tr(`${flagships.length} questions have a full, sourced review drawing on a library of ${publications.length} references.`, `${flagships.length} pertanyaan punya tinjauan lengkap bersumber dari pustaka ${publications.length} referensi.`)}</li>
          <li className="dashed">{tr(`${questions.filter(q => !q.reviewed).length} are candidate questions that have not been reviewed, and are labelled so.`, `${questions.filter(q => !q.reviewed).length} adalah pertanyaan kandidat yang belum ditinjau dan diberi label demikian.`)}</li>
          <li className="dotted">{tr('The curation was done with AI assistance and has not been peer reviewed. Check the sources before relying on anything.', 'Kurasi dikerjakan dengan bantuan AI dan belum ditelaah sejawat. Periksa sumbernya sebelum mengandalkan apa pun.')} <Link to="/methodology">{tr('Read the method', 'Baca metodenya')}</Link></li>
        </ul>
      </section>
    </>
  );
}
