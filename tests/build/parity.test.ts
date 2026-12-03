import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, exists, listOrder, readPage, sourcePosts } from './helpers.ts';

// Every URL that returned 200 on the Hugo site when the rebuild started. Shared links must keep working.
const liveUrls = readFileSync(path.join(ROOT, 'tests/fixtures/live-urls.txt'), 'utf8').split('\n').filter(Boolean);

test('every URL live on the old site exists in the build', () => {
  assert.ok(liveUrls.length > 40);
  const missing = liveUrls.filter((u) => !exists(u));
  assert.deepEqual(missing, []);
});

// The tags the old site published, each with a /page/1/ alias to redirect.
const OLD_TAGS = ['agents', 'ai', 'blog', 'claude', 'code-review', 'evals', 'hugo', 'skills', 'static-site-generator', 'workflow'];
const redirects: [string, string][] = [
  ['/rupak-learns/page/1/', '/rupak-learns/'],
  ['/rupak-learns/posts/page/1/', '/rupak-learns/posts/'],
  ['/rupak-learns/categories/', '/rupak-learns/tags/'],
  ...OLD_TAGS.map((t): [string, string] => [`/rupak-learns/tags/${t}/page/1/`, `/rupak-learns/tags/${t}/`]),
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
  const tags = [...new Set(sourcePosts().flatMap((p) => p.tags))];
  assert.deepEqual([...hrefs].sort(), tags.map((t) => `/rupak-learns/tags/${t}/`).sort());
  const claude = items.find((a) => a.getAttribute('href') === '/rupak-learns/tags/claude/')!;
  const claudeCount = sourcePosts().filter((p) => p.tags.includes('claude')).length;
  assert.match(claude.parentNode.text, new RegExp(`#claude\\s*${claudeCount}$`));
});

test('a tag page lists only that tag’s posts', () => {
  const page = readPage('/rupak-learns/tags/evals/');
  assert.equal(page.querySelector('h1')?.text.trim(), '#evals');
  assert.deepEqual(
    page.querySelectorAll('.post-list li a').map((a) => a.getAttribute('href')),
    listOrder(sourcePosts())
      .filter((p) => p.tags.includes('evals'))
      .map((p) => `/rupak-learns/posts/${p.slug}/`),
  );
});
