// Check the shared favicon declaration and the approved Zero 2 outline.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const SRC = 'design/Portfolio.dc.html';
const BUILT = 'index.html';
// Pin the chosen outline independently of SVG formatting and theme colors.
const OUTLINE_SHA256 = '84f77dd477167d2f6baa6de4f21389c16de8cfbbbe7882b7be0c5da715546609';

const failures = [];
const fail = (msg) => failures.push(msg);

// ---------------------------------------------------------------- the source rule: declared in the helmet

const src = readFileSync(SRC, 'utf8');
const helmet = src.match(/<helmet\s*>([\s\S]*?)<\/helmet\s*>/i);
if (!helmet) {
  console.error('check-favicon: no <helmet> block in ' + SRC + ', so nothing reaches the head at all');
  process.exit(1);
}

const dom = new JSDOM('<!doctype html><body></body>');
const parse = (html) => {
  const host = dom.window.document.createElement('div');
  host.innerHTML = html;
  return host;
};

// rel is a token list: rel="icon shortcut" and rel="shortcut icon" are the same declaration
const iconLinks = (host) => [...host.querySelectorAll('link[rel]')]
  .filter((el) => el.getAttribute('rel').toLowerCase().split(/\s+/).includes('icon'));

const declared = iconLinks(parse(helmet[1]));
if (!declared.length) {
  fail('the helmet block in ' + SRC + ' declares no <link rel="icon">, so every page load falls back to ' +
    'requesting /favicon.ico and takes the 404 for it');
}
if (declared.length > 1) {
  fail(declared.length + ' icon links are declared. One mark, one declaration: a browser picks among them by ' +
    'rules that differ between engines, so which icon the tab shows stops being something this repo decides');
}

const href = declared.length ? declared[0].getAttribute('href') : null;
if (declared.length && !href) fail('the icon link carries no href');
if (href && /^(https?:)?\/\//.test(href)) {
  fail('the icon is loaded from ' + href + '. Everything this site serves is its own file: vendor/ holds the ' +
    'pinned third-party code and nothing is fetched from a CDN');
}

// the head the build actually wrote. A link edited into index.html by hand survives until the next build, and
// this is what says so.
const built = iconLinks(parse(readFileSync(BUILT, 'utf8')));
if (declared.length && !built.length) {
  fail(BUILT + ' carries no icon link although the helmet declares one: the built pair is stale, run `npm run build`');
}
if (built.length && href && built[0].getAttribute('href') !== href) {
  fail(BUILT + ' points at ' + built[0].getAttribute('href') + ' but the helmet declares ' + href +
    ': the built pair is stale, run `npm run build`');
}

// Check the SVG as served, including the transparent margin and both ink colors.
if (href && href !== './favicon.svg') {
  fail('The portal should use ./favicon.svg, the same file as the CV and research pages');
} else if (!existsSync('favicon.svg')) {
  fail('Missing favicon.svg');
} else {
  const doc = new dom.window.DOMParser().parseFromString(readFileSync('favicon.svg', 'utf8'), 'image/svg+xml');
  const svg = doc.documentElement;
  if (svg.localName !== 'svg' || svg.getAttribute('viewBox') !== '0 0 16 16') {
    fail('Expected the 16 by 16 viewBox used by the Zero 2 contour');
  }
  const marks = [...svg.children].filter(el => !['style', 'title', 'desc'].includes(el.localName));
  const outline = marks[0];
  if (marks.length !== 1 || outline.localName !== 'path') {
    fail('The favicon should paint a single path');
  } else {
    const data = outline.getAttribute('d') || '';
    if (createHash('sha256').update(data).digest('hex') !== OUTLINE_SHA256) {
      fail('The favicon path differs from the selected Zero 2 outline');
    }
    if (outline.getAttributeNames().some(name => name !== 'd')) {
      fail('The path should inherit its color from the SVG and have no additional attributes');
    }
  }
  const css = svg.querySelector('style')?.textContent.replace(/\s/g, '');
  if (svg.getAttribute('fill') !== '#1d1e1c' || css !== '@media(prefers-color-scheme:dark){svg{fill:#f4f3ee}}') {
    fail('Expected dark ink in light mode and light ink in dark mode');
  }
}

// ---------------------------------------------------------------- report

if (failures.length) {
  console.error('check-favicon: ' + failures.length + ' failure' + (failures.length === 1 ? '' : 's'));
  for (const f of failures) console.error('  - ' + f);
  process.exit(1);
}
console.log('check-favicon: ' + BUILT + ' uses the Zero 2 contour in both color schemes');
