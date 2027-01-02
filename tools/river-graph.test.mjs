import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {projects} from '../concepts/projects.mjs';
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

test('Natalie UI belongs to Practice and its original link returns there',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    const go=route=>{
      window.history.replaceState(null,'','#river/'+route);
      window.dispatchEvent(new window.HashChangeEvent('hashchange'));
    };
    const tile='.river-thumb[data-work="natalie-ui"]';
    assert.equal(all(tile).length,1);
    assert.equal(one(tile).closest('section').querySelector('h3 button').dataset.page,'group0');
    go('tangents');
    assert.equal(one(tile),null);
    go('practice');
    one(tile).closest('button').click();
    assert.equal(window.location.hash,'#river/practice/natalie-ui');
    assert.ok(one('article.project.natalie-story'));
    assert.equal(one('.river-credit i').textContent,'Interface design');
    assert.match(one('.article-heading .by').textContent,/Natalie’s new UI/);
    go('tangents/natalie-ui');
    assert.equal(window.location.hash,'#river/practice/natalie-ui');
    one('article .back').click();
    assert.equal(window.location.hash,'#river/practice');
    assert.ok(one(tile));
    go('index/natalie-ui');
    assert.equal(window.location.hash,'#river/index/natalie-ui');
    one('article .back').click();
    assert.equal(window.location.hash,'#river/index');
  }finally{window.close()}
});

