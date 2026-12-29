// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import { readdirSync, readFileSync } from 'node:fs';

// Blog posts that have a rendered social card in public/assets/og/blog/<slug>.jpg
// (see scripts/og/README.md). Read here, in Node, because pages prerender inside workerd.
const ogBlogSlugs = readdirSync(new URL('./public/assets/og/blog/', import.meta.url))
  .filter((f) => f.endsWith('.jpg'))
  .map((f) => f.replace(/\.jpg$/, ''));

// SEO landing pages still marked `placeholder: true` in src/content/seo-pages/*.md stay out of the sitemap.
const seoStubPaths = readdirSync(new URL('./src/content/seo-pages/', import.meta.url))
  .filter((f) => f.endsWith('.md'))
  .filter((f) => {
    const fm = readFileSync(new URL('./src/content/seo-pages/' + f, import.meta.url), 'utf8').split(/^---\s*$/m)[1] ?? '';
    return !/^placeholder:\s*false\s*$/m.test(fm);
  })
  .map((f) => '/' + f.replace(/\.md$/, '') + '/');

// https://astro.build/config
// Pages held back from this launch: noindex, unlinked and excluded from the sitemap (see src/config/held.ts).
const heldPaths = ['/seo-for-contractors/', '/roofing-seo/', '/hvac-seo/', '/plumber-seo/', '/ai-search-visibility/', '/ai-automation/', '/ai-consulting-small-business/'];

export default defineConfig({
  site: 'https://carlosmorones.com',
  trailingSlash: 'ignore',
  redirects: {
    '/about': { status: 301, destination: '/#about-carlos' },
    '/services': { status: 301, destination: '/#what-does-an-seo-consultant-do-for-my-business' },
    '/contact': { status: 301, destination: '/#book-a-free-call' },
    '/tools': { status: 301, destination: '/' },
    '/case-studies': { status: 301, destination: '/' },
    '/blog/how-i-monitor-24-seo-clients-daily': { status: 301, destination: '/blog/how-i-monitor-seo-clients-daily/' },
  },
  integrations: [react(), sitemap({ filter: (page) => !page.includes('/thank-you') && ![...seoStubPaths, ...heldPaths].includes(new URL(page).pathname.replace(/\/?$/, '/')) })],

  vite: {
    plugins: [tailwindcss()],
    define: { __OG_BLOG_SLUGS__: JSON.stringify(ogBlogSlugs) },
  },

  adapter: cloudflare()
});