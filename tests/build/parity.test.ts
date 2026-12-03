import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, exists, readPage, sourcePosts } from './helpers.ts';

// Every URL that returned 200 on the Hugo site when the rebuild started. Shared links must keep working.
const liveUrls = readFileSync(path.join(ROOT, 'tests/fixtures/live-urls.txt'), 'utf8').split('\n').filter(Boolean);

test('every URL live on the old site exists in the build', () => {
  assert.ok(liveUrls.length > 40);
  const missing = liveUrls.filter((u) => !exists(u));
  assert.deepEqual(missing, []);
});

const TAGS = ['agents', 'ai', 'blog', 'claude', 'code-review', 'evals', 'hugo', 'skills', 'static-site-generator', 'workflow'];
const redirects: [string, string][] = [
  ['/rupak-learns/page/1/', '/rupak-learns/'],
  ['/rupak-learns/posts/page/1/', '/rupak-learns/posts/'],
  ['/rupak-learns/categories/', '/rupak-learns/tags/'],
  ...TAGS.map((t): [string, string] => [`/rupak-learns/tags/${t}/page/1/`, `/rupak-learns/tags/${t}/`]),
];

test('old pagination and category URLs redirect to the right page', () => {
  for (const [from, to] of redirects) {
    const refresh = readPage(from).querySelector('meta[http-equiv="refresh"]')?.getAttribute('content') ?? '';
    const target = refresh.match(/url=(.*)$/i)?.[1];
    assert.equal(target, to, `${from} redirects to ${target}`);
  }
});

test('404 page exists in the site design and links home', () => {
  const page = readPage('/rupak-learns/404.html');
  assert.ok(page.querySelector('header nav'));
  assert.ok(page.querySelectorAll('main a').some((a) => a.getAttribute('href') === '/rupak-learns/'));
});

test('tags index lists every tag with its post count', () => {
  const items = readPage('/rupak-learns/tags/').querySelectorAll('main li a');
  const hrefs = items.map((a) => a.getAttribute('href'));
  assert.deepEqual([...hrefs].sort(), TAGS.map((t) => `/rupak-learns/tags/${t}/`).sort());
  const claude = items.find((a) => a.getAttribute('href') === '/rupak-learns/tags/claude/')!;
  const claudeCount = sourcePosts().filter((p) => p.tags.includes('claude')).length;
  assert.match(claude.parentNode.text, new RegExp(`#claude\\s*${claudeCount}$`));
});

test('a tag page lists only that tag’s posts', () => {
  const page = readPage('/rupak-learns/tags/evals/');
  assert.equal(page.querySelector('h1')?.text.trim(), '#evals');
  assert.deepEqual(
    page.querySelectorAll('.post-list li a').map((a) => a.getAttribute('href')),
    ['/rupak-learns/posts/2026-11-13-cutting-ai-code-review-noise/', '/rupak-learns/posts/2026-10-28-trimming-a-skill-with-evals/'],
  );
});
