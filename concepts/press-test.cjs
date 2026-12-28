// Standalone geometry and interaction checks. Requires jsdom and @napi-rs/canvas.
const {JSDOM}=require('jsdom');
const {createCanvas}=require('@napi-rs/canvas');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const sources=['collection','type-press','type-page','ascii','folio'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8'));
function test(width,height,reducedMotion){
  const dom=new JSDOM('<main></main><dialog></dialog>',{runScripts:'outside-only',pretendToBeVisual:true});
  const window=dom.window,doc=window.document;
  const queue=new Map();
  let seq=0,now=0;
  window.requestAnimationFrame=cb=>{queue.set(++seq,cb);return seq};
  window.cancelAnimationFrame=n=>queue.delete(n);
  window.performance.now=()=>now;
  window.scrollTo=()=>{};
  const motion=new window.EventTarget();
  motion.matches=reducedMotion;
  window.matchMedia=()=>motion;
  window.ResizeObserver=class {observe(){} disconnect(){}};
  const modal=doc.querySelector('dialog');
  modal.showModal=()=>{modal.open=true};
  modal.close=()=>{modal.open=false};
  const out=createCanvas(width,height);
  const ctx=out.getContext('2d');
  const fill=ctx.fillText.bind(ctx);
  ctx.fillText=(text,...rest)=>{
    assert.match(text,/^[!-~]$/);
    fill(text,...rest);
  };
  const namePrint=[];
  const layers=new WeakMap();
  window.HTMLCanvasElement.prototype.getContext=function(){
    if(this.closest('.object'))return ctx;
    if(!layers.has(this)){
      const layer=createCanvas(this.width,this.height).getContext('2d');
      if(this.closest('.spine')){
        const typeset=layer.fillText.bind(layer);
        layer.fillText=(letter,...position)=>{
          namePrint.push({letter,ink:layer.fillStyle,alpha:layer.globalAlpha});
          typeset(letter,...position);
        };
      }
      layers.set(this,layer);
    }
    return layers.get(this);
  };
  window.Element.prototype.getBoundingClientRect=function(){
    if(this.matches('.ink-title'))return {width,height:72,top:16,left:0};
    if(this.matches('.leader'))return {width:width*.42,height:4,top:130+35*Number(this.parentNode.style.getPropertyValue('--order')),left:width*.45};
    return {width,height,left:0,top:120};
  };
  function step(ms){
    now+=ms;
    const callbacks=Array.from(queue.values());
    queue.clear();callbacks.forEach(cb=>cb(now));
  }
  window.eval('function section(){} function connections(){} function editions(){} function river(){}\n'+sources.join('\n')+'\ncontroller.abort();controller=new AbortController();document.body.className="ascii";onKey=ascii(controller.signal);window.stopDrawing=()=>controller.abort();');
  const el=sel=>doc.querySelector(sel);
  function verifyName(){
    const letters=namePrint.map(p=>p.letter);
    assert.deepEqual(new Set(letters),new Set('YiliangShao'));
    assert.equal(new Set(namePrint.map(p=>p.ink)).size,1);
    assert(namePrint.every(p=>p.alpha===1));
    namePrint.length=0;
    return letters.join('');
  }
  const dayName=verifyName();
  const stage=el('.object');
  const name=()=>stage.getAttribute('aria-label');
  Object.defineProperty(stage,'clientWidth',{value:width});
  stage.setPointerCapture=()=>{};
  assert.match(name(),/Research/);
  const initial=out.toBuffer('image/png');
  step(20);step(80);
  assert.equal(initial.equals(out.toBuffer('image/png')),reducedMotion);
  assert.equal(queue.size,reducedMotion?0:1);
  Object.defineProperty(doc,'hidden',{configurable:true,value:true});
  doc.dispatchEvent(new window.Event('visibilitychange'));
  assert.equal(queue.size,0);
  const hidden=out.toBuffer('image/png');
  step(5000);
  Object.defineProperty(doc,'hidden',{configurable:true,value:false});
  doc.dispatchEvent(new window.Event('visibilitychange'));
  step(20);
  assert(hidden.equals(out.toBuffer('image/png')));
  stage.onpointerdown({button:0,clientX:width*.9,pointerId:4});
  stage.onpointermove({clientX:width*.75,pointerId:4});
  if(!reducedMotion)assert(!initial.equals(out.toBuffer('image/png')));
  const scrubbed=out.toBuffer('image/png');
  step(80);step(800);
  assert(scrubbed.equals(out.toBuffer('image/png')),'The morph moved under a stationary pointer');
  stage.onpointermove({clientX:width*.685,pointerId:4});
  const title=out.toBuffer('image/png');
  step(500);
  assert(title.equals(out.toBuffer('image/png')),'The lettering drifted during a hold');
  stage.onpointermove({clientX:width*.75,pointerId:4});
  assert(scrubbed.equals(out.toBuffer('image/png')),'Reversing the drag did not restore the same frame');
  stage.onpointermove({clientX:width*.9,pointerId:4});
  stage.onlostpointercapture({pointerId:4});
  step(155);step(160);
  assert(hidden.equals(out.toBuffer('image/png')),'Rotation advanced before the release settled');
  step(90);
  assert.equal(hidden.equals(out.toBuffer('image/png')),reducedMotion,'Rotation did not resume correctly');
  stage.onpointerdown({button:0,clientX:width*.9,pointerId:4});
  stage.onpointermove({clientX:width*.5,pointerId:4});
  stage.onlostpointercapture({pointerId:4});
  stage.onclick({detail:1});
  assert(!modal.open);
  step(800);
  assert.match(name(),/Essays/);
  const seen=new Set(),shapes=new Set();
  const back=()=>el('header [data-page="return"]').click();
  const midpoints=new Set();
  const between=()=>{
    step(490);
    midpoints.add(out.toBuffer('image/png').toString('base64'));
    step(500);
  };
  for(const [i,btn] of [...doc.querySelectorAll('.choice')].entries()){
    btn.onpointerenter({pointerType:'mouse'});
    between();
    const settled=out.toBuffer('image/png');
    shapes.add(settled.toString('base64'));
    step(80);
    assert.equal(settled.equals(out.toBuffer('image/png')),reducedMotion);
    stage.click();
    assert.equal(el('.type-list h1 span').textContent,['Tangents','Research','Essays','Practice'][i]);
    assert(!modal.open);
    assert.equal(!!el('.in-flight'),!reducedMotion);
    step(410);step(430);
    assert(!el('.in-flight'));
    assert.equal(queue.size,0);
    for(const id of [...doc.querySelectorAll('.entries button')].map(b=>b.dataset.page)){
      const row=el('.entries button[data-page="'+id+'"]');
      const title=row.querySelector('span').textContent;
      row.click();
      assert(!modal.open);
      assert.equal(el('.feature #title').textContent,title);
      assert(!el('.entries'));
      seen.add(id);
      back();
      assert(el('.entries'));
    }
    back();
    assert(el('.type-page').hidden);
  }
  assert.equal(shapes.size,4);
  assert.equal(seen.size,24);
  window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowRight'}));
  between();
  assert.match(name(),/Tangents/);
  window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowRight'}));
  step(1000);
  if(!reducedMotion)for(const image of midpoints)assert(!shapes.has(image));
  assert.match(name(),/Research/);
  const beforeNight=out.toBuffer('image/png');
  el('.light').click();
  assert.equal(verifyName(),dayName);
  assert(!beforeNight.equals(out.toBuffer('image/png')));
  el('.light').click();
  assert.equal(verifyName(),dayName);
  assert(beforeNight.equals(out.toBuffer('image/png')));
  el('[data-page="index"]').click();
  assert.equal(doc.querySelectorAll('.directory .rows button').length,24);
  assert.deepEqual([...doc.querySelectorAll('.rows h3')].map(el=>el.textContent),['Tangents','Research','Essays','Practice']);
  el('.directory .rows button').click();
  assert(el('.feature'));
  back();back();
  el('[data-page="about"]').click();
  assert(el('.directory'));
  assert(!modal.open);
  back();
  window.stopDrawing();
  assert.equal(queue.size,0);
  window.close();
  console.log(width,height,'ASCII-only, drag, letter assembly, full pages, keyboard, lighting, all 24 entries passed');
}
test(540,540,false);
test(342,376,true);