test('Natalie UI preserves the hovered cell and compares the initial stack in both measures',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    one('.river-thumb[data-work="natalie-ui"]').closest('button').click();
    assert.equal(one('.nu-hero button').getAttribute('aria-label'),'Play');
    for(const button of all('.nu-hero button,.nu-play,.nu-stack button')){
      assert.equal(button.textContent.trim(),'');
      assert.equal(button.title,button.getAttribute('aria-label'));
      assert.ok(button.querySelector('svg[aria-hidden="true"]'));
    }
    one('.nu-hero button').click();
    assert.equal(one('.nu-hero button').getAttribute('aria-label'),'Stop');
    assert.ok(one('.nu-hero button svg rect[rx="2"]'));
    one('.nu-hero button').click();
    assert.ok(one('.nu-hero button svg path'));
    assert.equal(one('.nu-stack button').getAttribute('aria-label'),'Replay at ¼ speed');
    assert.match(one('.nu-brief').textContent,/computational design platform.*one of them, Unit Stacking/s);
    assert.equal(all('.natalie-story [data-replay]').length,2);
    assert.ok(one('.nu-prologue + p + .nu-index'));
    assert.equal(one('.nu-type>div:last-of-type small').textContent,'Data');
    const preview=one('.nu-preview');
    const stage=one('.nu-stage');
    const camera=one('.nu-camera');
    const dock=one('.nu-dock');
    const framing=camera.style.transform;
    const steps=all('.nu-preview [data-stage]');
    assert.deepEqual(steps.map(b=>b.textContent),['Command bar','01 Program','02 Stacking']);
    Object.defineProperties(stage,{clientWidth:{value:856},clientHeight:{value:1032}});
    assert.equal(one('.nu-play').getAttribute('aria-label'),'Play');
    for(const [i,height] of [0,433,908].entries()){
      steps[i].click();
      assert.equal(preview.dataset.step,String(i));
      assert.equal(steps[i].getAttribute('aria-pressed'),'true');
      assert.equal(parseFloat(one('.nu-rising').style.height),height);
      assert.equal(camera.style.transform,framing);
      assert.equal(parseFloat(dock.style.width),i===0?581:792);
      assert.equal(dock.style.transform,'');
    }
    const realFrame=window.requestAnimationFrame;
    let render;
    window.requestAnimationFrame=fn=>{render=fn;return 1};
    steps[0].click();
    const start=window.performance.now();
    one('.nu-play').click();
    assert.equal(one('.nu-play').getAttribute('aria-label'),'Pause');
    assert.equal(all('.nu-play svg rect').length,2);
    const sample=ms=>{
      render(start+ms);
      const height=parseFloat(one('.nu-rising').style.height);
      const width=parseFloat(dock.style.width);
      assert.equal(camera.style.transform,framing);
      assert.equal(width,parseFloat(one('.nu-rising').style.width));
      return {height,width};
    };
    for(const ms of [500,5300]){
      const {height,width}=sample(ms);
      assert.ok(height>0&&height<433&&width>581&&width<792);
      assert.ok(Math.abs((width-581)/211-height/433)<.0001);
    }
    assert.deepEqual([0,1000,2400,3950,4750,5790,5905,6900].map(ms=>sample(ms).height),
      [0,433,908,908,433,0,0,433]);
    one('.nu-play').click();
    assert.equal(one('.nu-play').getAttribute('aria-label'),'Resume');
    assert.ok(one('.nu-play svg path'));
    window.requestAnimationFrame=realFrame;
    assert.deepEqual(all('.natalie-story > h3').map(el=>el.textContent),[
      'Keeping the pointer still','Keeping the eye in place',
      'The geometry of harmony','Keeping two drawings in register'
    ]);
    const tools=all('.nu-track button');
    const cells=all('.nu-slots span');
    const colors=new Map();
    assert.deepEqual(cells.map(c=>c.textContent),['1','2','3','4','5','6','7','8']);
    // Every point of each collapsed target must survive expansion from either side.
    for(const source of tools){
      for(const target of tools){
        source.click();
        const left=parseFloat(target.style.left);
        const right=left+(target===source?37.5:12.5);
        target.click();
        const expanded=parseFloat(target.style.left);
        assert.ok(expanded<=left&&expanded+37.5>=right);
      }
    }
    for(const i of [3,4,3,0,5,2,1]){
      const from=parseFloat(tools[i].style.left);
      tools[i].click();
      const left=parseFloat(tools[i].style.left);
      assert.ok(left<=from&&from<left+37.5);
      assert.equal(one('.nu-tool-label').textContent,tools[i].getAttribute('aria-label'));
      assert.equal(one('.nu-chip svg').getAttribute('viewBox'),'0 0 24 24');
      assert.ok(one('.nu-rail').classList.contains('nu-inside'));
      assert.equal(one('.nu-rail').style.getPropertyValue('--at'),String(i));
      assert.deepEqual(all('.nu-icon').map(el=>el.style.opacity),tools.map((_,j)=>j===i?'0':'1'));
      assert.equal(all('.nu-slots .lit').length,3);
      assert.equal(new Set(cells.map(c=>c.style.backgroundColor)).size,6);
      tools.forEach((tool,index)=>{
        const start=parseFloat(tool.style.left)/12.5;
        const color=cells[start].style.backgroundColor;
        if(!colors.has(index))colors.set(index,color);
        assert.equal(color,colors.get(index));
        assert.equal(cells.filter(c=>c.style.backgroundColor===color).length,index===i?3:1);
        assert.ok(cells.slice(start,start+(i===index?3:1)).every(c=>c.style.backgroundColor===color));
      });
    }
    for(const image of all('.natalie-story image')){
      const file='.'+new URL(image.getAttribute('href'),window.location.href).pathname;
      const bytes=readFileSync(file);
      const scale=file.includes('/macro-')?16:/\/(program|stacking)\.png$/.test(file)?2:4;
      assert.equal(bytes.readUInt32BE(16),Number(image.getAttribute('width'))*scale);
      assert.equal(bytes.readUInt32BE(20),Number(image.getAttribute('height'))*scale);
    }
    for(const guide of all('.nu-drawing .nu-tools > button')){
      guide.click();
      assert.ok(guide.closest('figure').classList.contains('nu-plain'));
      guide.click();
      assert.equal(guide.getAttribute('aria-pressed'),'true');
    }
    tools[3].focus();
    assert.equal(one('.nu-tool-label').textContent,'Unit Stacking');
    tools[3].blur();
    assert.equal(one('.nu-tool-label').textContent,'Unit Stacking');
    const track=one('.nu-track');
    for(const i of [4,3,2,3]){
      tools[i].onpointerenter({pointerType:'mouse'});
      track.onpointerleave({pointerType:'mouse'});
      assert.equal(one('.nu-tool-label').textContent,tools[i].getAttribute('aria-label'));
      assert.equal(tools[i].getAttribute('aria-pressed'),'true');
      assert.deepEqual(all('.nu-slots .lit').map(c=>Number(c.textContent)),[i+1,i+2,i+3]);
    }
    assert.ok(!one('.nu-rail').classList.contains('nu-inside'));
    const frame=one('.nu-studio iframe');
    assert.equal(frame.getAttribute('sandbox'),'allow-scripts');
    assert.ok(frame.src.endsWith('/concepts/natalie-program.html'));
    const program=readFileSync('.'+new URL(frame.src).pathname,'utf8');
    assert.ok(program.includes('program-root'));
    assert.ok(!/stackGenerate|stackSolve|webview/i.test(program));
    assert.equal(all('.nu-insets .nu-guides rect[width="4"]').length,4);
    const trace=one('.nu-trace');
    assert.equal(trace.dataset.route,'across');
    assert.equal(one('[data-reading]:not([hidden])').dataset.reading,'across');
    for(const [route,r,count] of [['four',4,15],['eight',8,3],['eleven',11,2]]){
      one('[data-trace='+route+']').click();
      assert.equal(trace.dataset.route,route);
      assert.equal(all('[data-lines='+route+'] rect[rx="'+r+'"]').length,count);
      assert.equal(one('[data-reading]:not([hidden])').dataset.reading,route);
    }
    for(const route of ['across','down','both']){
      one('[data-trace='+route+']').click();
      assert.equal(one('[data-trace][aria-pressed=true]').dataset.trace,route);
    }
    const tangent=(selector,axis)=>{
      const rect=one(selector);
      const value=key=>Number(rect.getAttribute(key));
      return value(axis)+value(axis==='x'?'width':'height')-value('rx');
    };
    assert.equal(tangent('[data-lines=across] rect:last-of-type','y'),402);
    assert.equal(tangent('[data-lines=down] rect','x'),761);
    assert.equal(tangent('[data-lines=both] rect','x'),761);
    assert.equal(tangent('[data-lines=both] rect','y'),402);
    for(const r of [8,4]){
      one('[data-slider-radius="'+r+'"]').click();
      assert.equal(one('[data-cut]:not([hidden]) code').textContent,'765 − '+r+' = '+(765-r)+' px');
    }
    for(const job of ['panel','bar']){
      one('[data-job='+job+']').click();
      assert.equal(one('[data-job-view]:not([hidden])').dataset.jobView,job);
    }
    for(const joint of ['separate','joined']){
      one('[data-tab-cut='+joint+']').click();
      assert.equal(one('[data-joint]:not([hidden])').dataset.joint,joint);
    }
    assert.deepEqual(all('.nu-tile-label b').map(s=>s.textContent),['R25','R11','R8','R4','R2','3 px']);
    assert.equal(all('.nu-tiles .nu-guides circle').length,5);
    assert.equal(all('.nu-tiles .nu-marks image').length,3);
    assert.deepEqual(all('.nu-index button').map(button=>button.getAttribute('aria-controls')),
      all('.natalie-story>h3').map(heading=>heading.id));
    const figures=all('.natalie-story figure');
    assert.deepEqual(figures.map(f=>f.querySelector('figcaption i').textContent.trim()),
      Array.from({length:19},(_,i)=>'Fig. '+(i+1)));
    assert.ok(['nu-vignettes','nu-trace','nu-tangents','nu-radii','nu-tab-cut']
      .every((name,i)=>figures[9+i].classList.contains(name)));
    const atlas=one('.nu-vignettes');
    const tiles=all('.nu-tiles button');
    const allCorners=one('[data-all-corners]');
    assert.deepEqual(all('.nu-overview image').map(el=>el.getAttribute('href').split('/').pop()),
      ['ai-envelope.png','program.png']);
    assert.equal(one('.nu-overview text,.nu-overview circle,.nu-tiles i'),null);
    assert.equal(one('.nu-region-dim').getAttribute('mask'),'url(#nu-region-mask)');
    assert.equal(one('#nu-region-mask use').getAttribute('href'),'#'+one('.nu-callouts').id);
    assert.equal(all('.nu-grid .nu-shared circle[cx="30"]').length,4);
    allCorners.click();
    assert.ok(one('.nu-callouts [data-region=all].nu-current'));
    allCorners.click();
    assert.equal(all('.nu-callouts .nu-current').length,0);
    const bounds=el=>{
      const [x,y,w,h]=['x','y','width','height'].map(attr=>Number(el.getAttribute(attr)));
      return {left:x,top:y,right:x+w,bottom:y+h};
    };
    const controls=all('.nu-hit [data-site=control] rect').map(bounds);
    assert.equal(controls.length,15);
    const regions=all('.nu-callouts [data-region=control] rect').map(bounds);
    for(const control of controls){
      for(const x of [control.left,control.right]){
        assert.ok(regions.some(b=>b.left<x&&b.right>x&&b.top<control.top&&b.bottom>control.bottom));
      }
    }
    assert.deepEqual(all('.nu-hit [data-site=marks] rect').map(el=>Math.min(+el.getAttribute('width'),+el.getAttribute('height'))),Array(8).fill(3));
    for(const [i,tile] of tiles.entries()){
      const key=tile.dataset.site;
      tile.focus();
      assert.equal(atlas.dataset.active,key);
      assert.ok(one('.nu-callouts [data-region='+key+'].nu-current'));
      assert.equal(all('.nu-callouts .nu-current rect').length,[6,4,5,6,3,3][i]);
      tile.click();
      tile.blur();
      assert.equal(tile.getAttribute('aria-pressed'),'true');
      assert.equal(atlas.dataset.active,key);
      one('.nu-hit [data-site='+key+']').dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
      assert.equal(atlas.dataset.active,'');
    }
    tiles[2].click();
    tiles[4].focus();
    tiles[4].blur();
    assert.equal(atlas.dataset.active,'frame');
    tiles[2].dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    assert.equal(atlas.dataset.active,'');
    assert.equal(all('[data-lines=four] rect[x="173.5"][width="22"][height="22"]').length,5);
    assert.ok(one('.nu-grid image').getAttribute('href').endsWith('/program-grid.png'));
    for(const view of ['joint','rows','shared']){
      one('.nu-grid [data-view-grid="'+view+'"]').click();
      assert.equal(one('.nu-grid').dataset.grid,view);
      assert.equal(one('.nu-grid .nu-views [aria-pressed=true]').dataset.viewGrid,view);
      assert.equal(one('.nu-grid svg').getAttribute('viewBox'),'0 0 792 433');
    }
    for(const button of all('.nu-controls button')){
      button.click();
      const frame=one('.nu-change:not([hidden])');
      assert.ok(frame.querySelector('img').src.endsWith('limit'+button.textContent+'.png'));
      assert.ok(frame.querySelector('image').getAttribute('href').endsWith('delta'+button.textContent+'.png'));
      assert.ok(one('.nu-controls output').textContent.includes(({28:'32,640',38:'33,430',52:'34,536'})[button.textContent]));
      assert.ok(one('.nu-controls output').textContent.includes((79*Number(button.textContent)).toLocaleString('en-US')));
    }
    const bands=all('.nu-share-strip span');
    assert.deepEqual(bands.map(el=>el.textContent),['25%','25%','25%','25%']);
    one('[data-share=units]').click();
    assert.deepEqual(bands.map(el=>el.textContent),['18%','31%','28%','22%']);
    assert.deepEqual(bands.map(el=>Math.round(Number(el.style.flexGrow)*439)),[79,138,124,98]);
    assert.match(one('.nu-shares output').textContent,/79 of 439/);
    one('[data-share=rows]').click();
    assert.ok(bands.every(el=>Number(el.style.flexGrow)===.25));
    assert.deepEqual(all('.nu-pair b').map(n=>n.textContent),['33,430 m²','33,432 m²']);
    one('.nu-mix button:first-child').click();
    assert.deepEqual(all('.nu-pair b').map(n=>n.textContent),['439 units','504 units']);
    assert.deepEqual(all('.nu-mix tbody td:last-child').map(n=>n.textContent),['+89','+30','−40','−14']);
    assert.ok(['nu-stack','nu-shares','nu-mix-ends','nu-mix','nu-results']
      .every((name,i)=>figures[14+i].classList.contains(name)));
    one('.related button').click();
    one('.related [data-page="natalie-story"]').click();
    assert.ok(one('.natalie-story'));
  }finally{window.close()}
});

