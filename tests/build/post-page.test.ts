import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listOrder, readPage, sourcePosts } from './helpers.ts';
import { readingMinutes } from '../../src/lib/post-utils.ts';

const ordered = listOrder(sourcePosts());
const page = (slug: string) => readPage(`/rupak-learns/posts/${slug}/`);

test('meta line shows date, reading time and linked tags', () => {
  for (const post of ordered) {
    const meta = page(post.slug).querySelector('article .meta')!;
    const tags = post.tags.map((t) => `#${t}`).join(' ');
    assert.equal(
      meta.text.replace(/\s+/g, ' ').trim(),
      `${post.date} · ${readingMinutes(post.body)} min · ${tags}`,
      post.slug,
    );
    assert.deepEqual(
      meta.querySelectorAll('a').map((a) => a.getAttribute('href')),
      post.tags.map((t) => `/rupak-learns/tags/${t}/`),
    );
  }
});

test('the dek sits right under the title', () => {
  for (const post of ordered) {
    const h1 = page(post.slug).querySelector('article h1')!;
    const dek = h1.nextElementSibling;
    assert.equal(dek?.classList.contains('dek'), true, `${post.slug}: no .dek after the h1`);
    assert.equal(dek?.text.trim(), post.description, post.slug);
  }
});

test('article is the search index body and holds title and content', () => {
  const article = page('2026-12-03-ai-workflow-bottleneck-is-me').querySelector('article[data-pagefind-body]');
  assert.ok(article);
  assert.ok(article.querySelector('h1'));
  assert.match(article.text, /The bottleneck is me/);
  assert.equal(article.querySelector('.feedback'), null, 'the vote buttons should not be indexed');
});

test('feedback asks if the post was useful, tagged for Umami', () => {
  for (const post of ordered) {
    const fb = page(post.slug).querySelector('.feedback')!;
    assert.match(fb.text, /Was this useful\?/);
    const buttons = fb.querySelectorAll('button');
    assert.deepEqual(
      buttons.map((b) => [b.text.trim(), b.getAttribute('data-umami-event'), b.getAttribute('data-umami-event-post'), b.getAttribute('data-umami-event-vote')]),
      [
        ['👍 yes', 'useful', post.slug, 'yes'],
        ['👎 not really', 'useful', post.slug, 'no'],
      ],
    );
  }
});

test('prev links the older post and next the newer one', () => {
  ordered.forEach((post, i) => {
    const nav = page(post.slug).querySelector('.post-nav')!;
    const prev = nav.querySelector('a[rel=prev]');
    const next = nav.querySelector('a[rel=next]');
    const older = ordered[i + 1];
    const newer = ordered[i - 1];
    assert.equal(prev?.getAttribute('href'), older && `/rupak-learns/posts/${older.slug}/`, `${post.slug} prev`);
    assert.equal(next?.getAttribute('href'), newer && `/rupak-learns/posts/${newer.slug}/`, `${post.slug} next`);
    if (older) assert.match(prev!.text, new RegExp(older.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  });
});

test('diagrams render as-is, with no card around them', () => {
  for (const post of ordered) {
    for (const img of page(post.slug).querySelectorAll('article img')) {
      assert.equal(img.parentNode.tagName, 'P', `${post.slug}: image wrapped in ${img.parentNode.tagName}`);
    }
  }
});
