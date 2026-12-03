/** Site-internal link that carries the deploy base, e.g. url('posts/x/') → '/rupak-learns/posts/x/'. */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}
