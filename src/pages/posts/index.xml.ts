import type { APIContext } from 'astro';
import { feedResponse } from '../../lib/feed';
import { getPosts } from '../../lib/posts';
import { SITE } from '../../site';

export async function GET(context: APIContext) {
  return feedResponse(context, await getPosts(), `Posts | ${SITE.title}`);
}
