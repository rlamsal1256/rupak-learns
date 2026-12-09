import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'node-html-parser';
import { distPath, listOrder, sourcePosts } from './helpers.ts';

const SITE = 'https://rlamsal1256.github.io';
const posts = listOrder(sourcePosts());
const xml = (url: string) => parse(readFileSync(distPath(url), 'utf8'), { lowerCaseTagName: false });
// node-html-parser treats <link> as an empty HTML element, so read RSS item links with a pattern.
const itemLinks = (url: string) =>
  [...readFileSync(distPath(url), 'utf8').matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)].map((m) => m[1]);

for (const feed of ['/rupak-learns/index.xml', '/rupak-learns/posts/index.xml']) {
  test(`${feed} is RSS with every post, newest first, at absolute URLs`, () => {
    assert.match(readFileSync(distPath(feed), 'utf8'), /^<\?xml[\s\S]*<rss[\s>]/);
    assert.deepEqual(itemLinks(feed), posts.map((p) => `${SITE}/rupak-learns/posts/${p.slug}/`));
  });
}

test('each feed item is described by its post’s dek', () => {
  const items = xml('/rupak-learns/index.xml').querySelectorAll('item');
  assert.deepEqual(
    items.map((item) => item.querySelector('description')?.text),
    posts.map((p) => p.description),
  );
});

test('a tag feed has only that tag’s posts', () => {
  assert.deepEqual(
    itemLinks('/rupak-learns/tags/evals/index.xml'),
    posts.filter((p) => p.tags.includes('evals')).map((p) => `${SITE}/rupak-learns/posts/${p.slug}/`),
  );
});

test('the tags feed has one item per tag, linking to the tag page', () => {
  const tags = [...new Set(posts.flatMap((p) => p.tags))].sort();
  assert.deepEqual(itemLinks('/rupak-learns/tags/index.xml'), tags.map((t) => `${SITE}/rupak-learns/tags/${t}/`));
});

test('the categories feed is valid RSS with no items', () => {
  const body = readFileSync(distPath('/rupak-learns/categories/index.xml'), 'utf8');
  assert.match(body, /^<\?xml[\s\S]*<rss[\s>]/);
  assert.equal(itemLinks('/rupak-learns/categories/index.xml').length, 0);
});

test('sitemap.xml lists every real page and no redirect stubs', () => {
  const locs = xml('/rupak-learns/sitemap.xml').querySelectorAll('loc').map((l) => l.text.trim());
  for (const p of posts) assert.ok(locs.includes(`${SITE}/rupak-learns/posts/${p.slug}/`), p.slug);
  for (const u of ['/rupak-learns/', '/rupak-learns/posts/', '/rupak-learns/tags/', '/rupak-learns/tags/evals/', '/rupak-learns/search/', '/rupak-learns/about/']) {
    assert.ok(locs.includes(SITE + u), u);
  }
  assert.ok(!locs.some((l) => l.includes('/page/1/') || l.includes('/categories/')), 'redirect stub in sitemap');
  assert.ok(locs.every((l) => l.startsWith(`${SITE}/rupak-learns/`)));
});
