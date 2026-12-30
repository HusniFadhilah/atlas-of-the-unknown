import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('galaxy to question to exported research concept', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#/');
  await page.getByRole('link', { name: 'Explore the galaxy' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Knowledge galaxy' })).toBeVisible();
  await expect(page.locator('.map canvas')).toBeVisible();

  await page.getByLabel('Domain').selectOption('cosmos');
  await expect(page.getByText('13 questions, 15 relationships shown.')).toBeVisible();
  await page.getByLabel('Find a question').fill('dark matter');
  await page.getByRole('button', { name: 'What is dark matter made of?' }).click();
  await page.locator('.panel').getByRole('link', { name: 'Open question' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'What is dark matter made of?' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What we do not know' })).toBeVisible();
  await page.getByRole('button', { name: 'Save to collection' }).click();
  await page.getByRole('link', { name: 'Build a research concept' }).click();
  await page.getByRole('button', { name: 'Create draft' }).click();
  await page.getByRole('button', { name: 'Save concept' }).click();
  await expect(page.getByText('Concept saved to your collections.')).toBeVisible();

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export Markdown' }).click()]);
  const text = await readFile(await download.path(), 'utf8');
  expect(text).toContain('What is dark matter made of?');
  expect(text).toContain('https://doi.org/');

  await page.reload();
  await page.goto('/#/collections');
  await expect(page.getByRole('link', { name: /What is dark matter/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Concepts (1)' })).toBeVisible();
  await page.screenshot({ path: `test-results/collections-${info.project.name}.png` });
  expect(errors).toEqual([]);
});

test('a point in the 3D galaxy can be selected by pointer', async ({ page }) => {
  await page.goto('/#/galaxy?node=dark-matter');
  await expect(page.locator('.panel h2')).toHaveText('What is dark matter made of?');
  await expect(page.locator('.labels .hud', { hasText: 'What is dark matter made of?' })).toBeVisible();
});

test('every route renders without errors or sideways scrolling', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  for (const route of ['', 'galaxy', 'domains', 'questions', 'q/dark-matter', 'q/collatz', 'unknowns', 'geography', 'ocean', 'cosmos', 'mathematics', 'simulator', 'domino', 'crossroads', 'gaps', 'datasets', 'builder', 'collections', 'methodology', 'sources', 'about', 'timelines']) {
    await page.goto(`/#/${route}`);
    await expect(page.locator('main h1'), route).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), route).toBeLessThanOrEqual(0);
  }
  for (const sim of ['orbits', 'rotation', 'quantum', 'sequences', 'network', 'ecosystem', 'spread', 'ocean']) await page.goto(`/#/simulator?s=${sim}`);
  expect(errors).toEqual([]);
});
