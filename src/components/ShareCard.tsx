import { useEffect, useRef, useState } from 'react';
import type { Question } from '../data/schema';
import { domainInfo, pubById } from '../data';
import { useLang, STATUS_META } from '../i18n';
import { drawCard, SIZES } from '../lib/sharecard';
import { saveFile } from '../lib/export';
import { Segmented } from './ui';

export default function ShareCard({ q }: { q: Question }) {
  const { tr, x } = useLang();
  const [size, setSize] = useState<keyof typeof SIZES>('square');
  const [msg, setMsg] = useState('');
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    const draw = () => {
      if (!live || !ref.current) return;
      drawCard(ref.current, {
        question: x(q.title), domain: x(domainInfo[q.domain].name), status: x(STATUS_META[q.statuses[0]].label),
        unknownLabel: tr('What we do not know', 'Yang belum diketahui'),
        unknown: q.unknown[0] ? x(q.unknown[0].text) : tr('This candidate question has not been reviewed yet.', 'Pertanyaan kandidat ini belum ditinjau.'),
        refsLabel: q.statusRefs.length ? tr('Sources', 'Sumber') : '',
        refs: q.statusRefs.map(r => pubById.get(r)!).map(p => `${p.authors.split(',')[0]} (${p.year}). ${p.venue}. ${p.doi ?? p.url}`),
        brand: 'Atlas of the Unknown',
        reviewed: q.reviewed ? `${tr('Reviewed', 'Ditinjau')} ${q.reviewed}` : tr('Unreviewed', 'Belum ditinjau'),
      }, size);
    };
    draw();
    void Promise.all(['600 60px "Space Grotesk Variable"', '400 30px "Inter Variable"'].map(f => document.fonts?.load(f))).then(draw);
    return () => { live = false; };
  }, [q, size, x, tr]);
  const save = () => ref.current?.toBlob(async b => { if (b) setMsg((await saveFile(`atlas-${q.slug}-${size}.png`, b)) === 'saved' ? tr('Saved', 'Tersimpan') : tr('Could not save. Press and hold the image to keep it.', 'Gagal menyimpan. Tekan lama gambar untuk menyimpannya.')); }, 'image/png');
  return (
    <div className="share">
      <Segmented label={tr('Card size', 'Ukuran kartu')} value={size} onChange={setSize} options={[['square', '1080×1080'], ['story', '1080×1920'], ['wide', '1920×1080']]} />
      <canvas ref={ref} role="img" aria-label={`${tr('Share card preview', 'Pratinjau kartu bagikan')}: ${x(q.title)}`} />
      <p><button type="button" className="btn" onClick={save}>{tr('Save card (PNG)', 'Simpan kartu (PNG)')}</button> <span role="status" className="small muted">{msg}</span></p>
    </div>
  );
}
