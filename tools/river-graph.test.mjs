import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {pslProjects} from '../concepts/psl.mjs';

function openIndex(reduceMotion=true,production=false){
  const read=file=>readFileSync((production?'':'concepts/')+file,'utf8');
  const {window}=new JSDOM(read('index.html'),{
    url:'http://localhost/?view=grid#river/index',runScripts:'outside-only',pretendToBeVisual:true
  });
  const {document}=window;
  // Run the selected portal without painting the homepage or List canvas.
  window.matchMedia=query=>({matches:query.includes('reduced-motion')?reduceMotion:true,addEventListener(){},removeEventListener(){}});
  window.ResizeObserver=class {observe(){} disconnect(){}};
  window.scrollTo=()=>{};
  window.HTMLDialogElement.prototype.close=()=>{};
  const scripts=[...document.scripts].filter(el=>el.src).map(el=>read(el.getAttribute('src')));
  const notes=window.eval(scripts.join('\n')+`
    function pixelRiver(){return {resize(){},paint(){}}}
    function riverPrint(){return {show(){},destroy(){}}}
    riverNotes`);
  const one=selector=>document.querySelector(selector);
  const all=selector=>[...document.querySelectorAll(selector)];
  return {window,notes,one,all};
}

test('Agent Usage Stat isolates one session without changing the comparison day',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    const entry=one('.river-thumb[data-work="agent-usage-stat"]').closest('button');
    assert.equal(entry.querySelector('time').getAttribute('datetime'),'2026-08');
    entry.click();
    assert.match(one('.usage-story .by').textContent,/Developed May–September 2026/);
    assert.match(one('.usage-source').textContent,/November 30 to December 27, 2026/);
    const readCount=()=>Number(one('.uc-status strong').textContent);
    assert.equal(all('.uc-day').length,28);
    assert.equal(readCount(),18);
    one('[data-set=mode] [data-index="1"]').click();
    assert.equal(readCount(),5);
    one('[data-set=mode] [data-index="2"]').click();
    assert.equal(readCount(),2);
    one('[data-jump="3,15"]').click();
    assert.equal(readCount(),18);
    one('[data-set=mode] [data-index="0"]').click();
    one('[data-jump="13,4"]').click();
    one('[data-set=scale] [data-index="1"]').click();
    assert.equal(all('.uc-day').length,7);
    const sunday=all('.uc-day:last-child i').filter(el=>parseFloat(el.style.top)===0);
    assert.equal(sunday.length,4);
    assert.equal(new Set(sunday.map(el=>el.style.left)).size,4);
    one('.uc-follow').click();
    assert.equal(all('.uc-day:has(.uc-long)').length,4);
    assert.equal(one('.uc-reading strong').textContent,'97%');
    one('.uc-presets [value="15"]').click();
    assert.equal(one('.uc-reading strong').textContent,'17%');
    const mix=one('.usage-mixture input');
    for(const [value,peak,night] of [
      ['0','12:00','9%'],['60','12:00','48%'],['61','23:00','48%'],['100','23:00','74%']
    ]){
      mix.value=value;
      mix.dispatchEvent(new window.Event('input'));
      assert.equal(one('.uc-balance output').textContent,peak+' peak');
      assert.ok(one('.uc-balance span').textContent.startsWith(night));
    }
    for(const figure of all('.usage-views')){
      for(const button of figure.querySelectorAll('.usage-switch button')){
        button.click();
        assert.equal(button.getAttribute('aria-pressed'),'true');
        assert.equal(figure.querySelectorAll('[aria-live] > div:not([hidden])').length,1);
      }
    }
    assert.equal(all('.usage-margins .usage-late').length,10);
    const omit=one('.usage-peaks select');
    assert.match(one('.usage-peaks output').textContent,/4 p.m. leads/);
    omit.value='0';
    omit.dispatchEvent(new window.Event('change'));
    assert.match(one('.usage-peaks output').textContent,/3 p.m. leads/);
    const labels=()=>all('.usage-trace .usage-row span').map(el=>el.textContent);
    const before=['705.2M · 24 hours','704.3M · 13 hours'];
    assert.deepEqual(labels(),before);
    one('.usage-pair button:last-child').click();
    assert.deepEqual(labels(),['357.7M · 15 hours',before[1]]);
    one('.usage-pair button:first-child').click();
    assert.deepEqual(labels(),before);
    one('.usage-compare button:last-child').click();
    assert.match(one('.usage-compare [aria-live] > div:not([hidden])').textContent,/18 afternoons/);
    for(const image of all('.usage-screen img,.usage-screen source')){
      const path=image.getAttribute('src')||image.getAttribute('srcset');
      assert.match(path,/^\.\.\/assets\/agent-usage-stat\/[\w-]+\.png$/);
      assert.ok(readFileSync('concepts/'+path).length>0);
    }
    one('.usage-story .back').click();
    assert.ok(one('.river-thumb[data-work="agent-usage-stat"]'));
  }finally{window.close()}
});

