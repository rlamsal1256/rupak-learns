import type { APIContext } from 'astro';
import { getPosts } from '../lib/posts';
import { tagCounts } from '../lib/post-utils';
import { url } from '../lib/url';

// Written by hand so the sitemap stays at /sitemap.xml, where search engines already fetch it; @astrojs/sitemap writes sitemap-index.xml.
export async function GET(context: APIContext) {
  const posts = await getPosts();
  const paths = [
    '/',
    'posts/',
    ...posts.map((post) => `posts/${post.id}/`),
    'tags/',
    ...tagCounts(posts).map(({ tag }) => `tags/${tag}/`),
    'search/',
    'about/',
  ];
  const locs = paths.map((p) => `  <url><loc>${new URL(url(p), context.site).href}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
