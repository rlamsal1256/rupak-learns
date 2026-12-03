import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../../lib/posts';
import { tagCounts } from '../../lib/post-utils';
import { url } from '../../lib/url';
import { SITE } from '../../site';

// The old site published a feed of its tags; one item per tag, linking to the tag page.
export async function GET(context: APIContext) {
  return rss({
    title: `Tags | ${SITE.title}`,
    description: `Tags on ${SITE.title}`,
    site: new URL(url('tags/'), context.site).href,
    items: tagCounts(await getPosts()).map(({ tag }) => ({ title: `#${tag}`, link: url(`tags/${tag}/`) })),
  });
}
