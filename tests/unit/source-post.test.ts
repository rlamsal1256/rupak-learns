import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseSourcePost, sourcePosts } from '../build/helpers.ts';

test('parseSourcePost reads the strict front matter publish-post writes', () => {
  const raw = '---\ntitle: "Skills, explained"\ndescription: "What a skill is, in one line."\ndate: 2025-11-14\ntags: ["claude", "ai"]\ndraft: false\n---\nBody text.\n';
  const post = parseSourcePost('2025-11-14-skills-explained.md', null, raw);
  assert.deepEqual(post, {
    slug: '2025-11-14-skills-explained',
    dir: null,
    title: 'Skills, explained',
    description: 'What a skill is, in one line.',
    date: '2025-11-14',
    tags: ['claude', 'ai'],
    draft: false,
    body: 'Body text.\n',
  });
});

test('parseSourcePost accepts any valid YAML a hand-written post might use', () => {
  const raw = "---\ntitle: Understanding Claude Skills\ndate: '2025-11-14T16:38:30-08:00'\ntags:\n  - 'claude'\n  - ai\n---\nBody.\n";
  const post = parseSourcePost('x', '/posts/x', raw);
  assert.equal(post.title, 'Understanding Claude Skills');
  // The site coerces the date and prints it in UTC, so the expected day is the UTC one.
  assert.equal(post.date, '2025-11-15');
  assert.deepEqual(post.tags, ['claude', 'ai']);
});

test('parseSourcePost gives a post with no tags an empty list', () => {
  assert.deepEqual(parseSourcePost('x.md', null, '---\ntitle: T\ndate: 2026-01-02\n---\n').tags, []);
});

test('sourcePosts leaves out drafts, as the production build does', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'posts-'));
  try {
    writeFileSync(path.join(dir, 'live.md'), '---\ntitle: Live\ndate: 2026-01-01\ndraft: false\n---\n');
    mkdirSync(path.join(dir, 'wip'));
    writeFileSync(path.join(dir, 'wip', 'index.md'), '---\ntitle: WIP\ndate: 2026-01-02\ndraft: true\n---\n');
    assert.deepEqual(sourcePosts(dir).map((p) => p.slug), ['live']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
