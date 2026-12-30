import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';
import App from './App';
import { LangProvider } from './i18n';
import { LibraryProvider } from './lib/library';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider><LibraryProvider><HashRouter><App /></HashRouter></LibraryProvider></LangProvider>
  </StrictMode>,
);
