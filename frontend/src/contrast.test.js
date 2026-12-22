import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// The colour pairs the pages use, checked against WCAG 2.2: 4.5:1 for text,
// 3:1 for the edges of fields and buttons. Reads the real tokens in index.css,
// so changing a colour that breaks a pair fails here.
const css = (name) => readFileSync(new URL(`./${name}`, import.meta.url), 'utf8');

function tokens(block) {
  const out = {};
  for (const [, name, hex] of block.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})/gi)) out[name] = hex;
  return out;
}

const index = css('index.css');
const darkStart = index.indexOf('@media (prefers-color-scheme: dark)');
const light = tokens(index.slice(0, darkStart));
const dark = { ...light, ...tokens(index.slice(darkStart)) };

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const TEXT = [
  ['text', 'bg'], ['text', 'surface'], ['muted', 'bg'], ['muted', 'surface'],
  ['accent', 'bg'], ['accent', 'surface'], ['accent-text', 'accent'], ['accent-text', 'accent-hover'],
  ['accent-soft-text', 'accent-soft'], ['warn', 'bg'], ['warn', 'surface'], ['danger', 'bg'], ['danger', 'surface'],
];
const EDGES = [['border', 'bg'], ['border', 'surface'], ['accent', 'bg']];

describe.each([['light', light], ['dark', dark]])('%s colours', (_, t) => {
  it.each(TEXT)('%s text on %s is at least 4.5:1', (fg, bg) => {
    expect(t[fg], fg).toBeDefined();
    expect(ratio(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5);
  });
  it.each(EDGES)('%s edge on %s is at least 3:1', (fg, bg) => {
    expect(ratio(t[fg], t[bg])).toBeGreaterThanOrEqual(3);
  });
});

describe('field edges', () => {
  it('the search bar edge uses the border colour, not the faint hairline', () => {
    const rule = css('App.css').match(/\n\.search-pill \{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/border:\s*1px solid var\(--color-border\)/);
  });
});
