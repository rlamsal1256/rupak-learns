import { defineConfig } from 'astro/config';
import { postAssets } from './src/integrations/post-assets.ts';

export default defineConfig({
  site: 'https://rlamsal1256.github.io',
  base: '/rupak-learns',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [postAssets()],
});
