import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listOrder, readPage, shortDate, sourcePosts } from './helpers.ts';
import { SITE } from '../../src/site.ts';

const expected = listOrder(sourcePosts());

for (const url of ['/rupak-learns/', '/rupak-learns/posts/']) {
  test(`${url} lists every post by year, newest first`, () => {
    const page = readPage(url);
    const years = page.querySelectorAll('.post-list .year').map((y) => y.text.trim());
    const expectedYears = [...new Set(expected.map((p) => p.date.slice(0, 4)))].map((y) => `— ${y}`);
    assert.deepEqual(years, expectedYears);

    const rows = page.querySelectorAll('.post-list li');
    assert.deepEqual(
      rows.map((r) => [r.querySelector('time')?.text.trim(), r.querySelector('a')?.text.trim(), r.querySelector('a')?.getAttribute('href')]),
      expected.map((p) => [shortDate(p.date), p.title, `/rupak-learns/posts/${p.slug}/`]),
    );
    for (const [i, r] of rows.entries()) {
      assert.equal(r.querySelector('time')?.getAttribute('datetime'), expected[i].date);
    }
  });

  test(`${url} has no pagination`, () => {
    assert.equal(readPage(url).querySelectorAll('a[href*="/page/"]').length, 0);
  });
}

test('home leads with the site description; posts page with a heading', () => {
  assert.equal(readPage('/rupak-learns/').querySelector('.intro')?.text.trim(), SITE.description);
  assert.equal(readPage('/rupak-learns/posts/').querySelector('h1')?.text.trim(), 'Posts');
});
