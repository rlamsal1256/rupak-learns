import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';
import { parse as parseYaml } from 'yaml';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const DIST = path.join(ROOT, 'dist');
export const POSTS_SRC = path.join(ROOT, 'src/content/posts');
export const BASE = '/rupak-learns/';

/** Site URL path ('/rupak-learns/posts/x/') → file in dist ('dist/posts/x/index.html'). */
export function distPath(urlPath: string): string {
  if (!urlPath.startsWith(BASE)) throw new Error(`not under base: ${urlPath}`);
  const rel = decodeURIComponent(urlPath.slice(BASE.length).split(/[?#]/)[0]);
  return path.join(DIST, rel.endsWith('/') || rel === '' ? path.join(rel, 'index.html') : rel);
}

export function readPage(urlPath: string): HTMLElement {
  return parse(readFileSync(distPath(urlPath), 'utf8'));
}

export function exists(urlPath: string): boolean {
  return existsSync(distPath(urlPath));
}

export interface SourcePost {
  slug: string;
  dir: string | null; // page-bundle folder, null for a flat .md file
  title: string;
  description: string; // the dek: one line under the title, also the meta and RSS description
  date: string; // YYYY-MM-DD, the UTC day of the front-matter date
  tags: string[];
  draft: boolean;
  body: string;
}

/** Newest first, same-day posts by slug: the order every list on the site uses. */
export function listOrder(posts: SourcePost[]): SourcePost[] {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** '2026-12-03' → 'Dec 03' */
export function shortDate(date: string): string {
  const [, m, d] = date.split('-');
  return `${MONTHS[Number(m) - 1]} ${d}`;
}

/** One post file's front matter and body. The date is the UTC day, as the site coerces and prints it. */
export function parseSourcePost(name: string, dir: string | null, raw: string): SourcePost {
  const [, fm, body] = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)!;
  const data = parseYaml(fm);
  return {
    slug: name.replace(/\.md$/, ''),
    dir,
    title: data.title,
    description: data.description,
    date: new Date(data.date).toISOString().slice(0, 10),
    tags: data.tags ?? [],
    draft: data.draft ?? false,
    body,
  };
}

/** Published posts read straight from src/content/posts, independent of Astro. Drafts are left out, as in the production build. */
export function sourcePosts(postsDir = POSTS_SRC): SourcePost[] {
  return readdirSync(postsDir, { withFileTypes: true })
    .map((e) => {
      const dir = e.isDirectory() ? path.join(postsDir, e.name) : null;
      const file = dir ? path.join(dir, 'index.md') : path.join(postsDir, e.name);
      return parseSourcePost(e.name, dir, readFileSync(file, 'utf8'));
    })
    .filter((post) => !post.draft);
}
