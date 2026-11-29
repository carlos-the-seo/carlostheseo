# Blog-post OG cards (carlosmorones.com, CM Veloz brand)

Makes the 1200x630 social card for a blog post: grainy black background, small uptrend in the top-right corner, CM mark, "NOTES" label, a red accent bar, the post title in Archivo Expanded ExtraBold Italic caps (sized automatically to fit up to 4 lines), the date / read time, and carlosmorones.com.

Drop this folder into the repo as `scripts/og/`.

```
scripts/og/
  render_post_og.py
  fonts/   Archivo-ExpandedExtraBoldItalic.ttf, IBMPlexMono-Medium.ttf (+ OFL licenses)
  assets/  og-post-bg.jpg (background, 1200x630), cm-mark.svg (CM monogram)
```

## Setup
```
pip install fonttools uharfbuzz pillow cairosvg
```
`cairosvg` is only used when `rsvg-convert` (librsvg) isn't installed.

## Use
```
python3 scripts/og/render_post_og.py \
  --title "How I Monitor 24 SEO Clients Daily Without a Team" \
  --meta "May 10, 2026 / 8 min" \
  --out public/assets/og/blog/how-i-monitor-24-seo-clients-daily.jpg
```
- Use the post's frontmatter `title` and the date / readingTime as the site shows them ("MMM D, YYYY / N min").
- Output is JPG at quality 88 by default (about 280 KB). PNG works too, but it's about 880 KB because of the grain.
- `--svg card.svg` also saves the text layer as outlined vectors.
- A title that won't fit in 4 lines at 36 px stops with an error, so shorten it rather than shrinking it further.
- Then pass it to the layout: `ogImage={\`https://carlosmorones.com/assets/og/blog/${post.id}.jpg\`}`.

## Rules (from the brand kit)
Don't change the colours (Black #0A0A0A, Bone #ECE8E1, Steel #8A8A8A, one Signal Red #E5341D bar), the fonts, or the CM mark. Text is always converted to outlines, so the output never depends on system fonts.

## How the site picks a post's share image
`src/pages/blog/[slug].astro` uses, in order:
1. `ogImage` in the post's frontmatter (the "Social share image" field in Pages CMS)
2. `public/assets/og/blog/<slug>.jpg`, if it exists (the card this script makes)
3. The site default, set in `src/site.config.ts` (`DEFAULT_OG_IMAGE`)

So a post published from Pages CMS never ends up with a broken image; until a card is rendered for it, it uses the default.
