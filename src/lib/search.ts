// Browser-only: mounts Pagefind's search UI. The index exists only in a built site
// (`npm run build`, then `npm run preview`), not under `npm run dev`.
import { url } from './url';

declare global {
  interface Window {
    PagefindUI: new (options: Record<string, unknown>) => unknown;
  }
}

let ready: Promise<void> | undefined;

function loadPagefindUI(): Promise<void> {
  ready ??= new Promise((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = url('pagefind/pagefind-ui.css');
    document.head.append(css);
    const script = document.createElement('script');
    script.src = url('pagefind/pagefind-ui.js');
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('search index failed to load'));
    document.head.append(script);
  });
  return ready;
}

/** Renders the search box into `element` once, then focuses it. */
export async function mountSearch(element: HTMLElement): Promise<void> {
  if (!element.dataset.mounted) {
    element.dataset.mounted = 'true';
    await loadPagefindUI();
    new window.PagefindUI({ element, baseUrl: url('/'), showImages: false, resetStyles: false });
  }
  element.querySelector('input')?.focus();
}
