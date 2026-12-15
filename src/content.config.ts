import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.date(),
    tags: z.array(z.string()).default([]),
    readingTime: z.string().optional(),
    draft: z.boolean().default(false),
    // Optional social share image (1200x630). Leave empty to use /assets/og/blog/<slug>.jpg or the site default.
    ogImage: z.string().optional(),
  }),
});


// SEO landing pages (Dec 2026): one Markdown file per page in src/content/seo-pages/.
// The file name is the URL slug, e.g. roofing-seo.md is served at /roofing-seo/.
// The homepage rewrite lives in src/content/home/home.md and uses the same schema.
const seoPageSchema = z.object({
  // <title> and og:title, exactly as in the copy.
  title: z.string(),
  // Meta description, exactly as in the copy.
  description: z.string(),
  // Page H1, exactly as in the copy.
  h1: z.string(),
  // The page's FAQPage JSON-LD, copied from the copy file.
  faqJsonLd: z.string().optional(),
  // true = placeholder stub: visible notice, noindex, left out of the sitemap.
  placeholder: z.boolean().default(true),
});

const seoPages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/seo-pages' }),
  schema: seoPageSchema,
});

const homePage = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/home' }),
  schema: seoPageSchema,
});

export const collections = { blog, seoPages, homePage };