test('The public portal offers Chart and leaves Graph in the study',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    const inventory=all('.river-thumb').map(el=>el.dataset.work);
    assert.ok(inventory.length>0);
    assert.deepEqual(all('.river-views button').map(b=>b.dataset.view),['list','grid','chart']);
    assert.equal(one('.river-mast [data-page="graph"]'),null);
    one('[data-view="chart"]').click();
    assert.equal(one('[data-view="chart"]').getAttribute('aria-pressed'),'true');
    assert.deepEqual(all('.chart-mark').map(el=>el.dataset.slug).sort(),inventory.sort());
    assert.equal(all('.chart-label').length,inventory.length);
    assert.equal(one('.chart-mark .river-paper'),null);
    one('.chart-mark[data-slug="koi-pond"]').click();
    assert.match(one('.chart-credit').textContent,/Dec 27, 2026/);
    one('[data-view="grid"]').click();
    assert.ok(one('.river-grid'));
  }finally{window.close()}
});

test('Penn design projects open from Research with credits and local illustrations',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    one('.river-entries [data-page="group1"]').click();
    for(const project of pslProjects){
      one(`.river-thumb[data-work="${project.slug}"]`).closest('button').click();
      assert.equal(window.location.hash,'#river/research/'+project.slug);
      assert.equal(one('.river-leaf .river-name[data-page="home"]').textContent,'Yiliang Shao');
      assert.equal(one('.river-leaf .river-name svg'),null);
      assert.ok(one('article .back[data-page="return"] svg'));
      assert.equal(one('article h2').textContent,project.name);
      assert.equal(one('article .by').textContent,project.by);
      assert.match(one('article .project-pi').textContent,/Masoud Akbarzadeh/);
      assert.ok(one('article').textContent.includes(project.contribution));
      assert.equal(one('article a').href,project.url);
      assert.equal(all('article figcaption').length,project.more.length);
      const images=all('article img');
      const tiles=project.more.flatMap(figure=>figure.tiles);
      assert.deepEqual(all('.project-tiles img').map(img=>img.alt),tiles.map(([,alt])=>alt));
      assert.equal(images.length,tiles.length+1);
      assert.equal(all('.project-tiles button').length,tiles.length);
      for(const image of images){
        assert.ok(image.alt);
        assert.ok(readFileSync('.'+new URL(image.src).pathname).length);
      }
      one('.river-credit .back').click();
      assert.equal(window.location.hash,'#river/research');
    }
  }finally{window.close()}
});

