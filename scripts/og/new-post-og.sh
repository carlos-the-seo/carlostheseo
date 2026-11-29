#!/usr/bin/env bash
# Render the CM Veloz social card for a new blog post and drop it where the site picks it up.
# Usage: scripts/og/new-post-og.sh <slug> "<Post title>" "<Mon D, YYYY / N min>"
#   e.g. scripts/og/new-post-og.sh my-new-post "My new post" "Dec 4, 2026 / 7 min"
# Output: public/assets/og/blog/<slug>.jpg (1200x630). [slug].astro uses it automatically.
set -euo pipefail
[ $# -eq 3 ] || { sed -n '2,5p' "$0"; exit 1; }
SLUG="$1"; TITLE="$2"; META="$3"
BRAND_SRC="${BRAND_SRC:-/workspace/brand-design/2026-11-29-site-assets/source}"
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
[ -f "$BRAND_SRC/build_v2.py" ] || { echo "Brand asset source not found at $BRAND_SRC (set BRAND_SRC)"; exit 1; }
cp "$REPO/scripts/og/render_post_og_v2.py" "$BRAND_SRC/render_post_og_v2.py"
(cd "$BRAND_SRC" && python3 render_post_og_v2.py "$SLUG" "$TITLE" "$META")
PNG="$BRAND_SRC/../finals/og-blog/og-post-$SLUG-v2-1200x630.png"
python3 -c "from PIL import Image; Image.open('$PNG').convert('RGB').save('$REPO/public/assets/og/blog/$SLUG.jpg', quality=88, optimize=True, progressive=True)"
echo "Wrote public/assets/og/blog/$SLUG.jpg"
