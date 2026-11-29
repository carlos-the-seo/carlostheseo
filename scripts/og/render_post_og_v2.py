"""v2 (uptrend corner). Usage: python3 render_post_og_v2.py <slug> "<Post title>" "<MMM D, YYYY / N min>" -> finals/og-blog/og-post-<slug>-v2-1200x630.png"""
import sys
from build_v2 import post_og_v2
if len(sys.argv) != 4: sys.exit(__doc__)
post_og_v2(sys.argv[2], sys.argv[3], sys.argv[1]); print('ok')
