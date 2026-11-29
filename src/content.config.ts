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

export const collections = { blog };