test('River graph follows the published works and explains every link from both ends',()=>{
  const {window,notes,one,all}=openIndex();
  const inventory=all('.river-thumb').map(el=>el.dataset.work);
  assert.ok(inventory.length>0);
  one('.river-leaf .river-mast [data-page="graph"]').click();
  const nodes=all('.graph-node');
  const slugs=nodes.map(n=>n.dataset.slug);
  assert.deepEqual(slugs.sort(),inventory.sort());
  assert.equal(new Set(slugs).size,nodes.length);
  assert.ok(!slugs.includes('building-graph-neural-network'));
  assert.equal(all('.graph-step, .graph-pair, .graph-node.selected, .graph-open').length,0);
  assert.equal(all('.graph-edge').length,notes.length);
  const artwork=new Set(all('.graph-figure').map(icon=>icon.innerHTML));
  assert.equal(artwork.size,nodes.length);
  for(const node of nodes){
    const from=node.dataset.slug;
    assert.ok(node.querySelector('button.graph-work .graph-title'));
    node.querySelector('.graph-title').click();
    assert.equal(window.location.hash,'#river/graph');
    assert.equal(one('.graph-node.selected').dataset.slug,from);
    assert.equal(all('.graph-open').length,1);
    assert.equal(node.querySelector('.graph-open').hash,'#river/graph/'+from);
    assert.equal(all('.graph-hatch').length,1);
    assert.equal(node.querySelectorAll('.graph-hatch path').length,3);
    const expected=notes.filter(([a,b])=>a===from||b===from);
    const neighbors=all('.graph-node.neighbor');
    assert.equal(neighbors.length,expected.length);
    assert.equal(all('.graph-edge.incident').length,expected.length);
    assert.equal(all('.graph-relation:not([hidden])').length,expected.length);
    assert.ok(one('.graph-note').hidden);
    for(const [a,b,text,subject] of expected){
      const to=a===from?b:a;
      const label=one(`.neighbor[data-slug="${to}"] .graph-relation`);
      assert.equal(label.textContent,subject);
      label.click();
      assert.ok(!one('.graph-note').hidden);
      assert.equal(one('.graph-note p').textContent,text);
      assert.equal(all('.graph-edge.traced').length,1);
      one('.graph-dismiss').click();
      assert.equal(all('.graph-edge.incident').length,expected.length);
    }
  }
  one('.graph-map').click();
  assert.equal(all('.graph-node.neighbor,.graph-node.selected,.graph-edge.incident,.graph-hatch,.graph-open').length,0);
  window.close();
});
test('Section graphs put only direct neighbors in the margin and preserve the section through a visit',async()=>{
  const {window,notes,one,all}=openIndex();
  const sections=all('.river-entries section').map(section=>({
    button:section.querySelector('h3 button').dataset.page,
    works:new Set([...section.querySelectorAll('.river-thumb')].map(el=>el.dataset.work))
  }));
  assert.equal(sections.length,4);
  for(const {button,works} of sections){
    one(`.river-entries [data-page="${button}"]`).click();
    const section=window.location.hash.split('/').at(-1);
    one('.graph-link').click();
    const route='#river/graph/'+section;
    assert.equal(window.location.hash,route);
    assert.equal(one('.graph-sections [aria-current]').hash,route);
    const edges=notes.filter(([a,b])=>works.has(a)||works.has(b));
    const outside=new Set(edges.flatMap(([a,b])=>[a,b]).filter(slug=>!works.has(slug)));
    const slugs=selector=>new Set(all(selector).map(n=>n.dataset.slug));
    assert.deepEqual(slugs('.graph-node:not(.outside)'),works);
    assert.deepEqual(slugs('.graph-node.outside'),outside);
    assert.equal(all('.graph-node.outside em:not([hidden])').length,outside.size);
    assert.equal(all('.graph-edge').length,edges.length);
    for(const line of all('.graph-edge')){
      line.onclick();
      assert.ok(line.classList.contains('traced'));
      assert.ok(!one('.graph-note').hidden);
      const text=one('.graph-note p').textContent;
      const [a,b]=edges.find(([,,caption])=>text===caption);
      assert.equal(line.classList.contains('outside'),outside.has(a)||outside.has(b));
      one('.graph-dismiss').click();
    }
    one('.selected .graph-work').click();
    const neighbor=one('.graph-node.outside');
    neighbor.querySelector('.graph-art').click();
    assert.equal(window.location.hash,route);
    assert.equal(neighbor.querySelector('.graph-open').hash,route+'/'+neighbor.dataset.slug);
    assert.ok(all('.graph-node.neighbor').every(el=>works.has(el.dataset.slug)));
    const opened=new Promise(resolve=>window.addEventListener('hashchange',function visit(){
      if(window.location.hash!==route+'/'+neighbor.dataset.slug)return;
      window.removeEventListener('hashchange',visit);
      resolve();
    }));
    one('.graph-open').click();
    await opened;
    assert.equal(window.location.hash,route+'/'+neighbor.dataset.slug);
    one('.river-credit .back').click();
    assert.equal(window.location.hash,route);
    assert.equal(one('.graph-node.selected').dataset.slug,neighbor.dataset.slug);
    one('[data-view="grid"]').click();
    assert.equal(window.location.hash,'#river/'+section);
    assert.ok(one('.river-grid'));
    assert.equal(window.document.activeElement,one('[data-view="grid"]'));
    one('.river-leaf .river-mast [data-page=index]').click();
  }
  window.close();
});

