// Pure helpers for posts. No astro:* imports, so Node's test runner can load this file directly.

interface Dated {
  id: string;
  data: { date: Date };
}

const WORDS_PER_MINUTE = 213;

/** Entry path relative to the posts folder → URL slug: `x/index.md` and `x.md` both become `x`. */
export function slugFromEntryPath(path: string): string {
  return path.replace(/\/index\.md$/, '').replace(/\.md$/, '');
}

export function readingMinutes(markdown: string): number {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Front-matter dates are date-only and parse as UTC midnight, so format them in UTC. */
export function formatDate(d: Date, style: 'iso' | 'short'): string {
  if (style === 'iso') return d.toISOString().slice(0, 10);
  const month = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${month} ${day}`;
}

/** Newest first; posts on the same day sort by id. */
export function sortPosts<T extends Dated>(posts: T[]): T[] {
  return [...posts].sort(
    (x, y) => y.data.date.getTime() - x.data.date.getTime() || x.id.localeCompare(y.id),
  );
}

export function groupByYear<T extends Dated>(posts: T[]): { year: number; posts: T[] }[] {
  const groups: { year: number; posts: T[] }[] = [];
  for (const post of posts) {
    const year = post.data.date.getUTCFullYear();
    const group = groups.find((g) => g.year === year);
    if (group) group.posts.push(post);
    else groups.push({ year, posts: [post] });
  }
  return groups.sort((x, y) => y.year - x.year);
}

/** In a newest-first list, `prev` is the older post and `next` the newer one. */
export function neighbors<T extends { id: string }>(sorted: T[], id: string): { prev?: T; next?: T } {
  const i = sorted.findIndex((p) => p.id === id);
  return { prev: sorted[i + 1], next: i > 0 ? sorted[i - 1] : undefined };
}

export function visiblePosts<T extends { data: { draft: boolean } }>(posts: T[], isProd: boolean): T[] {
  return isProd ? posts.filter((p) => !p.data.draft) : posts;
}

export function tagCounts(posts: { data: { tags: string[] } }[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of posts) for (const tag of post.data.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => a.tag.localeCompare(b.tag));
}

/** Plain text of the first prose paragraph, cut at a word boundary: the link-preview description. */
export function excerpt(markdown: string, maxChars: number): string {
  const paragraph =
    markdown
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .find((p) => p && !/^(#|!\[|\||[-*+] |\d+\. |```|<|([-*_])\2{2,}\s*$)/.test(p)) ?? '';
  const text = paragraph
    .replace(/^>\s?/gm, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/(?<![A-Za-z0-9])_+|_+(?![A-Za-z0-9])/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars).replace(/\s+\S*$/, '')}…`;
}
