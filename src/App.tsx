import { lazy, Suspense, type ComponentType } from 'react';
import { Link, Route, Routes } from 'react-router';
import Layout from './components/Layout';
import Home from './pages/Home';
import { useLang } from './i18n';

const pick = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) => lazy(async () => ({ default: (await load())[name] }));
const about = () => import('./pages/About');
const explore = () => import('./pages/Explore');
const frontiers = () => import('./pages/Frontiers');
const research = () => import('./pages/Research');
const library = () => import('./pages/Library');

const routes: [string, ComponentType][] = [
  ['galaxy', lazy(() => import('./pages/Galaxy'))],
  ['domains', pick(explore, 'Domains')], ['questions', pick(explore, 'Questions')], ['unknowns', pick(explore, 'UnknownMap')],
  ['q/:slug', lazy(() => import('./pages/QuestionPage'))],
  ['geography', pick(frontiers, 'Geography')], ['ocean', pick(frontiers, 'Ocean')], ['cosmos', pick(frontiers, 'Cosmos')],
  ['mathematics', lazy(() => import('./pages/Mathematics'))],
  ['domino', pick(research, 'Domino')], ['crossroads', pick(research, 'Crossroads')], ['gaps', pick(research, 'Gaps')],
  ['datasets', pick(library, 'Datasets')], ['builder', pick(library, 'Builder')], ['collections', pick(library, 'Collections')],
  ['simulator', lazy(() => import('./pages/Simulator'))],
  ['timelines', pick(about, 'Timelines')], ['methodology', pick(about, 'Methodology')], ['sources', pick(about, 'Sources')], ['about', pick(about, 'About')],
];

function NotFound() {
  const { tr } = useLang();
  return <><h1>{tr('This page is not on the map', 'Halaman ini tidak ada di peta')}</h1><p><Link to="/">{tr('Go to the start', 'Ke halaman awal')}</Link></p></>;
}

export default function App() {
  const { tr } = useLang();
  const loading = <p role="status">{tr('Loading…', 'Memuat…')}</p>;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        {routes.map(([path, Page]) => <Route key={path} path={path} element={<Suspense fallback={loading}><Page /></Suspense>} />)}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
