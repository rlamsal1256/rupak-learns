import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  slugFromEntryPath,
  readingMinutes,
  formatDate,
  sortPosts,
  groupByYear,
  neighbors,
  visiblePosts,
  tagCounts,
  excerpt,
} from '../../src/lib/post-utils.ts';

test('slugFromEntryPath handles bundles and flat files', () => {
  assert.equal(slugFromEntryPath('2026-12-02-ai-flow-stops-twice/index.md'), '2026-12-02-ai-flow-stops-twice');
  assert.equal(slugFromEntryPath('2025-11-14-skills-explained.md'), '2025-11-14-skills-explained');
});

test('formatDate keeps the front-matter day in any timezone', () => {
  // test:unit runs with TZ=America/New_York, where local midnight is still the previous UTC day
  const d = new Date('2026-12-03');
  assert.equal(formatDate(d, 'iso'), '2026-12-03');
  assert.equal(formatDate(d, 'short'), 'Dec 03');
});

test('readingMinutes uses 213 wpm and never returns 0', () => {
  assert.equal(readingMinutes(''), 1);
  assert.equal(readingMinutes('w '.repeat(213)), 1);
  assert.equal(readingMinutes('w '.repeat(214)), 2);
});

const p = (id: string, date: string, draft = false) => ({ id, data: { date: new Date(date), draft } });
const a = p('2025-11-14-a', '2025-11-14');
const b = p('2026-12-03-b', '2026-12-03');
const c = p('2026-12-03-c', '2026-12-03');

test('sortPosts: newest first, ties by id asc', () => {
  assert.deepEqual(sortPosts([a, c, b]).map((x) => x.id), ['2026-12-03-b', '2026-12-03-c', '2025-11-14-a']);
});

test('sortPosts does not mutate its input', () => {
  const input = [a, c, b];
  sortPosts(input);
  assert.deepEqual(input.map((x) => x.id), ['2025-11-14-a', '2026-12-03-c', '2026-12-03-b']);
});

test('groupByYear: years desc, order kept', () => {
  assert.deepEqual(
    groupByYear(sortPosts([a, b, c])).map((g) => [g.year, g.posts.map((x) => x.id)]),
    [
      [2026, ['2026-12-03-b', '2026-12-03-c']],
      [2025, ['2025-11-14-a']],
    ],
  );
});

test('neighbors: prev is older, next is newer, ends undefined', () => {
  const s = sortPosts([a, b, c]);
  assert.equal(neighbors(s, '2026-12-03-c').prev?.id, '2025-11-14-a');
  assert.equal(neighbors(s, '2026-12-03-c').next?.id, '2026-12-03-b');
  assert.equal(neighbors(s, '2026-12-03-b').next, undefined);
  assert.equal(neighbors(s, '2025-11-14-a').prev, undefined);
});

test('visiblePosts drops drafts only in production', () => {
  const d = p('2026-12-04-d', '2026-12-04', true);
  assert.deepEqual(visiblePosts([a, d], true).map((x) => x.id), ['2025-11-14-a']);
  assert.equal(visiblePosts([a, d], false).length, 2);
});

test('tagCounts: every tag once, alphabetical, with post counts', () => {
  const t = (id: string, tags: string[]) => ({ id, data: { tags } });
  assert.deepEqual(tagCounts([t('a', ['evals', 'ai']), t('b', ['ai'])]), [
    { tag: 'ai', count: 2 },
    { tag: 'evals', count: 1 },
  ]);
});

test('excerpt: first prose paragraph as plain text', () => {
  const md = '\n## Heading\n\n![diagram](x.svg)\n\nI hand **Jira** tickets to an [AI agent](https://x.y) and `code`.\n\nSecond paragraph.';
  assert.equal(excerpt(md, 200), 'I hand Jira tickets to an AI agent and code.');
});

test('excerpt: cut at a word boundary with an ellipsis', () => {
  assert.equal(excerpt('one two three four', 12), 'one two…');
  assert.equal(excerpt('one two', 12), 'one two');
});

test('excerpt skips horizontal rules and raw HTML to reach prose', () => {
  assert.equal(excerpt('---\n\n<div>x</div>\n\n***\n\nReal text here.', 200), 'Real text here.');
});

test('excerpt keeps underscores inside words but drops emphasis marks', () => {
  assert.equal(excerpt('Set max_tokens with _care_.', 200), 'Set max_tokens with care.');
});

test('excerpt is empty when there is no prose', () => {
  assert.equal(excerpt('## Only a heading\n\n![img](a.svg)', 200), '');
});

test('excerpt reads a leading blockquote as prose', () => {
  assert.equal(excerpt('## Key Insight\n\n> Skills are portable.\n> And reusable.\n\n---', 200), 'Skills are portable. And reusable.');
});
