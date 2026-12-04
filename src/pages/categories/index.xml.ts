import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { url } from '../../lib/url';
import { SITE } from '../../site';

// An empty feed at a URL readers subscribe to, so their feed readers don't report it as broken.
export function GET(context: APIContext) {
  return rss({
    title: `Categories | ${SITE.title}`,
    description: `Posts are organized by tag: ${new URL(url('tags/'), context.site).href}`,
    site: new URL(url('tags/'), context.site).href,
    items: [],
  });
}
