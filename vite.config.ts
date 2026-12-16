import { defineConfig, type Plugin } from 'vite';

/** Node's process.env, without pulling in @types/node for one value. */
declare const process: { env: Record<string, string | undefined> };

// Feature flag default (see src/features.ts), so index.html's %VITE_FEATURE_UNSLOP% is always defined.
process.env.VITE_FEATURE_UNSLOP ??= 'false';

/**
 * Injects <link rel="preload"> tags for the fonts the hero needs on first paint.
 * Font files get hashed names at build time, so we look them up in the bundle.
 */
function preloadHeroFonts(fontNames: string[]): Plugin {
  let base = '/';
  return {
    name: 'eyepollution:preload-hero-fonts',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return [];
        return Object.keys(ctx.bundle)
          .filter((file) => file.endsWith('.woff2') && fontNames.some((name) => file.includes(name)))
          .map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: base + file, crossorigin: '' },
            injectTo: 'head' as const,
          }));
      },
    },
  };
}

export default defineConfig({
  // GitHub Pages serves the site from /<repo>/; the deploy workflow sets BASE_PATH.
  base: process.env.BASE_PATH || '/',
  plugins: [
    preloadHeroFonts(['anton-latin-400', 'archivo-black-latin-400', 'barlow-condensed-latin-700-normal', 'barlow-condensed-latin-800-italic']),
  ],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
  },
});