test('Natalie stage selection morphs from the current pose and retimes without a jump',()=>{
  const {window,one,all}=openIndex(false,true);
  try{
    one('.river-thumb[data-work="natalie-ui"]').closest('button').click();
    const steps=all('.nu-preview [data-stage]');
    const speed=one('.nu-speed');
    const play=one('.nu-play');
    const height=()=>parseFloat(one('.nu-rising').style.height);
    const rates=[.25,.5,.75,1];
    const setRate=value=>{
      speed.value=String(value);
      speed.dispatchEvent(new window.Event('input'));
      assert.equal(speed.getAttribute('aria-valuetext'),value+'×');
      assert.equal(one('.nu-rate-value').textContent,value+'×');
    };
    let now=0,render;
    window.performance.now=()=>now;
    window.requestAnimationFrame=fn=>{render=fn;return 1};
    const advance=ms=>{now+=ms;render(now);return height()};
    assert.equal(speed.type,'range');
    assert.deepEqual([speed.min,speed.max,speed.step],['0.25','1','0.25']);
    assert.equal(speed.getAttribute('aria-valuetext'),'1×');
    assert.equal(all('.nu-rate-stops i').length,rates.length);
    rates.forEach(setRate);
    setRate(1);
    steps[2].click();
    assert.equal(play.getAttribute('aria-label'),'Play');
    assert.equal(height(),0);
    const rising=advance(150);
    assert.ok(rising>0&&rising<433);
    assert.equal(play.getAttribute('aria-label'),'Play');
    steps[0].click();
    assert.equal(play.getAttribute('aria-label'),'Play');
    assert.equal(height(),rising);
    assert.ok(advance(100)<rising);
    assert.equal(advance(700),0);
    steps[1].click();
    assert.equal(advance(800),433);
    assert.equal(play.getAttribute('aria-label'),'Play');
    steps[2].click();
    const mid=advance(75);
    assert.ok(mid>433&&mid<908);
    setRate(.5);
    assert.equal(play.getAttribute('aria-label'),'Play');
    assert.equal(height(),mid);
    assert.ok(advance(300)<908);
    setRate(1);
    assert.equal(advance(150),908);
    assert.equal(play.getAttribute('aria-label'),'Play');
    play.click();
    assert.equal(play.getAttribute('aria-label'),'Pause');
    const returning=advance(100);
    assert.ok(returning>433&&returning<908);
    setRate(.25);
    assert.equal(height(),returning);
    steps[0].click();
    assert.equal(play.getAttribute('aria-label'),'Play');
    assert.equal(height(),returning);
    assert.equal(advance(6000),0);
    assert.equal(play.getAttribute('aria-label'),'Play');
    setRate(1);
    steps[1].click();
    advance(140);
    assert.equal(play.getAttribute('aria-label'),'Play');
    play.click();
    assert.equal(play.getAttribute('aria-label'),'Pause');
    assert.equal(advance(250),433);
    assert.equal(play.getAttribute('aria-label'),'Pause');
    assert.ok(advance(100)>433);
    play.click();
    assert.equal(play.getAttribute('aria-label'),'Resume');
    steps[2].click();
    assert.equal(play.getAttribute('aria-label'),'Play');
    assert.equal(advance(400),908);
    assert.equal(play.getAttribute('aria-label'),'Play');
  }finally{window.close()}
});

