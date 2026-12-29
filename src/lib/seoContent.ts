// Turns a rendered SEO Writer Markdown body into page sections.
// Copy text is not changed here. The only href change is CTA links to /free-seo-audit/#book-a-free-call,
// which point to the same page's own #book-a-free-call form (build rule). Each change is logged.

export interface FormSpec {
  fields: { name: string; label: string; type?: string; required?: boolean; textarea?: boolean }[];
  submitLabel: string;
}

const field = (name: string, label: string, required = true, extra: object = {}) => ({ name, label, required, ...extra });

// Field lists exactly as written in the copy's form sections.
const AUDIT_FIELDS = [
  field('name', 'Name'),
  field('email', 'Email', true, { type: 'email' }),
  field('website', 'Website'),
  field('trade', 'Trade'),
  field('city', 'Main city'),
  field('notes', 'Notes (optional)', false, { textarea: true }),
];
const AI_VISIBILITY_FIELDS = [
  field('business_name', 'Business name'),
  field('website', 'Website'),
  field('trade', 'Trade'),
  field('city', 'City'),
  field('services', 'Main services'),
  field('email', 'Email', true, { type: 'email' }),
];
const AI_TASK_FIELDS = [
  field('name', 'Name'),
  field('email', 'Email', true, { type: 'email' }),
  field('website', 'Website (optional)', false),
  field('task', 'The task you want off your plate', true, { textarea: true }),
];

export function formFor(slug: string): FormSpec {
  if (slug === 'ai-search-visibility') return { fields: AI_VISIBILITY_FIELDS, submitLabel: 'Book a free call' };
  if (slug === 'ai-automation' || slug === 'ai-consulting-small-business') return { fields: AI_TASK_FIELDS, submitLabel: 'Book a free call' };
  // Steering tweak: only /free-seo-audit/ says "Request my free audit".
  return { fields: AUDIT_FIELDS, submitLabel: slug === 'free-seo-audit' ? 'Request my free audit' : 'Book a free call' };
}

export interface CtaRewrite { page: string; text: string; from: string; to: string }

const strip = (h: string) => h.replace(/<[^>]+>/g, '').trim();

/** Markdown smart punctuation turned straight quotes into curly ones. Put back the straight ones from the copy. */
const straighten = (h: string) => h.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');

const CTA_P = /^<p>(<a href="([^"]+)">(Book a free call|Request a quote)<\/a>)(?:\s+or\s+(<a href="([^"]+)">(Book a free call|Request a quote)<\/a>))?<\/p>$/;

function ctaButtons(slug: string, p: string, rewrites: CtaRewrite[]): string | null {
  const m = p.match(CTA_P);
  if (!m) return null;
  const items: [string, string][] = [[m[2], m[3]]];
  if (m[5]) items.push([m[5], m[6]]);
  const btns = items.map(([href, text], i) => {
    if (href !== '#book-a-free-call') rewrites.push({ page: slug, text, from: href, to: '#book-a-free-call' });
    const ghost = items.length > 1 && i === 1;
    return `<a href="#book-a-free-call" class="btn ${ghost ? 'btn--ghost' : 'btn--accent'}" data-booking-link><span>${text}</span></a>`;
  });
  return `<p class="sp__cta">${btns.join('<span class="sp__or">or</span>')}</p>`;
}

function inlineCta(slug: string, b: string, rewrites: CtaRewrite[]): string {
  return b.replace(/<a href="\/free-seo-audit\/#book-a-free-call">(Book a free call|Request a quote)<\/a>/g, (_m, text) => {
    rewrites.push({ page: slug, text, from: '/free-seo-audit/#book-a-free-call', to: '#book-a-free-call' });
    return `<a href="#book-a-free-call" data-booking-link>${text}</a>`;
  });
}

function blocks(html: string): string[] {
  // Split into top-level blocks.
  return html.match(/<(p|ul|ol|table|blockquote|h3|h2|pre|div)[\s>][\s\S]*?<\/\1>/g) ?? [];
}

export interface Section {
  kind: 'body' | 'form' | 'faq';
  headingHtml: string;
  heading: string;
  blocks: string[]; // body blocks; for form sections, the text before the field list
  after: string[]; // form sections: text after the field list and button label
  faq: { q: string; a: string }[];
}

export function parseBody(slug: string, rawHtml: string, rewrites: CtaRewrite[]) {
  let html = straighten(rawHtml);
  // Custom heading anchors written as {#id} in the copy.
  html = html.replace(/<h2 id="[^"]*">(.*?)\s*\{#(book-a-free-call|free-ai-visibility-check)\}<\/h2>/g, '<h2 id="$2">$1</h2>');

  const firstH2 = html.search(/<h2[\s>]/);
  const heroHtml = firstH2 === -1 ? html : html.slice(0, firstH2);
  const hero = blocks(heroHtml).map((b) => inlineCta(slug, ctaButtons(slug, b, rewrites) ?? b, rewrites));

  const chunks = (firstH2 === -1 ? '' : html.slice(firstH2)).split(/(?=<h2[\s>])/).filter(Boolean);
  const sections: Section[] = [];
  for (const c of chunks) {
    const hm = c.match(/^<h2([^>]*)>([\s\S]*?)<\/h2>/)!;
    const headingHtml = hm[0];
    const heading = strip(hm[2]);
    const rest = c.slice(hm[0].length);
    const bs = blocks(rest);
    if (/id="book-a-free-call"/.test(hm[1])) {
      const ulIdx = bs.findIndex((b) => b.startsWith('<ul'));
      const before = bs.slice(0, ulIdx).map((b) => inlineCta(slug, ctaButtons(slug, b, rewrites) ?? b, rewrites));
      let after = bs.slice(ulIdx + 1).map((b) => inlineCta(slug, b, rewrites));
      if (after[0] && /^<p><strong>(Book a free call|Request a quote)<\/strong><\/p>$/.test(after[0])) after = after.slice(1);
      sections.push({ kind: 'form', headingHtml, heading, blocks: before, after, faq: [] });
    } else if (/^Frequently asked questions$/i.test(heading)) {
      const faq: { q: string; a: string }[] = [];
      for (const b of bs) {
        if (b.startsWith('<h3')) faq.push({ q: b.replace(/^<h3[^>]*>/, '').replace(/<\/h3>$/, ''), a: '' });
        else if (faq.length) faq[faq.length - 1].a += b;
      }
      sections.push({ kind: 'faq', headingHtml, heading, blocks: [], after: [], faq });
    } else {
      sections.push({ kind: 'body', headingHtml, heading, blocks: bs.map((b) => inlineCta(slug, ctaButtons(slug, b, rewrites) ?? b, rewrites)), after: [], faq: [] });
    }
  }
  return { hero, sections };
}
