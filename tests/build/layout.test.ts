import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { DIST, readPage } from './helpers.ts';

const POST = '/rupak-learns/posts/2025-11-14-skills-explained/';

test('theme is set by a blocking inline script in <head>', () => {
  const scripts = readPage(POST).querySelectorAll('head script');
  const themeScript = scripts.find((s) => s.text.includes('theme'));
  assert.ok(themeScript, 'no theme script in <head>');
  assert.equal(themeScript.getAttribute('src'), undefined, 'theme script must be inline');
  assert.notEqual(themeScript.getAttribute('type'), 'module', 'module scripts are deferred');
});

test('fonts are self-hosted: no stylesheet or font URL points off-site', () => {
  const page = readPage(POST);
  for (const link of page.querySelectorAll('link[rel=stylesheet], link[rel=preload], link[rel=preconnect]')) {
    assert.match(link.getAttribute('href') ?? '', /^\/rupak-learns\//);
  }
  const css = readdirSync(path.join(DIST, '_astro'))
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(path.join(DIST, '_astro', f), 'utf8'))
    .join('\n') + page.querySelectorAll('style').map((s) => s.text).join('\n');
  assert.doesNotMatch(css, /url\(\s*['"]?https?:/, 'CSS loads something from another host');
  assert.match(css, /Fraunces Variable/);
  assert.match(css, /Newsreader Variable/);
  assert.match(css, /JetBrains Mono Variable/);
});