test('Rhino worktrees keep the running build when the registry is restored',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    one('.river-thumb[data-work="rhino-worktree-launcher"]').closest('button').click();
    const slider=one('.rwl-clock input');
    assert.equal(slider.value,'0');
    assert.equal(one('.rwl-time figcaption .rwl-play').getAttribute('aria-label'),'Play');
    assert.deepEqual(all('.rwl-key span').map(el=>el.textContent),[
      'v1.4 Main branch','v1.5 Worktree 1','v1.6 Worktree 2'
    ]);
    assert.deepEqual(all('.rwl-run.rwl-pending').map(el=>el.textContent),['v1.5','v1.6']);
    const snapshot=step=>{
      slider.value=step;
      slider.dispatchEvent(new window.Event('input'));
      const version=all('.rwl-band > :not(.rwl-pending)').at(-1)?.textContent??one('.rwl-band').textContent;
      assert.equal(one('.rwl-reg code').textContent,'C:\\Builds\\'+version+'\\Panelizer.rhp');
      return [version,...all('.rwl-run:not(.rwl-pending)').map(bar=>bar.textContent)];
    };
    assert.deepEqual(snapshot(0),['v1.4']);
    assert.deepEqual(snapshot(1),['v1.5']);
    assert.deepEqual(snapshot(2),['v1.5']);
    assert.equal(all('.rwl-read:not(.rwl-pending)').length,1);
    assert.deepEqual(snapshot(3),['v1.5','v1.5']);
    assert.deepEqual(snapshot(4),['v1.4','v1.5']);
    assert.deepEqual(snapshot(6),['v1.6','v1.5']);
    assert.deepEqual(snapshot(7),['v1.6','v1.5']);
    assert.equal(all('.rwl-read:not(.rwl-pending)').length,2);
    assert.deepEqual(snapshot(8),['v1.6','v1.5','v1.6']);
    assert.deepEqual(snapshot(9),['v1.4','v1.5','v1.6']);
    one('[data-mode=ordinary]').click();
    assert.deepEqual(snapshot(3),['v1.4','v1.4']);
    assert.deepEqual(snapshot(10),['v1.4','v1.4','v1.4']);
    one('[data-mode=launcher]').click();
    assert.deepEqual(snapshot(10),['v1.4','v1.5','v1.6']);
    // Playback and manual scrubbing use the same fractional position, including after a pause.
    let tick;
    window.requestAnimationFrame=callback=>{tick=callback;return 1};
    window.cancelAnimationFrame=()=>{tick=null};
    let now=0;
    window.performance.now=()=>now;
    one('.rwl-play').click();
    assert.equal(slider.value,'0');
    assert.equal(all('.rwl-play svg rect').length,2);
    tick(now=450);
    assert.equal(slider.valueAsNumber,.25);
    tick(now=900);
    assert.equal(one('.rwl-plot').style.getPropertyValue('--time'),'0.5');
    assert.equal(one('.rwl-plot').dataset.step,'0');
    one('.rwl-play').click();
    assert.equal(tick,null);
    assert.equal(one('.rwl-play').getAttribute('aria-label'),'Play');
    now=5000;
    one('.rwl-play').click();
    tick(now=5900);
    assert.equal(slider.valueAsNumber,1);
    assert.equal(one('.rwl-plot').dataset.step,'1');
    assert.deepEqual(snapshot(7.5),['v1.6','v1.5']);
    assert.equal(tick,null);
    assert.equal(slider.valueAsNumber,7.5);
  }finally{window.close()}
});

