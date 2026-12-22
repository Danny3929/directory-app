import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// jsdom cannot apply media queries, so this reads App.css. Measured in Chrome at
// 390 px (step 20): an owner's top bar was 201 px tall (four rows); with these
// rules it is 113 px (two rows, like a visitor's) and the page stays 390 px wide.
const css = readFileSync(new URL('./App.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

// The text inside the first "@media (max-width: 599px)" block that styles .site-nav.
function phoneBlock() {
  let at = css.indexOf('@media (max-width: 599px)');
  while (at !== -1) {
    let depth = 0;
    const open = css.indexOf('{', at);
    for (let i = open; i < css.length; i++) {
      if (css[i] === '{') depth++;
      if (css[i] === '}' && --depth === 0) {
        const block = css.slice(open + 1, i);
        if (block.includes('.site-nav')) return block;
        break;
      }
    }
    at = css.indexOf('@media (max-width: 599px)', at + 1);
  }
  return '';
}

const rule = (block, selector) => {
  const m = block.match(new RegExp(`(^|[},])\\s*${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`));
  return m ? m[2] : '';
};

describe('top bar on phones (DESIGN.md, Top bar)', () => {
  const block = phoneBlock();

  it('keeps the links on one row that scrolls sideways', () => {
    const nav = rule(block, '.site-nav');
    expect(nav).toMatch(/flex-wrap:\s*nowrap/);
    expect(nav).toMatch(/overflow-x:\s*auto/);
    // Without this the hidden email sits past the right edge and widens the page.
    expect(nav).toMatch(/position:\s*relative/);
  });

  it('hides the email from sight only, so screen readers still hear who is logged in', () => {
    const user = rule(block, '.nav-user');
    expect(user).toMatch(/clip-path:\s*inset\(50%\)/);
    expect(user).not.toMatch(/display:\s*none/);
  });
});