test('The shared view switch follows the current graph section without extra controls',async()=>{
  const {window,one,all}=openIndex();
  function checkView(view){
    assert.deepEqual(all('.river-views button').map(b=>b.dataset.view),['list','grid','graph']);
    assert.deepEqual(all('.river-views [aria-pressed="true"]').map(b=>b.dataset.view),[view]);
  }
  checkView('grid');
  one('[data-view="graph"]').click();
  checkView('graph');
  one('[data-slug="natalie"] .graph-work').click();
  assert.equal(one('.graph-back,.graph-clear,.graph-status'),null);
  assert.doesNotMatch(one('.graph-head').textContent,/\d+ connections|Clear|Back to/);
  one('[data-view="graph"]').click();
  assert.ok(one('.graph-node.selected'));
  one('[data-view="grid"]').click();
  checkView('grid');
  assert.equal(window.location.hash,'#river/index');
  one('[data-view="graph"]').click();
  const filtered=new Promise(resolve=>window.addEventListener('hashchange',function visit(){
    if(window.location.hash!=='#river/graph/practice')return;
    window.removeEventListener('hashchange',visit);
    resolve();
  }));
  one('.graph-sections [href="#river/graph/practice"]').click();
  await filtered;
  checkView('graph');
  const graphUrl=window.location.href;
  one('[data-view="list"]').click();
  checkView('list');
  assert.equal(window.location.hash,'#river/practice');
  assert.equal(window.location.search,'');
  // Traversing entries with different queries can omit hashchange.
  window.history.replaceState(null,'',graphUrl);
  window.dispatchEvent(new window.PopStateEvent('popstate'));
  checkView('graph');
  assert.equal(one('.graph-plate').dataset.section,'Practice');
  window.close();
});

test('Pencil traces stay registered to the click path and hatching follows selection',()=>{
  const {window,one}=openIndex(false);
  one('.river-leaf .river-mast [data-page="graph"]').click();
  const node=one('[data-slug="natalie"]');
  const other=one('[data-slug="ai-layout"]');
  const box=(x,y)=>({x:x-10,y:y-10,width:20,height:20});
  node.querySelector('.graph-figure').getBoundingClientRect=()=>box(20,20);
  other.querySelector('.graph-figure').getBoundingClientRect=()=>box(210,200);
  assert.equal(one('.graph-hatch'),null);
  node.querySelector('.graph-work').click();
  const hatch=one('.graph-hatch').innerHTML;
  const line=one('.incident .graph-lead[d]').parentElement;
  const path=selector=>line.querySelector(selector).getAttribute('d');
  assert.equal(path('.graph-hit'),'M20 6 V200 H210');
  assert.match(one('.graph-spine .graph-lead').getAttribute('d'),/^M20 6L.*L20 200$/);
  assert.match(path('.graph-lead'),/^M20 200L.*L210 200$/);
  one('.selected .graph-work').click();
  assert.match(path('.graph-hit'),/^M20 20 Q.* 210 200$/);
  const graphite=path('.graph-lead');
  assert.match(graphite,/^M20 20L.*L210 200$/);
  assert.match(path('.graph-echo'),/^M20 20L.*L210 200$/);
  assert.notEqual(graphite,path('.graph-echo'));
  other.querySelector('.graph-work').click();
  assert.notEqual(one('.graph-hatch').innerHTML,hatch);
  node.querySelector('.graph-work').click();
  assert.equal(one('.graph-hatch').innerHTML,hatch);
  one('.graph-map').click();
  assert.equal(path('.graph-lead'),graphite);
  window.close();
});

test('Dragging pulls direct neighbors, suppresses the click and restores the resting layout',()=>{
  const {window,one}=openIndex(false);
  one('.river-leaf .river-mast [data-page="graph"]').click();
  const map=one('.graph-map');
  const hub=one('[data-slug="natalie"]');
  const button=hub.querySelector('.graph-work');
  const neighbor=one('[data-slug="ai-layout"]');
  const other=one('[data-slug="floorcheck"]');
  map.getBoundingClientRect=()=>({left:0,top:0,right:900,bottom:600});
  hub.getBoundingClientRect=()=>({left:300,top:200,right:400,bottom:300});
  button.setPointerCapture=()=>{};
  let pending,time=0;
  window.requestAnimationFrame=callback=>{pending=callback;return 1};
  function advance(){
    const tick=pending;
    pending=null;
    tick(time+=16);
  }
  const start={pointerId:1,isPrimary:true,button:0,clientX:350,clientY:230};
  button.onpointerdown(start);
  button.onpointermove({...start,clientX:470});
  advance();
  assert.equal(parseFloat(hub.style.translate),120);
  assert.ok(parseFloat(neighbor.style.translate)>0);
  assert.equal(other.style.translate,'');
  button.onpointerup(start);
  button.dispatchEvent(new window.MouseEvent('click',{detail:1,bubbles:true}));
  assert.equal(one('.graph-node.selected'),null);
  let crossed=false;
  for(let frame=0;pending&&frame<100;frame++){
    advance();
    if(parseFloat(hub.style.translate)<0)crossed=true;
  }
  assert.ok(crossed);
  assert.equal(pending,null);
  assert.equal(hub.style.translate,'');
  assert.equal(neighbor.style.translate,'');
  button.click();
  assert.equal(one('.graph-node.selected'),hub);
  window.close();
});
