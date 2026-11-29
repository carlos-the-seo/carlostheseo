#!/usr/bin/env python3
"""Blog-post OG card for carlosmorones.com (CM Veloz brand). 1200x630 JPG.

Usage:
  python3 render_post_og.py --title "How I Monitor 24 SEO Clients Daily Without a Team" \
      --meta "May 10, 2026 / 8 min" --out public/assets/og/blog/how-i-monitor-24-seo-clients-daily.jpg
  python3 render_post_og.py --title "..." --meta "..." --out card.jpg --svg card.svg   # also write the vector text layer

Everything it needs sits next to this file: fonts/ (Archivo Expanded ExtraBold Italic, IBM Plex Mono Medium, SIL OFL)
and assets/ (og-post-bg.jpg = black + grain + uptrend, cm-mark.svg = CM monogram path).
Deps: pip install fonttools uharfbuzz pillow cairosvg   (cairosvg is optional if `rsvg-convert` is on PATH).
All text is converted to vector outlines before rasterizing, so output never depends on system fonts.
"""
import argparse, io, os, re, shutil, subprocess, sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1200, 630
BONE, STEEL, RED = '#ECE8E1', '#8A8A8A', '#E5341D'
TITLE_SLOT = dict(x=72, y=215, w=960, h=300, max_size=76, min_size=36, leading=1.0)

class Font:
    def __init__(self, name):
        path = os.path.join(HERE, 'fonts', name)
        self.tt = TTFont(path); self.upm = self.tt['head'].unitsPerEm; self.gs = self.tt.getGlyphSet()
        self.order = self.tt.getGlyphOrder(); self.cmap = self.tt.getBestCmap()
        self.hbf = hb.Font(hb.Face(hb.Blob.from_file_path(path))); self.cap = self.tt['OS/2'].sCapHeight
    def shape(self, text, tracking=0.0):
        missing = [c for c in text if c != ' ' and ord(c) not in self.cmap]
        if missing: raise SystemExit(f'font has no glyph for {missing!r}; rephrase the title')
        buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(self.hbf, buf, {'kern': True, 'liga': True})
        out, x, n = [], 0, len(buf.glyph_infos)
        for i, (gi, gp) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
            out.append((self.order[gi.codepoint], x + gp.x_offset, gp.y_offset)); x += gp.x_advance + (tracking * self.upm if i < n - 1 else 0)
        return out, x
    def width(self, text, size, tracking=0.0): return self.shape(text, tracking)[1] * size / self.upm
    def path(self, text, size, x, y, fill, anchor='start', tracking=0.0):
        glyphs, total = self.shape(text, tracking); s = size / self.upm
        x0 = x - (total * s if anchor == 'end' else 0); parts = []
        for g, gx, gy in glyphs:
            pen = SVGPathPen(self.gs); self.gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x0 + gx * s, y - gy * s))); parts.append(pen.getCommands())
        return f'<path fill="{fill}" d="{" ".join(p for p in parts if p)}"/>'

HEAD = Font('Archivo-ExpandedExtraBoldItalic.ttf'); MONO = Font('IBMPlexMono-Medium.ttf')
def label(t, size, x, y, col, anchor='start'): return MONO.path(t.upper(), size, x, y, col, anchor, tracking=0.16)

def fit_title(title):
    sl = TITLE_SLOT
    for size in range(sl['max_size'], sl['min_size'] - 1, -2):
        words, lines, cur = title.upper().split(), [], ''
        for w in words:
            t = (cur + ' ' + w).strip()
            if HEAD.width(t, size) <= sl['w'] or not cur: cur = t
            else: lines.append(cur); cur = w
        lines.append(cur)
        if len(lines) * size * sl['leading'] <= sl['h'] and all(HEAD.width(l, size) <= sl['w'] for l in lines): return size, lines
    raise SystemExit('title too long for the card (max ~4 lines at 36px); shorten it')

def mark(x, y, height):
    svg = open(os.path.join(HERE, 'assets', 'cm-mark.svg')).read()
    d = re.search(r' d="([^"]+)"', svg).group(1); s = height / 100
    return f'<g transform="translate({x},{y}) scale({s:.4f})"><path fill="{BONE}" fill-rule="evenodd" d="{d}"/></g>'

def text_layer(title, meta):
    size, lines = fit_title(title)
    out = [mark(72, 64, 44), label('Notes', 16, 168, 96, STEEL), f'<rect x="72" y="176" width="64" height="7" fill="{RED}"/>']
    y = TITLE_SLOT['y'] + HEAD.cap * size / HEAD.upm
    for l in lines: out.append(HEAD.path(l, size, TITLE_SLOT['x'], y, BONE)); y += size * TITLE_SLOT['leading']
    if meta: out.append(label(meta, 17, 72, 562, STEEL))
    out.append(label('carlosmorones.com', 17, 1128, 562, BONE, 'end'))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(out)}</svg>'

def rasterize(svg):
    if shutil.which('rsvg-convert'):
        return subprocess.run(['rsvg-convert', '-w', str(W), '-h', str(H), '-f', 'png'], input=svg.encode(), capture_output=True, check=True).stdout
    import cairosvg
    return cairosvg.svg2png(bytestring=svg.encode(), output_width=W, output_height=H)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--title', required=True); ap.add_argument('--meta', default='', help='e.g. "May 10, 2026 / 8 min"')
    ap.add_argument('--out', required=True, help='.jpg (recommended) or .png'); ap.add_argument('--svg', help='also save the vector text layer')
    ap.add_argument('--quality', type=int, default=88)
    a = ap.parse_args()
    svg = text_layer(a.title, a.meta)
    if a.svg: open(a.svg, 'w').write(svg)
    bg = Image.open(os.path.join(HERE, 'assets', 'og-post-bg.jpg')).convert('RGBA')
    bg.alpha_composite(Image.open(io.BytesIO(rasterize(svg))).convert('RGBA'))
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    if a.out.lower().endswith('.png'): bg.convert('RGB').save(a.out, optimize=True)
    else: bg.convert('RGB').save(a.out, quality=a.quality, optimize=True, progressive=True)
    print(a.out)

if __name__ == '__main__': main()
