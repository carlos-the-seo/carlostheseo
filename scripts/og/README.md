# Blog social cards (CM Veloz)

Each post's share image lives at `public/assets/og/blog/<slug>.jpg` (1200x630). `src/pages/blog/[slug].astro` picks the image in this order:

1. `ogImage` in the post's frontmatter (the "Social share image" field in Pages CMS)
2. `public/assets/og/blog/<slug>.jpg`, if it exists
3. The site default, `/assets/og-carlos-v2.jpg`

So a post published from Pages CMS never ends up with a broken image. Until a card is rendered for it, it uses the default.

## New post

```bash
scripts/og/new-post-og.sh <slug> "<Post title>" "<Mon D, YYYY / N min>"
# e.g. scripts/og/new-post-og.sh my-new-post "My new post" "Dec 4, 2026 / 7 min"
```

Commit the new jpg. The title is drawn as outlined vector paths (Archivo Expanded ExtraBold Italic), never live text.

`render_post_og_v2.py` is Brand Designer's renderer. It needs the brand asset source (`build_v2.py`, `uptrend.py`, `build_site_assets.py` and the brand kit's lettering scripts) at `$BRAND_SRC` (default `/workspace/brand-design/2026-11-29-site-assets/source`). It also needs python3 with Pillow, numpy, shapely, fonttools and uharfbuzz, plus `rsvg-convert`. It does not run in Workers Builds. Run it locally or ask Brand Designer.
