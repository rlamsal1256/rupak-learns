// Browser-only: mounts Pagefind's search UI. The index exists only in a built site
// (`npm run build`, then `npm run preview`), not under `npm run dev`.
import { url } from './url';

declare global {
  interface Window {
    PagefindUI: new (options: Record<string, unknown>) => { triggerSearch(term: string): void };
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

/**
 * Renders the search box into `element` once, then focuses it.
 * Pagefind's own input only exists after its script loads, so a stand-in input takes
 * keystrokes in the meantime and hands what was typed to Pagefind.
 */
export async function mountSearch(element: HTMLElement): Promise<void> {
  if (element.dataset.mounted) {
    element.querySelector('input')?.focus();
    return;
  }
  element.dataset.mounted = 'true';
  const standIn = document.createElement('input');
  standIn.type = 'text';
  standIn.className = 'pagefind-ui__search-input search-stand-in';
  standIn.placeholder = 'Search';
  standIn.setAttribute('aria-label', 'Search');
  element.append(standIn);
  standIn.focus();

  await loadPagefindUI();
  const typed = standIn.value;
  standIn.remove();
  const ui = new window.PagefindUI({ element, baseUrl: url('/'), showImages: false, resetStyles: false });
  if (typed) ui.triggerSearch(typed);
  const input = element.querySelector<HTMLInputElement>('input');
  if (input) {
    if (typed) input.value = typed;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }
}