test('The launcher article distinguishes the primary, default and selected worktrees',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    one('.river-thumb[data-work="rhino-worktree-launcher"]').closest('button').click();
    assert.equal(all('.launcher-story input[type=range]').length,1);
    const image=one('.launcher-story .rwl-desktop img');
    assert.match(image.src,/\/assets\/rhino-worktree-launcher\/hero\.png$/);
    assert.equal(image.closest('a').href,image.src);
    assert.match(image.alt,/main as PRIMARY and auto-numbering as DEFAULT/);
    assert.match(image.alt,/cutting-list row offers Set default/);
    assert.match(one('.rwl-desktop figcaption').textContent,/v1\.3\.0/);
  }finally{window.close()}
});

test('Memento and Ratchet share an article and the graph follows the reviewed preview links',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    assert.equal(one('[data-work="claude-memento"]'),null);
    const entry=one('[data-work="knowledge-ratchet"]').closest('button');
    assert.equal(entry.querySelector('.river-title').textContent,'I Already Paid for This Bug');
    window.history.replaceState(null,'','#river/tangents/claude-memento');
    window.dispatchEvent(new window.HashChangeEvent('hashchange'));
    assert.equal(window.location.hash,'#river/tangents/knowledge-ratchet');
    assert.ok(one('article a[href$="/claude-memento"]'));
    assert.ok(one('article a[href$="/knowledge-ratchet-mcp-public"]'));
    assert.deepEqual(all('.kr-figure figcaption i').map(i=>i.textContent),
      ['Fig. 1','Fig. 2','Fig. 3','Fig. 4','Fig. 5']);
    assert.equal(all('.kr-figure')[1],one('.mm-graph'));
    assert.deepEqual(all('.mm-level').map(el=>el.querySelector('.mm-heading span').textContent),['01','02','03']);
    assert.equal(one('.mm-terms [aria-pressed=true]').textContent,'render cache');
    assert.deepEqual(all('.mm-results code').map(el=>el.textContent),['memory/1','preview/1']);
    assert.match(one('[data-lesson=memory] span').textContent,/device limit/);
    assert.match(one('[data-lesson=preview] span').textContent,/Changing the seed/);
    const checkSelection=id=>{
      assert.deepEqual(all('.mm-row [aria-pressed=true]').map(b=>b.dataset.lesson),[id]);
      assert.equal(one('.mm-sheet-head span').textContent,id+'/1');
      assert.equal(one('.mm-counter').textContent,'1 of 10 opened');
    };
    checkSelection('preview');
    const sections=['Observation','Diagnosis','Fix','Verification'];
    assert.equal(one('.mm-page ol'),null);
    assert.deepEqual(all('.mm-page dt').map(el=>el.textContent),sections);
    const excerpts=all('.mm-page dd').map(el=>el.textContent);
    assert.equal(excerpts[0],'Changing the seed left the preview unchanged…');
    assert.equal(excerpts[2],'Include the seed in the render cache key…');
    assert.ok(excerpts[3].endsWith('.'));
    one('.mm-expand').click();
    assert.match(one('.mm-page dd').textContent,/hard reload/);
    assert.doesNotMatch(one('.mm-page dl').textContent,/…/);
    one('.mm-expand').click();
    assert.deepEqual(all('.mm-page dd').map(el=>el.textContent),excerpts);
    assert.equal(one('.mm-check').open,false);
    one('.mm-check summary').click();
    assert.equal(one('.mm-check').open,true);
    assert.match(one('.mm-check').textContent,/sampler/);
    assert.match(one('.mm-page').textContent,/seed in the render cache key/);
    assert.equal(one('.mm-counter').textContent,'1 of 10 opened');
    one('[data-lesson=memory]').click();
    assert.equal(one('.mm-check').open,false);
    assert.doesNotMatch(one('.mm-page').textContent,/sampler/);
    one('[data-lesson=memory]').click();
    assert.equal(one('.mm-counter').textContent,'2 of 10 opened');
    assert.match(one('.mm-page').textContent,/Evict old frames/);
    one('.mm-graph').scrollIntoView=()=>{};
    one('[data-example=solver]').click();
    assert.equal(one('.mm-counter').textContent,'1 of 10 opened');
    assert.match(one('.mm-path-name').textContent,/render cache → Stale preview → Wrong avatar → Outdated solver result/);
    const mode=one('.mm-index select');
    const outcomes={
      direct:['memory','preview'],keywords:['memory','preview','tiles'],
      one:['memory','preview','avatar'],two:['memory','preview','avatar','solver','logout']
    };
    for(const [method,ids] of Object.entries(outcomes)){
      mode.value=method;
      mode.dispatchEvent(new window.Event('change'));
      assert.deepEqual(all('[data-lesson]').map(b=>b.dataset.lesson),ids);
      checkSelection({direct:'preview',keywords:'preview',one:'avatar',two:'solver'}[method]);
    }
    one('[data-lesson=preview]').click();
    assert.match(one('.mm-page').textContent,/seed in the render cache key/);
    for(const id of ['avatar','solver']){
      one(`[data-lesson="${id}"]`).click();
      const keyCount=()=>new Set(all('.mm-pair code').map(c=>c.textContent)).size;
      assert.equal(keyCount(),1);
      one('.mm-key input').click();
      assert.equal(keyCount(),2);
    }
    one('[data-lesson=logout]').click();
    assert.match(one('.mm-page').textContent,/clear the client profile/i);
    assert.equal(one('.mm-key'),null);
    all('.mm-terms button')[1].click();
    checkSelection('webhook');
    one('[data-example=webhook]').click();
    assert.match(one('.mm-path-name').textContent,/Duplicate export → Repeated debit → Repeated notification/);
    all('.mm-terms button')[2].click();
    assert.deepEqual(all('[data-lesson]').map(b=>b.dataset.lesson),['tiles','memory']);
    checkSelection('tiles');
  }finally{window.close()}
});

