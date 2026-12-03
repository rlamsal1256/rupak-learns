import type { APIContext } from 'astro';
import { feedResponse } from '../../../lib/feed';
import { getPosts } from '../../../lib/posts';
import { tagCounts } from '../../../lib/post-utils';
import { SITE } from '../../../site';

export async function getStaticPaths() {
  return tagCounts(await getPosts()).map(({ tag }) => ({ params: { tag } }));
}

export async function GET(context: APIContext) {
  const tag = context.params.tag!;
  const posts = (await getPosts()).filter((post) => post.data.tags.includes(tag));
  return feedResponse(context, posts, `#${tag} | ${SITE.title}`);
}
