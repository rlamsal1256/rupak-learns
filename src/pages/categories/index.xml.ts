import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { url } from '../../lib/url';
import { SITE } from '../../site';

// The old site published this feed with no items; kept so existing subscriptions don't break.
export function GET(context: APIContext) {
  return rss({
    title: `Categories | ${SITE.title}`,
    description: `Posts are organized by tag: ${new URL(url('tags/'), context.site).href}`,
    site: new URL(url('tags/'), context.site).href,
    items: [],
  });
}