test('Knowledge Ratchet carries the fix into later sessions, retrieves it by symptom and compares synced files',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    one('.river-thumb[data-work="knowledge-ratchet"]').closest('button').click();
    assert.equal(one('article h2').textContent,'I Already Paid for This Bug');
    assert.deepEqual(all('.kr-sessions button').map(b=>b.textContent),['Never','After session 1']);
    assert.equal(one('.kr-sessions [aria-pressed=true]').dataset.after,'1');
    for(const after of [0,1]){
      const control=one(`.kr-sessions [data-after="${after}"]`);
      control.click();
      assert.deepEqual(all('.kr-sessions [aria-pressed=true]'),[control]);
      const rows=all('.kr-trails li');
      assert.equal(rows.length,4);
      for(const [i,row] of rows.entries()){
        assert.equal(!!row.querySelector('.kr-lesson'),i+1===after);
        assert.equal(row.classList.contains('kr-reuse'),after>0&&i+1>after);
      }
      assert.match(one('.kr-sessions [role=status]').textContent,/investigation/);
    }

    const input=one('#kr-query');
    const change=text=>{
      input.value=text;
      input.dispatchEvent(new window.Event('input'));
    };
    const include=one('.kr-status input');
    assert.match(one('.kr-hits summary').textContent,/WINDIR/);
    one('.kr-search').scrollIntoView=()=>{};
    const [first,next]=all('.kr-handoff button');
    assert.equal(first.querySelector('code').textContent,next.querySelector('code').textContent);
    assert.match(first.textContent,/0 matches/);
    assert.match(next.textContent,/1 match/);
    change('monitor unreachable');
    first.click();
    assert.equal(input.value,first.querySelector('code').textContent);
    assert.equal(include.checked,false);
    assert.equal(one('.kr-hits details'),null);
    assert.equal(window.document.activeElement,include);
    next.click();
    assert.equal(include.checked,true);
    assert.equal(all('.kr-hits details').length,1);
    assert.match(one('.kr-hits summary').textContent,/WINDIR/);
    assert.equal(window.document.activeElement,one('.kr-hits summary'));
    include.click();
    assert.equal(one('.kr-hits summary'),null);
    assert.equal(input.value,'WPF UriFormatException');
    include.click();
    assert.equal(all('.kr-hits details').length,1);
    const results=[/WINDIR/,/scratch path/,/logbook file/,/monitor/];
    all('.kr-queries button').forEach((b,i)=>{
      b.click();
      assert.match(one('.kr-hits summary').textContent,results[i]);
    });
    change('app won’t open');
    assert.match(one('.kr-hits').textContent,/No match/);
    change('<img src=x>');
    assert.equal(one('.kr-hits img'),null);
    one('.kr-jump').click();
    assert.equal(input.value,'file missing');
    assert.equal(all('.kr-hits summary').length,2);
    assert.equal(window.document.activeElement,one('.kr-hits summary'));
    assert.match(one('.kr-output del').textContent,/Session A/);
    all('.kr-sync button')[1].click();
    assert.equal(all('.kr-output span').length,2);
    assert.deepEqual(all('.kr-sheet code').map(el=>el.textContent),['a.json','b.json']);
    all('.kr-sync button')[0].click();
    assert.deepEqual(all('.kr-sheet code').map(el=>el.textContent),['logbook.csv','logbook.csv']);
    one('article .back').click();
    assert.ok(one('.river-grid'));
  }finally{window.close()}
});

test('Long Mission follows the overnight roles and carries feedback into the next assignment',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    const entry=one('.river-thumb[data-work="long-mission-orchestrator"]').closest('button');
    assert.equal(entry.querySelector('time').dateTime,'2026-06');
    assert.match(entry.querySelector('img').src,/long-mission-orchestrator\/role-diagram\.png$/);
    entry.click();
    function choose(id,index){
      const figure=one(`[data-figure="${id}"]`);
      const button=figure.querySelectorAll('button')[index];
      button.click();
      assert.equal(button.getAttribute('aria-pressed'),'true');
      assert.equal(figure.querySelectorAll('.mission-panel:not([hidden])').length,1);
      return figure.querySelector('.mission-panel:not([hidden])');
    }
    const chart=one('[data-figure="night"]');
    assert.match(chart.querySelector('.night-grill').textContent,/Me ↔ Orchestrator/);
    assert.match(one('.mission-story a[href*="grill-me"]').textContent,/Matt Pocock/);
    assert.equal(chart.querySelectorAll('.night-tasks .maker').length,3);
    assert.equal(chart.querySelectorAll('.night-tasks .reviewer').length,3);
    assert.match(choose('night',0).textContent,/Passed/);
    assert.match(choose('night',1).textContent,/Fixed on retry/);
    assert.match(choose('night',2).textContent,/Needs me/);
    assert.equal(choose('plan',0).querySelectorAll('.active').length,2);
    const critic=choose('readers',2);
    assert.equal(critic.querySelectorAll('.success').length,72);
    assert.equal(critic.querySelectorAll('.timeout').length,20);
    assert.match(critic.textContent,/Blocker/);
    assert.match(choose('learning',3).textContent,/full bibliography/);
    assert.match(choose('loops',2).textContent,/My approval/);
    assert.equal(all('.mission-options [aria-pressed="true"]').length,5);
    assert.match(one('.mission-amendment small').textContent,/December 2026/);
    one('.mission-story .back').click();
    assert.ok(one('.river-thumb[data-work="long-mission-orchestrator"]'));
  }finally{window.close()}
});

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

