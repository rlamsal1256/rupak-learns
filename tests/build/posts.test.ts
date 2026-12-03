import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { distPath, exists, readPage, sourcePosts } from './helpers.ts';

const posts = sourcePosts();

test('every source post has a page at its existing URL with its title', () => {
  assert.ok(posts.length >= 6);
  for (const post of posts) {
    const url = `/rupak-learns/posts/${post.slug}/`;
    assert.ok(exists(url), `missing ${url}`);
    assert.equal(readPage(url).querySelector('h1')?.text.trim(), post.title, url);
  }
});

test('every image on a post page loads from a file in dist and has alt text', () => {
  for (const post of posts) {
    const imgs = readPage(`/rupak-learns/posts/${post.slug}/`).querySelectorAll('article img');
    const inSource = (post.body.match(/!\[[^\]]*\]\([^)]+\)/g) ?? []).length;
    assert.equal(imgs.length, inSource, `${post.slug}: ${inSource} images in markdown, ${imgs.length} rendered`);
    for (const img of imgs) {
      const src = img.getAttribute('src') ?? '';
      assert.ok(src.startsWith('/rupak-learns/'), `${post.slug}: src ${src} lacks base`);
      assert.ok(exists(src), `${post.slug}: ${src} not in dist`);
      assert.ok(img.getAttribute('alt')?.trim(), `${post.slug}: ${src} has no alt`);
    }
  }
});

test('raw post assets are served byte-for-byte at /posts/<slug>/<file>', () => {
  for (const post of posts.filter((p) => p.dir)) {
    for (const file of readdirSync(post.dir!).filter((f) => !f.endsWith('.md'))) {
      const url = `/rupak-learns/posts/${post.slug}/${file}`;
      assert.ok(exists(url), `missing ${url}`);
      assert.ok(readFileSync(distPath(url)).equals(readFileSync(path.join(post.dir!, file))), `${url} differs from source`);
    }
  }
});

test('GFM tables render with a header row', () => {
  for (const slug of [
    '2026-11-13-cutting-ai-code-review-noise',
    '2026-10-28-trimming-a-skill-with-evals',
    '2026-12-02-ai-flow-stops-twice',
  ]) {
    const table = readPage(`/rupak-learns/posts/${slug}/`).querySelector('article table');
    assert.ok(table, `${slug}: no table`);
    assert.ok(table.querySelector('thead th'), `${slug}: table has no header row`);
  }
});
