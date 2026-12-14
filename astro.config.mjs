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
export default defineConfig({
  site: 'https://carlosmorones.com',
  trailingSlash: 'ignore',
  redirects: {
    '/about': { status: 301, destination: '/#about' },
    '/services': { status: 301, destination: '/#services' },
    '/contact': { status: 301, destination: '/#contact' },
    '/tools': { status: 301, destination: '/#systems' },
    '/case-studies': { status: 301, destination: '/#systems' },
    '/blog/how-i-monitor-24-seo-clients-daily': { status: 301, destination: '/blog/how-i-monitor-seo-clients-daily/' },
  },
  integrations: [react(), sitemap({ filter: (page) => !page.includes('/thank-you') && !seoStubPaths.includes(new URL(page).pathname.replace(/\/?$/, '/')) })],

  vite: {
    plugins: [tailwindcss()],
    define: { __OG_BLOG_SLUGS__: JSON.stringify(ogBlogSlugs) },
  },

  adapter: cloudflare()
});