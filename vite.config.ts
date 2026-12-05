import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import process from 'node:process';
import {defineConfig, type HtmlTagDescriptor, type Plugin} from 'vite';

function parseOrigin(candidate: string | undefined): string | null {
  const trimmed = candidate?.trim();
  if (!trimmed) return null;

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    return new URL(withProtocol).origin;
  } catch {
    return null;
  }
}

function resolveDeploymentOrigin(): string | null {
  const vercelCandidates =
    process.env.VERCEL_ENV === 'production'
      ? [process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL]
      : process.env.VERCEL_ENV
      ? [process.env.VERCEL_BRANCH_URL, process.env.VERCEL_URL]
      : [
          process.env.VERCEL_PROJECT_PRODUCTION_URL,
          process.env.VERCEL_BRANCH_URL,
          process.env.VERCEL_URL,
        ];

  const candidates = [
    process.env.SITE_URL,
    process.env.VITE_SITE_URL,
    ...vercelCandidates,
    process.env.URL,
    process.env.CF_PAGES_URL,
  ];

  for (const candidate of candidates) {
    const origin = parseOrigin(candidate);
    if (origin) return origin;
  }

  return null;
}

function socialMetaOriginPlugin(): Plugin {
  return {
    name: 'verin-social-meta-origin',
    transformIndexHtml(html, ctx) {
      const origin = resolveDeploymentOrigin();
      if (!origin) return html;

      const targetPath = ctx.filename || ctx.path || ctx.originalUrl || '';
      const isPitchDeck = /(?:^|[\\/])pitch-deck(?:\.html)?(?:[?#]|$)/i.test(targetPath);
      const pageUrl = isPitchDeck ? `${origin}/pitch-deck` : `${origin}/`;
      const ogImageUrl = `${origin}/og-image.jpg`;

      let updatedHtml = html.replaceAll('content="/og-image.jpg"', `content="${ogImageUrl}"`);
      if (ogImageUrl.startsWith('https://')) {
        updatedHtml = updatedHtml.replace(
          `<meta property="og:image" content="${ogImageUrl}" />`,
          `<meta property="og:image" content="${ogImageUrl}" />\n    <meta property="og:image:secure_url" content="${ogImageUrl}" />`
        );
      }

      const tags: HtmlTagDescriptor[] = [
        {tag: 'link', attrs: {rel: 'canonical', href: pageUrl}, injectTo: 'head'},
        {tag: 'meta', attrs: {property: 'og:url', content: pageUrl}, injectTo: 'head'},
      ];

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
