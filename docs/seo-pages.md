# SEO pages (Dec 2026)

Carlos approved the Dec 29, 2026 launch of the homepage, /free-seo-audit/, /seo-consultant-riverside/,
/seo-temecula-murrieta-menifee/ and /seo-inland-empire/. The other seven pages are held in
src/config/held.ts and astro.config.mjs: noindex, unlinked and excluded from the sitemap.

## Where the copy lives

- Homepage: `src/content/home/home.md`
- The 11 landing pages: `src/content/seo-pages/<slug>.md` (file name = URL slug)

Each file has frontmatter `title`, `description` (meta), `h1`, `placeholder` and `faqJsonLd`
(the page's FAQPage JSON-LD, copied from the SEO Writer file). The Markdown body is the copy,
including the FAQ under `## Frequently asked questions`.

All pages render through `src/components/SeoLanding.astro` (route `src/pages/[seoPage].astro`,
homepage route `src/pages/index.astro`). `src/lib/seoContent.ts` splits the body into the hero,
sections and FAQ, turns standalone CTA paragraphs into buttons, and swaps the field list in a
`{#book-a-free-call}` section for the real form.

`placeholder: true` marks a stub: visible notice, noindex, left out of the sitemap. All 12 pages
are `placeholder: false` now, so all are in sitemap-0.xml.

## Switches to flip before going live

- `src/config/preview.ts`: `PREVIEW_NOINDEX = true` puts noindex on every page of this branch.
  Set it to false before merge, or the live site will be noindex.
- `src/config/booking.ts`: `BOOKING_MODE` decides where forms and booking buttons go
  ('preview' now, 'email' uses /api/contact, 'calendly' opens CALENDLY_URL).

## Nav and footer

`src/components/SiteNav.astro` and `src/components/SiteFooter.astro` follow SEO Writer nav.md.
They are used on the SEO pages, the homepage, the blog and thank-you.

## Forms

`src/components/BookingForm.astro`. Every page has a form at `#book-a-free-call`.
Pages whose copy has no form section (homepage and the SEO pages except /free-seo-audit/)
get the /free-seo-audit/ field list, under the heading "Book a free call".

## Old homepage

`src/home/home.html` is the previous homepage. It is no longer routed but kept for reference.
The partials in `src/partials/` and `src/lib/velozChrome.ts` were an earlier prep step and are unused.

## Production

PREVIEW_NOINDEX is false and BOOKING_MODE is email. Cloudflare Workers Builds deploys merges to main.
