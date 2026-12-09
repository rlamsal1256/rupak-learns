import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readPage, sourcePosts } from './helpers.ts';

const ABOUT = '/rupak-learns/about/';

test('about page says who writes the blog and links elsewhere', () => {
  const page = readPage(ABOUT);
  assert.equal(page.querySelector('title')?.text, 'About | Rupak Learns');
  assert.equal(page.querySelector('main h1')?.text.trim(), 'About');
  assert.match(page.querySelector('main')!.text, /MojoTech/);
  const hrefs = page.querySelectorAll('main a').map((a) => a.getAttribute('href'));
  assert.ok(hrefs.includes('https://github.com/rlamsal1256'), `links: ${hrefs}`);
  assert.ok(hrefs.includes('https://x.com/rlamsal1256'), `links: ${hrefs}`);
});

test('every page links to about from the nav', () => {
  const pages = ['/rupak-learns/', '/rupak-learns/posts/', ABOUT, ...sourcePosts().map((p) => `/rupak-learns/posts/${p.slug}/`)];
  for (const url of pages) {
    assert.ok(readPage(url).querySelector(`header nav a[href="${ABOUT}"]`), url);
  }
});