test('Timeline keeps five empty months but folds six or more into a single interval',()=>{
  const {window}=openIndex(true,true);
  try{
    const months=new Map([[36,[]],[30,[]],[23,[]],[1,[]]]);
    assert.deepEqual([...window.timelineCalendar(months)],[36,35,34,33,32,31,30,23,1]);
  }finally{window.close()}
});

test('Index merges all sections by month and links each label back to its own section',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    const timeline=section=>[...section.querySelectorAll(':scope > button, .index-work')].map(row=>{
      const time=row.querySelector('time');
      const iso=time.dateTime;
      const label=iso.length===4?iso:new Date(iso).toLocaleDateString('en-US',{
        timeZone:'UTC',month:'short',year:'numeric'
      });
      assert.equal(time.textContent,label);
      if(section.closest('.river-timeline')){
        assert.match(iso,/^\d{4}-\d{2}/);
        assert.ok(row.getAttribute('aria-label').includes(row.querySelector('.river-period')?.textContent||label));
      }else{
        assert.equal(row.querySelector('.river-dot'),null);
      }
      return [row.dataset.page,iso];
    });
    function checkScale(){
      assert.equal(all('.river-entries section').length,1);
      assert.equal(all('.river-axis').length,1);
      const rows=timeline(one('.river-entries section'));
      const dates=rows.map(([,date])=>date);
      assert.deepEqual(dates,[...dates].sort().reverse());
      const months=dates.map(date=>{
        const [year,month]=date.split('-').map(Number);
        return year*12+month-1;
      });
      const dots=all('.river-dot');
      assert.equal(dots.length,months.length);
      const skipped=new Set(),breaks=[];
      for(let i=1;i<months.length;i++){
        const empty=months[i-1]-months[i]-1;
        if(empty<6)continue;
        breaks.push(months[i-1]);
        for(let n=1;n<=empty;n++)skipped.add(months[i]+n);
      }
      const quarters=[],years=[],visible=[];
      for(let m=months[0];m>=months.at(-1);m--){
        if(skipped.has(m))continue;
        visible.push(m);
        if(m%3===0||months[0]===months.at(-1))quarters.push(m);
        if(!years.includes(Math.floor(m/12)))years.push(Math.floor(m/12));
      }
      assert.deepEqual(all('.month-name:not(.crowded)').map(el=>Number(el.closest('.river-month').dataset.month)),quarters);
      assert.deepEqual(all('.year-name').map(el=>Number(el.textContent)),years);
      all('.river-month').forEach(group=>{
        const m=Number(group.dataset.month);
        const month=new Date(Date.UTC(2026,m%12)).toLocaleDateString('en-US',{timeZone:'UTC',month:'short'});
        assert.equal(group.querySelector('.month-name').textContent,month);
      });
      const widest=Math.max(...all('.river-month').map(group=>group.querySelectorAll('.river-dot').length));
      assert.equal(Number(one('.river-entries section').style.getPropertyValue('--slots')),widest);
      const span=visible.length-1;
      const marks=all('.river-break');
      assert.equal(marks.length,breaks.length);
      marks.forEach((mark,i)=>{
        const midpoint=100*(visible.indexOf(breaks[i])+.5)/span;
        assert.ok(Math.abs(parseFloat(mark.style.top)-midpoint)<.001);
      });
      dots.forEach((dot,i)=>{
        const expected=span?100*visible.indexOf(months[i])/span:50;
        const group=dot.closest('.river-month');
        assert.ok(Math.abs(parseFloat(group.style.top)-expected)<.001);
        assert.equal(Number(group.dataset.month),months[i]);
        assert.equal(Number(dot.dataset.dot),i);
        if(i&&months[i]===months[i-1])assert.equal(group,dots[i-1].parentElement);
      });
      return rows;
    }
    const groups=all('.river-entries section').map(section=>{
      const button=section.querySelector('h3 button');
      return {key:button.dataset.page,name:button.textContent.trim(),rows:timeline(section)};
    });
    for(const {key,rows} of groups){
      one(`.river-entries [data-page="${key}"]`).click();
      assert.deepEqual(timeline(one('.river-entries section')),rows);
      one('.river-leaf .river-mast [data-page="index"]').click();
    }
    one('[data-view="list"]').click();
    const list=checkScale();
    assert.equal(list.length,groups.flatMap(g=>g.rows).length+2);
    for(const {key,name,rows} of groups){
      const ids=new Map(rows);
      const filtered=list.filter(([id])=>ids.has(id));
      assert.equal(filtered.length,rows.length);
      for(const [id,date] of filtered){
        assert.ok(date.startsWith(ids.get(id)));
        const work=one(`.index-work[data-page="${id}"]`);
        const label=work.nextElementSibling;
        assert.equal(label.dataset.page,key);
        assert.equal(label.firstChild.textContent,name[0]);
        assert.equal(label.textContent,name);
        assert.equal(work.parentElement.dataset.section,name);
        assert.equal(one(`.river-dot[data-dot="${list.findIndex(([key])=>key===id)}"]`).dataset.section,name);
        assert.ok(work.getAttribute('aria-label').includes(name));
      }
      one(`.index-label[data-page="${key}"]`).click();
      assert.equal(one('.index-label'),null);
      assert.deepEqual(checkScale(),filtered);
      one('.river-leaf .river-mast [data-page="index"]').click();
    }
  }finally{window.close()}
});

