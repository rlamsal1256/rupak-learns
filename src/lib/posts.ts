import { getCollection, type CollectionEntry } from 'astro:content';
import { sortPosts, visiblePosts } from './post-utils';

export type Post = CollectionEntry<'posts'>;

export async function getPosts(): Promise<Post[]> {
  return sortPosts(visiblePosts(await getCollection('posts'), import.meta.env.PROD));
}
