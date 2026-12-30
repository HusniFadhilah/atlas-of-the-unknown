// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import App from '../src/App';
import { LangProvider } from '../src/i18n';
import { LibraryProvider } from '../src/lib/library';
import { loadLibrary } from '../src/lib/storage';

beforeAll(() => {
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
  window.scrollTo = () => {};
  // jsdom has no canvas; the app must fall back to its 2D views
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
});
afterEach(() => { cleanup(); delete (window as { claude?: unknown }).claude; });

const open = (path: string) => render(<LangProvider lang="en"><LibraryProvider><MemoryRouter initialEntries={[path]}><App /></MemoryRouter></LibraryProvider></LangProvider>);
const heading = (name: RegExp) => screen.findByRole('heading', { level: 1, name }, { timeout: 5000 });

describe('interface', () => {
  it('searches and filters the question explorer and reports an empty result', async () => {
    const user = userEvent.setup();
    open('/questions');
    await heading(/question explorer/i);
    await user.type(screen.getByRole('searchbox'), 'dark matter');
    expect(screen.getByRole('link', { name: 'What is dark matter made of?' })).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'), 'qqqq');
    expect(screen.getByText(/nothing matches/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(screen.getByText('100 of 100 questions')).toBeInTheDocument();
  });

  it('shows every evidence section on a reviewed question', async () => {
    open('/q/dark-matter');
    await heading(/dark matter/i);
    for (const h of [/^the question$/i, /why it matters/i, /what we know/i, /what we do not know/i, /current hypotheses/i, /scientific evidence/i, /why it remains unresolved/i, /what could resolve it/i, /related questions/i, /research opportunities/i, /references/i]) {
      expect(screen.getAllByRole('heading', { name: h }).length).toBeGreaterThan(0);
    }
  });

  it('switches language', async () => {
    const user = userEvent.setup();
    open('/domains');
    await heading(/explore domains/i);
    await user.click(screen.getByRole('button', { name: 'Indonesia' }));
    await heading(/jelajahi domain/i);
    expect(document.documentElement.lang).toBe('id');
  });

  it('saves a question and a concept, and both survive a reload', async () => {
    const user = userEvent.setup();
    open('/q/dark-matter');
    await heading(/dark matter/i);
    await user.click(screen.getByRole('button', { name: /save to collection/i }));
    await waitFor(async () => expect((await loadLibrary()).library.saved).toContain('dark-matter'));
    cleanup();

    open('/builder?q=dark-matter');
    await heading(/opportunity builder/i);
    await user.click(screen.getByRole('button', { name: /create draft/i }));
    await user.click(screen.getByRole('button', { name: /save concept/i }));
    await waitFor(async () => expect((await loadLibrary()).library.concepts).toHaveLength(1));
    cleanup();

    open('/collections');
    await heading(/research collections/i);
    expect(await screen.findByRole('link', { name: /what is dark matter/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /concepts \(1\)/i })).toBeInTheDocument();
  });

  it('exports through the host download capability', async () => {
    const save = vi.fn(async () => ({}));
    (window as { claude?: unknown }).claude = { use: async () => ({ save }) };
    const user = userEvent.setup();
    open('/q/dark-matter');
    await heading(/dark matter/i);
    await user.click(screen.getByRole('button', { name: /summary \(markdown\)/i }));
    await waitFor(() => expect(save).toHaveBeenCalledWith(expect.objectContaining({ filename: 'atlas-dark-matter.md', data: expect.stringContaining('What we know') })));
  });

  it('offers a 2D map and a list when WebGL is missing', async () => {
    const user = userEvent.setup();
    open('/galaxy');
    await heading(/knowledge galaxy/i);
    expect(document.querySelectorAll('.node').length).toBe(100);
    await user.click(screen.getByRole('button', { name: 'List' }));
    expect(screen.getAllByRole('row')).toHaveLength(101);
  });

  it('computes network analysis without a Web Worker', async () => {
    const user = userEvent.setup();
    open('/galaxy');
    await heading(/knowledge galaxy/i);
    await user.click(screen.getByRole('button', { name: 'Network analysis' }));
    expect((await screen.findAllByText(/connected component/i)).length).toBeGreaterThan(0);
  });

  it('handles an unknown address', async () => {
    open('/nowhere');
    await heading(/not on the map/i);
  });
});
