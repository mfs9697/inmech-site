// Component Preview: a separate Astro build that compiles demonstration pages
// against the real layouts, styles and classes in src/. Run it from the
// repository root through preview-build.mjs. It never writes to dist/.
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Used only for canonical links inside the layouts; nothing is published.
  site: 'https://inmech.kyiv.ua',
  base: '/',
  output: 'static',
  srcDir: './scripts/design-system/preview/src',
  // Deliberately absent: the laboratory server serves the repository public/
  // directory instead of copying several hundred megabytes on every build.
  publicDir: './scripts/design-system/preview/public',
  outDir: './.local/design-system/preview/dist',
  cacheDir: './.local/design-system/preview/cache'
});
