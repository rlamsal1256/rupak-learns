import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';
import { DIST, ROOT, readPage, sourcePosts } from './helpers.ts';
import { excerpt } from '../../src/lib/post-utils.ts';
import { SITE } from '../../src/site.ts';

const ORIGIN = 'https://rlamsal1256.github.io';
const POST = sourcePosts().find((p) => p.slug === '2026-12-02-ai-flow-stops-twice')!;
const meta = (page: HTMLElement, key: string) =>
  page.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.getAttribute('content');

test('home page head', () => {
  const page = readPage('/rupak-learns/');
  assert.equal(page.querySelector('title')?.text, 'Rupak Learns');
  assert.equal(page.querySelector('link[rel=canonical]')?.getAttribute('href'), `${ORIGIN}/rupak-learns/`);
  assert.equal(meta(page, 'description'), SITE.description);
  assert.equal(meta(page, 'og:title'), 'Rupak Learns');
  assert.equal(meta(page, 'og:description'), SITE.description);
  assert.equal(meta(page, 'og:type'), 'website');
  assert.equal(meta(page, 'og:url'), `${ORIGIN}/rupak-learns/`);
  assert.equal(meta(page, 'og:image'), `${ORIGIN}/rupak-learns/og-default.png`);
  assert.equal(meta(page, 'twitter:card'), 'summary_large_image');
  assert.equal(
    page.querySelector('link[rel=alternate][type="application/rss+xml"]')?.getAttribute('href'),
    '/rupak-learns/index.xml',
  );
});

test('post page head describes the post', () => {
  const url = `/rupak-learns/posts/${POST.slug}/`;
  const page = readPage(url);
  assert.equal(page.querySelector('title')?.text, `${POST.title} | Rupak Learns`);
  assert.equal(page.querySelector('link[rel=canonical]')?.getAttribute('href'), ORIGIN + url);
  assert.equal(meta(page, 'og:title'), POST.title);
  assert.equal(meta(page, 'og:type'), 'article');
  assert.equal(meta(page, 'og:url'), ORIGIN + url);
  assert.equal(meta(page, 'og:image'), `${ORIGIN}/rupak-learns/og-default.png`);
  const description = excerpt(POST.body, 200);
  assert.match(description, /^I use a Claude Code skill/);
  assert.equal(meta(page, 'description'), description);
  assert.equal(meta(page, 'og:description'), description);
  assert.equal(meta(page, 'article:published_time'), POST.date);
});

/** Builds the site into a temp folder with the given Umami id ('' = none) and returns its home page. */
function buildHomeWithUmamiId(id: string): HTMLElement {
  const out = mkdtempSync(path.join(tmpdir(), 'umami-build-'));
  try {
    execFileSync('npx', ['astro', 'build', '--outDir', out], {
      cwd: ROOT,
      env: { ...process.env, PUBLIC_UMAMI_WEBSITE_ID: id },
      stdio: 'pipe',
    });
    return parse(readFileSync(path.join(out, 'index.html'), 'utf8'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

// These build their own copies, so they hold whether or not CI set an id for the main dist/.
test('a post whose body starts with a rule still gets a real preview text', () => {
  const page = readPage('/rupak-learns/posts/2025-11-14-skills-explained/');
  const description = meta(page, 'og:description') ?? '';
  assert.ok(description.length > 20, `description is ${JSON.stringify(description)}`);
  assert.match(description, /^Skills are portable and reusable/);
});

test('no analytics script without an Umami website id', () => {
  assert.equal(buildHomeWithUmamiId('').querySelectorAll('script[src*="umami"]').length, 0);
});

test('Umami loads, limited to the live domain, when an id is configured', () => {
  const script = buildHomeWithUmamiId('test-id').querySelector('script[src="https://cloud.umami.is/script.js"]');
  assert.ok(script, 'no Umami script');
  assert.equal(script.getAttribute('data-website-id'), 'test-id');
  assert.equal(script.getAttribute('data-domains'), 'rlamsal1256.github.io');
  assert.ok(script.hasAttribute('defer'));
  assert.ok(readdirSync(DIST).includes('index.html'), 'the main dist/ was left alone');
});
