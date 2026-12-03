import type { AstroIntegration } from 'astro';
import { cp, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const POSTS_DIR = fileURLToPath(new URL('../content/posts/', import.meta.url));

/**
 * Copies each page bundle's files (diagrams) to dist/posts/<slug>/ byte-for-byte.
 * Published Confluence pages embed diagrams from those raw URLs, so they must not be hashed or renamed.
 */
export function postAssets(): AstroIntegration {
  return {
    name: 'post-assets',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const out = fileURLToPath(new URL('posts/', dir));
        for (const bundle of await readdir(POSTS_DIR, { withFileTypes: true })) {
          if (!bundle.isDirectory()) continue;
          for (const file of await readdir(path.join(POSTS_DIR, bundle.name))) {
            if (file.endsWith('.md')) continue;
            await cp(path.join(POSTS_DIR, bundle.name, file), path.join(out, bundle.name, file));
          }
        }
      },
    },
  };
}
