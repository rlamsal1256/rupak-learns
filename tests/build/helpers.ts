import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';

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
  tags: string[];
  body: string;
}

/** Posts read straight from src/content/posts, independent of Astro. */
export function sourcePosts(): SourcePost[] {
  return readdirSync(POSTS_SRC, { withFileTypes: true }).map((e) => {
    const dir = e.isDirectory() ? path.join(POSTS_SRC, e.name) : null;
    const file = dir ? path.join(dir, 'index.md') : path.join(POSTS_SRC, e.name);
    const raw = readFileSync(file, 'utf8');
    const [, fm, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
    const title = fm.match(/^title:\s*"(.*)"\s*$/m)![1];
    const tags = JSON.parse(fm.match(/^tags:\s*(\[.*\])\s*$/m)?.[1] ?? '[]');
    return { slug: e.name.replace(/\.md$/, ''), dir, title, tags, body };
  });
}
