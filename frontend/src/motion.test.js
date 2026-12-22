import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// jsdom cannot apply media queries, so these tests read the stylesheets and
// check the motion rules from DESIGN.md are switched off for reduced motion.
const css = (name) => readFileSync(new URL(`./${name}`, import.meta.url), 'utf8');

// Every rule as { selector, body, media: [enclosing @media conditions] }.
function rules(text) {
  const out = [];
  const stack = [];
  let start = 0;
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, (c) => ' '.repeat(c.length));
  for (let i = 0; i < clean.length; i++) {
    if (clean[i] === '{') {
      stack.push({ head: clean.slice(start, i).trim(), from: i + 1 });
      start = i + 1;
    } else if (clean[i] === '}') {
      const block = stack.pop();
      if (block && !block.head.startsWith('@')) {
        out.push({
          selector: block.head,
          body: clean.slice(block.from, i),
          media: stack.filter((b) => b.head.startsWith('@media')).map((b) => b.head),
        });
      }
      start = i + 1;
    } else if (clean[i] === ';' && stack.length === 0) {
      start = i + 1;
    }
  }
  return out;
}

describe('motion follows prefers-reduced-motion', () => {
  it('only moves things on hover or press when the visitor allows motion', () => {
    const moving = rules(css('App.css')).filter(
      (r) => /:(hover|active)/.test(r.selector) && /transform\s*:\s*(?!none)/.test(r.body),
    );
    expect(moving.length).toBeGreaterThan(0); // photo zoom and button press exist
    for (const r of moving) {
      expect(r.media.join(' '), r.selector).toContain('prefers-reduced-motion: no-preference');
    }
  });

  it('zooms photos only on devices that can hover, so a tap on a phone does not stick', () => {
    const zooms = rules(css('App.css')).filter((r) => /:hover/.test(r.selector) && /scale\(/.test(r.body));
    expect(zooms.length).toBeGreaterThan(0);
    for (const r of zooms) expect(r.media.join(' '), r.selector).toContain('hover: hover');
  });

  it('turns off animations, transitions and smooth scrolling for reduced motion', () => {
    const reduced = rules(css('index.css')).find((r) =>
      r.media.some((m) => m.includes('prefers-reduced-motion: reduce')),
    );
    expect(reduced).toBeDefined();
    for (const prop of ['animation-duration', 'animation-iteration-count', 'transition-duration', 'scroll-behavior']) {
      expect(reduced.body).toContain(prop);
    }
  });
});
