import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { slugFromEntryPath } from './lib/post-utils';

const posts = defineCollection({
  loader: glob({
    pattern: ['**/index.md', '*.md'],
    base: './src/content/posts',
    generateId: ({ entry }) => slugFromEntryPath(entry),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().min(1),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { posts };
