import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { useLang } from '../i18n';
import { Segmented } from './ui';

export const NAV: { group: [string, string]; items: [string, string, string][] }[] = [
  { group: ['Explore', 'Jelajah'], items: [['/', 'Home', 'Beranda'], ['/galaxy', 'Knowledge galaxy', 'Galaksi pengetahuan'], ['/domains', 'Domains', 'Domain'], ['/questions', 'Question explorer', 'Penjelajah pertanyaan'], ['/unknowns', 'Unknown map', 'Peta ketidaktahuan'], ['/timelines', 'From unknown to known', 'Dari tak tahu ke tahu']] },
  { group: ['Frontiers', 'Garis depan'], items: [['/geography', 'Geographic frontiers', 'Garis depan geografis'], ['/ocean', 'Ocean unknown', 'Samudra tak dikenal'], ['/cosmos', 'Cosmic frontiers', 'Garis depan kosmik'], ['/mathematics', 'Mathematical unknown', 'Misteri matematika'], ['/simulator', 'Discovery simulator', 'Simulator penemuan']] },
  { group: ['Research tools', 'Alat riset'], items: [['/domino', 'Discovery domino', 'Domino penemuan'], ['/crossroads', 'Knowledge crossroads', 'Persimpangan ilmu'], ['/gaps', 'Research gap finder', 'Pencari celah riset'], ['/datasets', 'Dataset discovery', 'Penemuan set data'], ['/builder', 'Opportunity builder', 'Perancang peluang riset']] },
  { group: ['Library', 'Pustaka'], items: [['/collections', 'My collections', 'Koleksi saya'], ['/methodology', 'Scientific methodology', 'Metodologi ilmiah'], ['/sources', 'Sources', 'Sumber'], ['/about', 'About', 'Tentang']] },
];

export default function Layout() {
  const { tr, lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    const hit = NAV.flatMap(g => g.items).find(i => i[0] === pathname);
    document.title = hit && pathname !== '/' ? `${tr(hit[1], hit[2])} · Atlas of the Unknown` : 'Atlas of the Unknown';
  }, [pathname, tr]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <div className="shell">
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>{tr('Skip to content', 'Lompat ke isi')}</a>
      <div className="topbar">
        <NavLink to="/" className="brand">Atlas of the Unknown</NavLink>
        <button type="button" className="btn ghost menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? tr('Close', 'Tutup') : tr('Menu', 'Menu')}</button>
      </div>
      <nav id="nav" className={open ? 'side open' : 'side'} aria-label={tr('Main', 'Utama')}>
        <Segmented label={tr('Language', 'Bahasa')} value={lang} options={[['en', 'English'], ['id', 'Indonesia']]} onChange={setLang} />
        {NAV.map(g => (
          <div key={g.group[0]} className="navgroup">
            <h2>{tr(...g.group)}</h2>
            <ul>{g.items.map(([to, en, id]) => <li key={to}><NavLink to={to} end={to === '/'}>{tr(en, id)}</NavLink></li>)}</ul>
          </div>
        ))}
      </nav>
      <main id="main" tabIndex={-1}>
        <Outlet />
        <p className="small muted disclaimer">{tr('Curated with AI (Claude, by Anthropic). Not reviewed by domain experts. Check the sources.', 'Dikurasi dengan AI (Claude, buatan Anthropic). Belum ditinjau pakar. Periksa sumbernya.')}</p>
      </main>
    </div>
  );
}
