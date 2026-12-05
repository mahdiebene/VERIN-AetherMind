import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import process from 'node:process';
import {defineConfig, type HtmlTagDescriptor, type Plugin} from 'vite';

function resolveDeploymentOrigin(): string | null {
  const raw =
    process.env.SITE_URL ||
    process.env.VITE_SITE_URL ||
    (process.env.VERCEL_ENV === 'production'
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
      : process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL) ||
    process.env.URL ||
    process.env.CF_PAGES_URL;

  const trimmed = raw?.trim();
  if (!trimmed) return null;

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    return new URL(withProtocol).origin;
  } catch {
    return null;
  }
}

function socialMetaOriginPlugin(): Plugin {
  return {
    name: 'verin-social-meta-origin',
    transformIndexHtml(html, ctx) {
      const origin = resolveDeploymentOrigin();
      if (!origin) return html;

      const isPitchDeck =
        ctx.filename?.endsWith('pitch-deck.html') || ctx.path?.endsWith('pitch-deck.html');
      const pageUrl = isPitchDeck ? `${origin}/pitch-deck` : `${origin}/`;
      const ogImageUrl = `${origin}/og-image.jpg`;

      const updatedHtml = html.replaceAll('content="/og-image.jpg"', `content="${ogImageUrl}"`);

      const tags: HtmlTagDescriptor[] = [
        {tag: 'link', attrs: {rel: 'canonical', href: pageUrl}, injectTo: 'head'},
        {tag: 'meta', attrs: {property: 'og:url', content: pageUrl}, injectTo: 'head'},
      ];

      if (ogImageUrl.startsWith('https://')) {
        tags.push({
          tag: 'meta',
          attrs: {property: 'og:image:secure_url', content: ogImageUrl},
          injectTo: 'head',
        });
      }

      return {html: updatedHtml, tags};
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), socialMetaOriginPlugin()],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(import.meta.dirname, 'index.html'),
          deck: path.resolve(import.meta.dirname, 'pitch-deck.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
  };
});
