import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {works} from './research.mjs';

const read = file=>readFileSync(file,'utf8');
const origin = 'https://'+read('CNAME').trim();
const sitemap = new JSDOM(read('sitemap.xml'),{contentType:'text/xml'}).window.document;
const urls = [...sitemap.querySelectorAll('loc')].map(n=>n.textContent);
test('River is public at the root and the old portal stays local',()=>{
  const page=new JSDOM(read('index.html')).window.document;
  assert.equal(page.body.dataset.portfolio,'river');
  assert.equal(page.querySelector('meta[name="robots"]'),null);
  assert.ok(page.querySelector('script[src="./concepts/river.js"]'));
  for(const el of page.querySelectorAll('script[src],link[rel=stylesheet]')){
    const file=el.getAttribute('src')||el.getAttribute('href');
    assert.ok(existsSync(file),file);
  }
  assert.ok(!existsSync('pond.html'));
  assert.ok(!existsSync('app.js'));
  assert.ok(!read('concepts/sky.js').includes('pond.html'));
  assert.ok(!read('concepts/folio.js').includes('pond.html'));
  const cv=new JSDOM(read('cv.html')).window.document;
  assert.ok(cv.querySelector('main[data-screen-label="CV"] .cv-row'));
  assert.equal(cv.querySelector('h1').textContent,JSON.parse(read('cv.json')).basics.name);
  assert.equal(cv.querySelector('script'),null);
  assert.ok(cv.querySelector('a[href="./#river/about"]'));
});
test('sitemap and public crawl rules agree',()=>{
  assert.deepEqual(urls,[origin+'/',origin+'/research/',...works.map(w=>origin+'/research/'+w.slug+'/')]);
  assert.ok(read('robots.txt').includes('Sitemap: '+origin+'/sitemap.xml'));
  assert.ok(read('research/index.html').includes('href="/cv.html"'));
});
for(const url of urls) test('static discovery at '+url,()=>{
  const folder = new URL(url).pathname.slice(1);
  const doc = new JSDOM(read(folder+'index.html'),{url}).window.document;
  assert.equal(doc.querySelector('link[rel=canonical]').href,url);
  assert.equal(doc.querySelectorAll('h1').length,1);
  const data = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
  assert.equal(data.url,url);
  for(const el of doc.querySelectorAll('a[href],img[src],link[rel=stylesheet]')) {
    const target = new URL(el.href||el.src);
    if(target.origin!==origin) continue;
    const path = target.pathname.slice(1);
    assert.ok(existsSync(path.endsWith('/')||!path ? path+'index.html' : path),target.href);
  }
  if(url===origin+'/' || url===origin+'/research/') {
    for(const w of works) assert.ok(doc.querySelector('a[href="/research/'+w.slug+'/"]'));
    return;
  }
  const w=works.find(p=>url.endsWith('/'+p.slug+'/'));
  assert.equal(data.name,doc.querySelector('h1').textContent);
  assert.deepEqual(data.author.map(a=>a.name),w.authors);
  assert.ok(read(folder+'cite.bib').includes(w.authors.join(' and ')));
  assert.ok(read(folder+'cite.bib').includes(data.name));
  if(w.paper) {
    assert.equal(doc.querySelector('[name=citation_title]').content,data.name);
    assert.deepEqual([...doc.querySelectorAll('[name=citation_author]')].map(a=>a.content),w.authors);
    assert.equal(doc.querySelector('[name=citation_pdf_url]').content,doc.querySelector('nav a').href);
  }
});