test('The Index keeps the preview steady during a pointer tap and follows keyboard focus',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    one('[data-view="list"]').click();
    const initial=one('.index-work.selected');
    const row=all('.index-work[data-page]').find(link=>link!==initial);
    const label=row.nextElementSibling;
    label.dispatchEvent(new window.FocusEvent('focusin',{bubbles:true}));
    assert.equal(one('.index-work.selected'),initial);
    label.focus();
    assert.equal(one('.index-work.selected'),row);
  }finally{window.close()}
});

test('Focus reveals one month or two duration endpoints within the current section',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    one('[data-view="list"]').click();
    assert.equal(one('.timeline-active'),null);
    const find=name=>all('.river-timeline .river-title').find(el=>el.textContent===name).parentElement;
    for(const [name,period,start,end] of [
      ['Natalie','2023–present','2023','Present'],
      ['Floralis','2022–2025','2022','2025'],
      ['Vitrum Leve','2018–2024','2018','2024'],
      ['Agent Usage Stat','May–Sep','May','Sep']
    ]){
      const row=find(name);
      row.focus();
      assert.equal(one('.timeline-active .river-period').textContent,period);
      const ranges=all('.river-range.timeline-active');
      assert.equal(ranges.length,1);
      assert.equal(ranges[0].closest('section'),row.closest('section'));
      const dot=all('.river-dot')[all('.index-work').indexOf(row)];
      const slot=[...dot.parentElement.querySelectorAll('.river-dot')].indexOf(dot);
      assert.equal(ranges[0].style.getPropertyValue('--slot'),String(slot));
      assert.equal(ranges[0].firstElementChild.textContent,end);
      assert.equal(ranges[0].lastElementChild.textContent,start);
      assert.equal(one('.river-dot.timeline-active'),null);
    }
    find('Notra').focus();
    assert.equal(one('.show-period'),null);
    const november=one('.river-dot.timeline-active').parentElement.querySelector('.month-name');
    assert.equal(november.textContent,'Nov');
    assert.ok(!november.classList.contains('crowded'));
    assert.equal(one('.year-name.timeline-active').textContent,'2025');
    find('The Paved World').focus();
    assert.ok(november.classList.contains('crowded'));
    const june=one('.river-dot.timeline-active');
    assert.equal(june.parentElement.querySelector('.month-name').textContent,'Jun');
    find('The Eyeball Line').focus();
    const other=one('.river-dot.timeline-active');
    assert.notEqual(other,june);
    assert.equal(other.parentElement,june.parentElement);
    assert.equal(all('.river-dot.timeline-active').length,1);
    find('The Eyeball Line').blur();
    assert.equal(one('.timeline-active'),null);
  }finally{window.close()}
});

test('The glass bridge duration stays within the visible part of the Index when scrolling',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    one('[data-view="list"]').click();
    const row=all('.index-work').find(el=>el.textContent.includes('Vitrum Leve'));
    const axis=one('.river-axis');
    let top=-1100;
    axis.getBoundingClientRect=()=>({top,bottom:top+2200});
    row.getBoundingClientRect=()=>({top:top+1500,bottom:top+1550});
    row.focus();
    const range=one('.river-range.timeline-active');
    for(top of [-1100,-1250,-1650]){
      window.dispatchEvent(new window.Event('scroll'));
      const start=top+2200-parseFloat(range.style.bottom);
      const end=top+parseFloat(range.style.top);
      assert.ok(end>=8&&start<=window.innerHeight-8&&start>end);
      assert.ok(!range.classList.contains('compact'));
    }
    row.blur();
    assert.equal(one('.show-period'),null);
  }finally{window.close()}
});

test('The architecture archive stays outside the project count in every Index view',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    const count=all('.river-thumb').length;
    for(const view of ['grid','chart','list']){
      one(`[data-view="${view}"]`).click();
      assert.equal(Number(one('.river-heading sup').textContent),count);
      const list=view==='list';
      assert.equal(all('.architecture-archive').length,list?0:1);
      const archive=all(list?'.index-work:not([data-page])':'.architecture-archive a');
      assert.equal(one('.index-entry small, .architecture-archive small'),null);
      assert.match(archive[0].getAttribute('aria-label'),/Xiaohan Wang/);
      assert.match(archive[1].getAttribute('aria-label'),/MONOARCHI/);
      assert.deepEqual(archive.map(a=>[a.hostname,a.querySelector('time').dateTime.slice(0,4)||a.querySelector('time').textContent]),
        [['www.design.upenn.edu','2021'],['www.archdaily.com','2018']]);
      if(list){
        assert.deepEqual(archive.map(a=>a.querySelector('time').dateTime),['2021-05','2018-08']);
        assert.ok(archive.every(a=>a.nextElementSibling.textContent.trim()==='Archive'));
      }
    }
    one('.index-label').click();
    assert.equal(one('.architecture-archive'),null);
  }finally{window.close()}
});

test('Project pages retain their credits, illustrations and source links',()=>{
  const {window,one,all}=openIndex(true,true);
  try{
    for(const work of projects){
      one(`.river-thumb[data-work="${work.slug}"]`).closest('button').click();
      assert.equal(one('article h2').textContent,work.name);
      assert.ok(one('article .by').textContent.includes(work.by));
      assert.ok(one('article .related button'));
      if(work.url)assert.equal(one('article > a').href,work.url);
      const images=all('article img');
      assert.equal(images.length,1+(work.more||[]).flatMap(f=>f.tiles).length);
      for(const img of images){
        assert.ok(img.alt);
        assert.ok(readFileSync('.'+new URL(img.src).pathname).length);
      }
      one('.article-end [data-page="return"]').click();
    }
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
