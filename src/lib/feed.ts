import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import type { Post } from './posts';
import { url } from './url';
import { SITE } from '../site';

export function feedResponse(context: APIContext, posts: Post[], title: string): Promise<Response> {
  return rss({
    title,
    description: SITE.description,
    site: new URL(url('/'), context.site).href,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: url(`posts/${post.id}/`),
      categories: post.data.tags,
    })),
  });
}
