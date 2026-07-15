// @ts-check
import { defineConfig } from 'astro/config';

// Static output (default). No backend, no integrations — nothing to breach,
// which is itself part of the zero-capture guarantee. See docs/ARCHITECTURE.md.
export default defineConfig({
  // Needed only so og:image can be an absolute URL — LinkedIn and some other
  // scrapers won't resolve a relative one. Not a network dependency.
  site: 'https://cuba-kena.netlify.app',
});
