// The April signpost (762c832) and the earlier bitmap title (bd6356c).
// The studies use the same stencil and type ramp as the live figure.
const signpostRamp='  ·∙:-=+░▒▓█';
const signpostTitle="YILIANG SHAO's WORK";
const signpostLine='The algorithm is forming itself. So is this site.';

function signpostField(cols,rows){
  const n=cols*rows;
  let u=new Float32Array(n).fill(1),v=new Float32Array(n);
  let nextU=new Float32Array(n),nextV=new Float32Array(n);
  const fixed=new Uint8Array(n),marks=new Array(n);
  const strokes=[];
  function mark(x,y,ch){
    const i=y*cols+x;
    marks[i]=ch;
    strokes.push(i);
    u[i]=.64;
    v[i]=.36;
  }
  function seed(x,y){
    for(let j=y-1;j<=y+1;j++)for(let k=x-1;k<=x+1;k++){
      const i=j*cols+k;
      if(!marks[i]&&!fixed[i]){u[i]=0;v[i]=1}
    }
  }
  function step(feed,kill,point,radius,scale=1){
    let x0=0,y0=0,x1=cols,y1=rows;
    if(point){
      // A local pass leaves every cell outside its circle exactly as it was.
      nextU.set(u);
      nextV.set(v);
      x0=Math.max(1,Math.floor((point.x-radius)/10));
      y0=Math.max(1,Math.floor((point.y-radius)/16));
      x1=Math.min(cols-1,Math.ceil((point.x+radius)/10));
      y1=Math.min(rows-1,Math.ceil((point.y+radius)/16));
    }
    for(let y=y0;y<y1;y++){
      const row=y*cols,up=y?row-cols:n-cols,down=y===rows-1?0:row+cols;
      for(let x=x0;x<x1;x++){
        if(point&&(x*10+5-point.x)**2+(y*16+8-point.y)**2>=radius*radius)continue;
        const i=row+x;
        if(fixed[i]){nextU[i]=1;nextV[i]=0;continue}
        const l=x?x-1:cols-1,r=x===cols-1?0:x+1;
        const a=u[i],b=v[i],reaction=a*b*b;
        const du=.05*(u[up+l]+u[up+r]+u[down+l]+u[down+r])
          +.20*(u[up+x]+u[row+l]+u[row+r]+u[down+x])-a;
        const dv=.05*(v[up+l]+v[up+r]+v[down+l]+v[down+r])
          +.20*(v[up+x]+v[row+l]+v[row+r]+v[down+x])-b;
        nextU[i]=a+.2097*scale*du-reaction+feed*(1-a);
        nextV[i]=b+.105*scale*dv+reaction-(feed+kill)*b;
      }
    }
    [u,nextU]=[nextU,u];
    [v,nextV]=[nextV,v];
  }
  function restore(bitmap=false){
    for(const i of strokes){
      v[i]+=(bitmap ? .055 : .03)*(.36-v[i]);
      if(!bitmap)u[i]+=.03*(.64-u[i]);
    }
  }
  function brush(x,y,contact){
    for(let row=Math.max(0,Math.floor(y/16)-3);row<Math.min(rows,y/16+3);row++){
      for(let col=Math.max(0,Math.floor(x/10)-4);col<Math.min(cols,x/10+4);col++){
        const i=row*cols+col;
        const weight=signpostPressure(col*10+5-x,row*16+8-y);
        if(!weight||fixed[i])continue;
        if(contact)contact[i]=Math.max(contact[i],weight);
        if(marks[i])v[i]*=1-.5*weight;
        else{
          v[i]=Math.min(.25,v[i]+.12*weight);
          u[i]=Math.max(.75,u[i]-.09*weight);
        }
      }
    }
  }
  function advance(point,scale=1,contact){
    if(point){
      brush(point.x,point.y,contact);
      for(const radius of signpostRadii)step(.037,.060,point,radius,scale);
    }
    for(let i=0;i<4;i++)step(.037,.060,null,0,scale);
    restore();
  }
  return {cols,rows,marks,fixed,mark,seed,step,restore,brush,advance,get u(){return u},get v(){return v}};
}

const signpostRadii=[70,140,210];

function signpostStart(field,steps,count){
  let state=412;
  function random(){
    state=state*16807%2147483647;
    return state/2147483647;
  }
  for(let i=0;i<count;i++){
    field.seed(1+Math.floor(random()*(field.cols-2)),1+Math.floor(random()*(field.rows-2)));
  }
  for(let i=0;i<steps;i++){field.step(.037,.060);field.restore()}
}

function signpostPressure(dx,dy){
  const t=Math.max(0,1-Math.hypot(dx,dy)/40);
  return t*t*(3-2*t);
}

function signpostKey(v){
  return Math.min(signpostRamp.length-1,Math.floor(v/.4*signpostRamp.length));
}

function signpostLetter(ch,value){
  if(value>.85)return ch;
  if(value>.65)return '▓';
  if(value>.45)return '▒';
  if(value>.25)return '░';
  return value>.08?'·':'';
}

function signpostPrinter(canvas,field){
  const {cols,rows,marks}=field;
  const ctx=canvas.getContext('2d');
  canvas.width=cols*20;
  canvas.height=rows*32;
  ctx.scale(2,2);
  const atlas=document.createElement('canvas');
  const glyphs=signpostRamp+'╔╗╚╝═║';
  atlas.width=glyphs.length*20;
  atlas.height=32;
  const ink=atlas.getContext('2d');
  ink.fillStyle='#98c5a7';
  ink.font='26px Consolas, monospace';
  ink.textBaseline='middle';
  ink.textAlign='center';
  for(let i=2;i<glyphs.length;i++)ink.fillText(glyphs[i],20*i+10,16);
  return function print(values,continuous=false){
    ctx.fillStyle='#101513';
    ctx.fillRect(0,0,cols*10,rows*16);
    ctx.fillStyle='#98c5a7';
    for(let i=0;i<values.length;i++){
      const x=i%cols*10,y=Math.floor(i/cols)*16;
      if(continuous){
        ctx.globalAlpha=Math.min(1,values[i]/.4);
        ctx.fillRect(x,y,10,16);
      }else{
        const index=marks[i]&&values[i]>.10?glyphs.indexOf(marks[i]):signpostKey(values[i]);
        if(index>=2)ctx.drawImage(atlas,index*20,0,20,32,x,y,10,16);
      }
    }
    ctx.globalAlpha=1;
    return ctx;
  };
}

// Fixed starts allow a reader to reverse time or change the printing without
// rerunning the solver on every pointer event.
function signpostStudy(bitmap){
  const field=signpostField(55,17);
  if(bitmap){
    const letters=[
      [17,17,10,4,4,4,4],[31,4,4,4,4,4,31],[16,16,16,16,16,16,31],
      [31,4,4,4,4,4,31],[14,17,17,31,17,17,17],[17,25,21,19,17,17,17],[14,16,16,23,17,17,14]
    ];
    letters.forEach((letter,k)=>letter.forEach((bits,y)=>{
      for(let x=0;x<5;x++)if(bits&(16>>x))field.mark(7+6*k+x,5+y,'█');
    }));
  }else{
    field.seed(12,6);
    field.seed(28,10);
    field.seed(43,5);
  }
  const stride=bitmap?1:8;
  const frames=[field.v.slice()];
  for(let i=1;i<=120;i++){
    for(let s=0;s<stride;s++)field.step(.029,.057);
    if(bitmap)field.restore(true);
    frames.push(field.v.slice());
  }
  return {field,frames,stride};
}

function mountSignpost(leaf,credit,section){
  const cap=(n,text)=>`<figcaption><i>Fig. ${n}</i><span>${text}</span></figcaption>`;
  const heading=(n,text)=>`<h3><span>${n}</span>${text}</h3>`;
  const timeline=(label,value,max=120)=>`<div class="pond-controls">
    <button type="button">Play</button>
    <input type="range" aria-label="${label}" min="0" max="${max}" value="${value}"><output></output>
  </div>`;
  const article=document.createElement('article');
  article.className='pond-story signpost-story';
  article.innerHTML=`
    ${credit}
    <div class="pond-heading">
      <h2 id="title">The bright end <em>of the line</em></h2>
      <time datetime="2026-01">January 2026</time>
    </div>
    <p class="pond-lead">When you move the mouse away, keep an eye on the spot you leave behind.</p>
    <figure class="sign-live">
      <canvas aria-label="Yiliang Shao’s work. The algorithm is forming itself. So is this site. Move across the letters to erase them, or use the button below."></canvas>
      <div class="pond-tools">
        <button type="button" data-erase>Rub out my name</button>
        <button type="button" data-reset>Reset</button>
        <button type="button" data-run>Play</button>
      </div>
      ${cap(1,'My portfolio while it was under construction. Hold the pointer still for a second in the pattern above my name. Pull away and keep watching the spot you left.')}
    </figure>
    <p>I’d taken down my old portfolio before the new one was ready. I put a sign on the door. Then I spent the weekend working on the sign.</p>
    <p>The line under my name read “The algorithm is forming itself. So is this site.” Drag the pointer through the pattern and you get something like ink trailing through water. Leave it in one place for a moment and something stranger happens.</p>

    <p>A clearing opens up. For a little while there’s bare ground where the pointer was. Then a little arm reaches in from the edge. The tip is brighter than the rest of it. It looks for all the world like a creature growing into the space you’ve just made.</p>

    ${heading('01','A typewriter with twelve keys')}
    <p>Take the sign out for a minute. Start with three little squares, each three cells on a side. Press Play and watch the middle of each square.</p>
    <figure class="sign-seeds">
      <div class="pond-tools" role="group" aria-label="How to draw the field">
        <button type="button" aria-pressed="true">Type</button>
        <button type="button" aria-pressed="false">Concentration</button>
      </div>
      <canvas aria-label="Three small patches grow into rings. The top and bottom edges of the grid join."></canvas>
      ${timeline('Growth of the three patches',30)}
      ${cap(2,'Three drops on a grid of 55 by 17 cells. Switch to Concentration to see the amount of V in each cell at the same instant. The edges wrap, so anything that goes off the bottom comes back in at the top.')}
    </figure>
    <p>The page runs a reaction-diffusion simulation. Each cell keeps two numbers, <i>U</i> and <i>V</i>. In the Gray-Scott model, a little of <i>U</i> turns into <i>V</i> wherever the two meet. The amount that changes hands in one step is <i>UV²</i>. Double <i>V</i> and, for the same supply of <i>U</i>, the reaction goes four times as fast.</p>
    <p>Both spread to the eight cells next door. Fresh <i>U</i> comes in and some <i>V</i> drains away. The middle of each patch runs short of <i>U</i> while the rim has a whole neighborhood to draw on. By step 240 you can see daylight through all three.</p>
    <p>That soft edge around each patch gave me a small typesetting problem. How do you type a blur?</p>
    <figure class="sign-map">
      <div class="sign-pair">
        <div><i>Reaction-diffusion</i><canvas tabindex="0" aria-label="Concentration of V. Point or use the arrow keys to sample a cell."></canvas></div>
        <div><i>ASCII art</i><canvas tabindex="0" aria-label="The same field printed as type. Point or use the arrow keys to sample a cell."></canvas></div>
      </div>
      <div class="sign-scale">
        <div class="sign-readout"><span>V = <output></output></span><span>Key <output></output></span></div>
        <div class="sign-gradient"></div>
        <div class="sign-keys">${[...signpostRamp].map((ch,i)=>`<button aria-label="Key ${i+1}, ${ch===' '?'space':ch}">${ch}</button>`).join('')}</div>
        <div class="sign-ticks"><span>0</span><span>0.1</span><span>0.2</span><span>0.3</span><span>0.4</span></div>
      </div>
      ${cap(3,'One field, printed twice. Move across either image to follow a cell through the scale. Pick a key to find a cell that prints it.')}
    </figure>
    <p>I divided the interval from zero to 0.4 into twelve equal parts. A cell with 0.20 of <i>V</i> gets the seventh key, an equals sign. At 0.24 it gets a plus. Anything from 11/30 up gets a solid block.</p>
    <p>The first two keys are both spaces. That gives the page a little more black. A cell can be quite busy before it has anything to say.</p>

    ${heading('02','Ink in water')}
    <p>Try a quick stroke across the picture. Then go back over the same stretch slowly. The quick stroke can vanish almost as soon as you make it. The slow one can still be changing shape long after you’ve lifted your finger.</p>
    <figure class="sign-wake">
      <div class="pond-tools" role="group" aria-label="Cursor study">
        <button data-mode="ink" aria-pressed="true">Ink &amp; water</button>
        <button data-mode="field" aria-pressed="false">Concentration</button>
        <button data-mode="type" aria-pressed="false">Type</button>
      </div>
      <div class="sign-ink-key"><span>Fresh brush marks</span><span>Growing pattern</span></div>
      <canvas aria-label="Draw across the field to set the pattern in motion, or use Trace a loop."></canvas>
      <div class="pond-tools">
        <button data-trace>Trace a loop</button>
        <button data-reach aria-pressed="false">Show reach</button>
        <button data-reset>Reset</button>
        <button data-run>Play</button>
      </div>
      ${cap('4a','The warm tint shows where the brush has just touched the grid. Watch the green pattern curl beyond it. Pause and switch to Concentration or Type to see the same instant without the tint.')}
    </figure>
    <p>It looks like a current has picked up the ink. There’s no current in the code. A passing brush changes the two numbers in each cell it touches. Then the very same rule that grew those three rings in Figure 2 goes to work on the stroke.</p>
    <p>At the center of the brush I add 0.12 to <i>V</i> and take 0.09 from <i>U</i>. Both adjustments taper off over 40 pixels. Then I cap <i>V</i> at 0.25 and keep <i>U</i> at or above 0.75 inside the brush. Run it over a patch where <i>V</i> is already 0.4 and you’ll take ink <em>out</em>.</p>
    <p>Turn on <em>Show reach</em>. The small circle is the brush. I give the reaction an extra step inside each of the three larger circles. Right under your finger the grid gets seven steps while the rest of the page gets four.</p>
    <figure class="sign-dabs">
      <div class="sign-pair">
        <div><i>One frame of contact</i><canvas aria-label="One brief touch fades away."></canvas></div>
        <div><i>Two frames of contact</i><canvas aria-label="An extra frame of contact starts a growing ring."></canvas></div>
      </div>
      ${timeline('Frames since the brush first touched the grid',44,100)}
      ${cap('4b','The thin circle marks the brush. Press Play. Both patches get the same touch on frame one. Only the one on the right gets a second.')}
    </figure>
    <p>That extra frame buys the second drop a future. On the left, <i>V</i> spreads out and drains away faster than the reaction can replace it. On the right, enough <i>V</i> gathers to keep making more. Remember the square in <i>UV²</i>.</p>

    ${heading('03','Who gets the empty land?')}
    <p>Now put the pattern back. Hold the brush still for 50 frames and take it away. That’s where the clock below starts. Watch the little patch between the two arms.</p>
    <figure class="sign-growth">
      <div class="pond-tools" role="group" aria-label="How to see the clearing">
        <button data-layer="type" aria-pressed="true">Type</button>
        <button data-layer="v" aria-pressed="false">Ink · V</button>
        <button data-layer="u" aria-pressed="false">Supply · U</button>
      </div>
      <canvas aria-label="A gap opens where the brush left. Two fixed markers compare the tip of a returning arm at frame 90 with a point four columns behind it."></canvas>
      ${timeline('Frames since lifting the brush',90,160)}
      <div class="pond-stops">
        <button data-jump="0">Lift</button><button data-jump="40">Clearing</button>
        <button data-jump="90">Bright tip</button><button data-jump="120">New growth</button>
      </div>
      <div class="sign-samples"><output></output><output></output></div>
      ${cap(5,'The two markers stay put. At frame 90, A catches the growing tip. B sits four cells farther back on the same arm. Switch between the ink and its supply to see what’s in the gap.')}
    </figure>
    <p>The first surprise is how much ink is still there when the brush leaves. Choose <em>Lift</em>. The center is a solid block. The clearing comes <em>afterward</em>.</p>
    <p>Without the brush replenishing the supply, the reaction soon runs short of <i>U</i>. The ink thins out. By frame 40 the center looks empty. Choose <em>Supply</em> and the hole lights up. Fresh <i>U</i> has been coming in all along, and now there’s hardly any <i>V</i> left there to use it.</p>
    <div class="pond-callout">That patch of bare ground is full of food.</div>
    <p>Choose <em>Type</em> and then <em>Bright tip</em>. The arm that’s growing in from the right has a solid block at A. Four spaces back, at B, there’s a plus sign.</p>
    <p>Look just ahead of the tip. There’s plenty of <i>U</i> there, but very little <i>V</i> to get a reaction going. The arm supplies the missing ingredient. A little <i>V</i> spreads into the next cell, where it can make more of itself. At frame 90 the reaction at A makes about twice as much ink per step as it does at B. Behind the tip, the ink has thinned to 0.258 at B, down from 0.386 at A.</p>
    <p>Advance to <em>New growth</em>. The brightest part has moved one cell to the left. There’s no instruction to draw a bright head on the end of a duller body. The same twelve keys print the whole thing.</p>

    <p>When the portfolio was ready, the sign came down. I kept the part where you could waste a little time on the homepage. These days you can <a href="#river/tangents/swimming">feed the fish</a>.</p>
    <details class="sign-letters">
      <summary>What about the letters on the sign?</summary>
      <p>There was a limit to how much growth a sign could take. In the April 11 code each letter was five cells across and seven tall. Here’s a new experiment with that alphabet, on its own.</p>
      <figure class="sign-name">
        <canvas aria-label="The letters YILIANG growing into the gaps between them."></canvas>
        ${timeline('Steps since planting the letters',0)}
        <div class="sign-reading"><div><button data-jump="18">Step 18</button><button data-jump="19">Step 19</button></div><output></output></div>
        ${cap(6,'Each stroke gets a little extra ink. By step 19 the space between the first I and L has earned a solid block of its own.')}
      </figure>
      <p>Later that afternoon I put my name on a second canvas and kept the field underneath it blank. You can still rub the letters out. Each one gets back 2.2 percent of what it’s missing per frame.</p>
      <figure class="sign-return">
        <div class="sign-word" aria-hidden="true"></div>
        ${timeline('Frames since erasing the Y',85,100)}
        <div class="sign-reading"><div><button data-jump="85">Frame 85</button><button data-jump="86">Frame 86</button></div><output></output></div>
        ${cap(7,'One Y, erased completely. At frame 86 its value crosses 0.85, and the letter replaces the shading.')}
      </figure>
    </details>
    <aside class="pond-notes">
      <h4>Notes on the studies</h4>
      <p>Figures 1 and 4a use the April 12 brush with a feed rate of 0.037 and a kill rate of 0.060. The extra passes cover radii of 70, 140 and 210 pixels in the original drawing. The warm tint in Figure 4a is a guide to brush contact. It fades independently of the reaction.</p>
      <p>Figures 4b and 5 use those same rates with diffusion held fixed for replay. Figure 4b starts at <i>U</i> = 1 and <i>V</i> = 0. Figure 5 starts with a seeded pattern. The readings are for two cells in that run.</p>
      <p>Figures 2 and 6 use a feed rate of 0.029 and a kill rate of 0.057. Figure 3 uses the rates from Figure 1. The smooth image blends neighboring samples. The type uses each cell’s own value.</p>
    </aside>
    <div class="pond-end"><button data-page="return">${arrow} Back to ${section}</button><button data-page="home">Visit the river ${arrow}</button></div>`;
  leaf.append(article);
  const controls=new AbortController();
  const {signal}=controls;
  signpostLive(article.querySelector('.sign-live'),signal);
  signpostFrames(article.querySelector('.sign-seeds'),false,signal);
  signpostMapping(article.querySelector('.sign-map'));
  signpostLive(article.querySelector('.sign-wake'),signal);
  signpostDabs(article.querySelector('.sign-dabs'),signal);
  signpostGrowth(article.querySelector('.sign-growth'),signal);
  signpostFrames(article.querySelector('.sign-name'),true,signal);
  const recovery=article.querySelector('.sign-return');
  const word=recovery.querySelector('.sign-word');
  word.innerHTML='<span></span>ILIANG';
  signpostTimeline(recovery,signal,frame=>{
    const value=1-.978**frame;
    const glyph=signpostLetter('Y',value);
    word.firstChild.textContent=glyph;
    word.firstChild.style.opacity=value>.85?1:value;
    recovery.querySelector('.sign-reading output').textContent=`${value.toFixed(4)} · ${glyph||'blank'}`;
    return 'Frame '+frame;
  });
  return ()=>controls.abort();
}

function signpostFrames(figure,bitmap,signal){
  const {field,frames,stride}=signpostStudy(bitmap);
  const print=signpostPrinter(figure.querySelector('canvas'),field);
  const options=figure.querySelectorAll('.pond-tools button');
  const reading=figure.querySelector('.sign-reading output');
  let continuous=false;
  const redraw=signpostTimeline(figure,signal,index=>{
    const values=frames[index];
    const ctx=print(values,continuous);
    if(bitmap){
      ctx.strokeStyle='#ff8065';
      ctx.lineWidth=1.4;
      ctx.strokeRect(179,175,12,18);
      const v=values[11*field.cols+18];
      const ch=signpostRamp[signpostKey(v)];
      reading.textContent=`V = ${v.toFixed(4)} · ${ch===' '?'space':ch}`;
    }
    return 'Step '+index*stride;
  });
  options.forEach((button,i)=>button.onclick=()=>{
    continuous=i===1;
    for(const other of options)other.setAttribute('aria-pressed',other===button);
    redraw();
  });
}

// Save actual solver frames so scrubbing backward and changing layers agree.
function signpostReplay(field,hold,duration){
  const point={x:field.cols*5,y:field.rows*8};
  const frames=[];
  for(let i=0;i<=duration;i++){
    if(i)field.advance(i<=hold?point:null);
    frames.push({u:field.u.slice(),v:field.v.slice()});
  }
  return frames;
}

function signpostDabs(figure,signal){
  const panels=[...figure.querySelectorAll('canvas')].map((canvas,i)=>{
    const field=signpostField(31,15);
    const frames=signpostReplay(field,i+1,100);
    const ctx=canvas.getContext('2d');
    canvas.width=620;
    canvas.height=480;
    ctx.scale(2,2);
    const tones=signpostTones(canvas,field);
    return index=>{
      tones(frames[index].v);
      ctx.strokeStyle=(index>0&&index<=i+1)?'#ff9858':'rgba(255,249,229,.62)';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.arc(field.cols*5,field.rows*8,40,0,Math.PI*2);
      ctx.stroke();
    };
  });
  signpostTimeline(figure,signal,index=>{
    panels.forEach(panel=>panel(index));
    return 'Frame '+index;
  });
}

function signpostGrowthRun(){
  const field=signpostField(59,21);
  signpostStart(field,460,13);
  const frames=signpostReplay(field,50,210).slice(50);
  return {field,frames};
}

function signpostGrowth(figure,signal){
  const {field,frames}=signpostGrowthRun();
  const canvas=figure.querySelector('canvas');
  const print=signpostPrinter(canvas,field);
  const tones=signpostTones(canvas,field);
  const options=figure.querySelectorAll('[data-layer]');
  const samples=figure.querySelectorAll('.sign-samples output');
  let layer='type';
  const redraw=signpostTimeline(figure,signal,index=>{
    const {u,v}=frames[index];
    const ctx=layer==='type'?print(v):layer==='u'?tones(u,1):tones(v);
    samples.forEach((output,i)=>{
      const col=i?34:30,row=9;
      const cell=row*field.cols+col;
      const label=i?'B':'A';
      const glyph=signpostRamp[signpostKey(v[cell])];
      output.textContent=label+'   U '+u[cell].toFixed(3)+'   V '+v[cell].toFixed(3)+'   '+(glyph===' '?'␣':glyph);
      const x=col*10+5,y=row*16+8;
      const tagX=x+(i?20:-20),tagY=y-50;
      ctx.strokeStyle='#ff9878';
      ctx.lineWidth=1.4;
      ctx.strokeRect(x-6,y-9,12,18);
      ctx.beginPath();
      ctx.moveTo(x,y-9);
      ctx.lineTo(x,tagY+22);
      ctx.lineTo(tagX,tagY);
      ctx.stroke();
      ctx.fillStyle='#ff9878';
      ctx.beginPath();
      ctx.arc(tagX,tagY,12,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle='#101513';
      ctx.font='bold 15px monospace';
      ctx.textBaseline='middle';
      ctx.textAlign='center';
      ctx.fillText(label,tagX,tagY);
    });
    return 'Frame '+index;
  });
  for(const button of options)button.onclick=()=>{
    layer=button.dataset.layer;
    for(const other of options)other.setAttribute('aria-pressed',other===button);
    redraw();
  };
}

function signpostTimeline(figure,signal,draw){
  const slider=figure.querySelector('input');
  const output=figure.querySelector('.pond-controls output');
  const button=figure.querySelector('.pond-controls button');
  const jumps=figure.querySelectorAll('[data-jump]');
  let frame,last,firstPlay=true;
  function render(){
    output.textContent=draw(slider.valueAsNumber);
    slider.setAttribute('aria-valuetext',output.textContent);
    for(const jump of jumps)jump.setAttribute('aria-pressed',jump.dataset.jump===slider.value);
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=0;
    button.textContent='Play';
  }
  function tick(now){
    if(now-last>=50){
      last=now;
      slider.stepUp();
      render();
      if(slider.value===slider.max)return stop();
    }
    frame=requestAnimationFrame(tick);
  }
  button.onclick=()=>{
    if(frame)return stop();
    if(firstPlay||slider.value===slider.max)slider.value=0;
    firstPlay=false;
    render();
    button.textContent='Pause';
    last=performance.now();
    frame=requestAnimationFrame(tick);
  };
  slider.oninput=()=>{stop();firstPlay=false;render()};
  for(const jump of jumps)jump.onclick=()=>{
    slider.value=jump.dataset.jump;
    slider.oninput();
  };
  signal.addEventListener('abort',stop);
  render();
  return render;
}

// Interpolate only for display. The type and the probe always read raw cell values.
function signpostTones(canvas,field){
  const {cols,rows}=field;
  const source=document.createElement('canvas');
  source.width=cols;
  source.height=rows;
  const ink=source.getContext('2d');
  const pixels=ink.createImageData(cols,rows);
  const ctx=canvas.getContext('2d');
  return function paint(values=field.v,ceiling=.4,contact){
    for(let i=0;i<values.length;i++){
      const level=Math.min(1,values[i]/ceiling);
      // Contact is an annotation. It never feeds back into U or V.
      const tint=contact?contact[i]:0;
      const k=i*4;
      pixels.data[k]=(16+162*level)*(1-tint)+255*tint;
      pixels.data[k+1]=(21+210*level)*(1-tint)+152*tint;
      pixels.data[k+2]=(19+175*level)*(1-tint)+88*tint;
      pixels.data[k+3]=255;
    }
    ink.putImageData(pixels,0,0);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(source,0,0,cols*10,rows*16);
    return ctx;
  };
}

function signpostMapping(figure){
  const field=signpostField(71,29);
  signpostStart(field,740,15);
  const {cols,rows,v}=field;
  const canvases=[...figure.querySelectorAll('canvas')];
  const keys=[...figure.querySelectorAll('.sign-keys button')];
  const [value,key]=figure.querySelectorAll('output');
  const scale=figure.querySelector('.sign-scale');
  const print=signpostPrinter(canvases[1],field);
  canvases[0].width=canvases[1].width;
  canvases[0].height=canvases[1].height;
  canvases[0].getContext('2d').scale(2,2);
  const tones=signpostTones(canvases[0],field);
  const maps=[tones(),print(v)];
  const backgrounds=maps.map(ctx=>{
    const copy=document.createElement('canvas');
    copy.width=ctx.canvas.width;
    copy.height=ctx.canvas.height;
    copy.getContext('2d').drawImage(ctx.canvas,0,0);
    return copy;
  });
  let x,y;
  function inspect(col,row){
    x=Math.max(0,Math.min(cols-1,col));
    y=Math.max(0,Math.min(rows-1,row));
    const sample=v[y*cols+x],index=signpostKey(sample);
    value.textContent=sample.toFixed(4);
    key.textContent=(index+1)+' · '+(signpostRamp[index]===' '?'space':signpostRamp[index]);
    scale.style.setProperty('--probe',Math.min(100,sample*250)+'%');
    keys.forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
    maps.forEach((ctx,i)=>{
      ctx.drawImage(backgrounds[i],0,0,cols*10,rows*16);
      const cx=x*10+5,cy=y*16+8;
      ctx.beginPath();
      ctx.arc(cx,cy,18,0,Math.PI*2);
      ctx.moveTo(cx,cy-22);ctx.lineTo(cx,cy-40);
      ctx.moveTo(cx,cy+22);ctx.lineTo(cx,cy+40);
      ctx.moveTo(cx-22,cy);ctx.lineTo(cx-40,cy);
      ctx.moveTo(cx+22,cy);ctx.lineTo(cx+40,cy);
      ctx.strokeStyle='#2c1814';ctx.lineWidth=5;ctx.stroke();
      ctx.strokeStyle='#ff8065';ctx.lineWidth=2.7;ctx.stroke();
    });
  }
  for(const canvas of canvases){
    canvas.onpointermove=canvas.onpointerdown=e=>{
      const box=canvas.getBoundingClientRect();
      inspect(Math.floor((e.clientX-box.left)*cols/box.width),Math.floor((e.clientY-box.top)*rows/box.height));
    };
    canvas.onkeydown=e=>{
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!delta)return;
      e.preventDefault();
      inspect(x+delta[0],y+delta[1]);
    };
  }
  keys.forEach((button,i)=>button.onclick=()=>{
    let closest=Infinity,selected;
    for(let k=0;k<v.length;k++){
      if(signpostKey(v[k])!==i)continue;
      const distance=(k%cols-cols/2)**2+(Math.floor(k/cols)-rows/2)**2;
      if(distance<closest){closest=distance;selected=k}
    }
    inspect(selected%cols,Math.floor(selected/cols));
  });
  keys[7].click();
}

function signpostLive(figure,signal){
  const canvas=figure.querySelector('canvas');
  const play=figure.querySelector('[data-run]');
  const narrow=matchMedia('(max-width:650px)');
  const wake=figure.classList.contains('sign-wake');
  const modes=figure.querySelectorAll('[data-mode]');
  const reach=figure.querySelector('[data-reach]');
  let field,contact,print,tones,letters,point,frame,last=0,visible=false,paused=reduced.matches;
  let mode=modes[0]?.dataset.mode,showReach=false,time=0,trace=-1;
  function reset(){
    const cols=narrow.matches?75:wake?125:159;
    const rows=narrow.matches?(wake?46:58):(wake?44:58);
    field=signpostField(cols,rows);
    print=signpostPrinter(canvas,field);
    letters=[];
    point=null;
    trace=-1;
    time=0;
    if(wake){
      contact=new Float32Array(cols*rows);
      tones=signpostTones(canvas,field);
      const count=narrow.matches?11:17;
      signpostStart(field,300,count);
    }else{
      placeSign(cols,rows);
      signpostStart(field,280,narrow.matches?21:40);
    }
    draw();
  }
  function placeSign(cols,rows){
    const left=Math.floor((cols-signpostLine.length-8)/2),top=rows/2-4;
    const right=left+signpostLine.length+7,bottom=top+7;
    for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
      if(y===top)field.mark(x,y,x===left?'╔':x===right?'╗':'═');
      else if(y===bottom)field.mark(x,y,x===left?'╚':x===right?'╝':'═');
      else if(x===left||x===right)field.mark(x,y,'║');
      else field.fixed[y*cols+x]=1;
    }
    function line(text,spacing,y,size){
      [...text].forEach((ch,i)=>letters.push({ch,x:cols*5+(i-(text.length-1)/2)*spacing,y,size,value:1}));
    }
    line(signpostTitle,19,(top+3)*16,32);
    line(signpostLine,10,(top+5.5)*16,15);
  }
  function draw(){
    const ctx=wake&&mode!=='type'?tones(field.v,.4,mode==='ink'?contact:null):print(field.v);
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    for(const {ch,x,y,value,size} of letters){
      ctx.font=size+'px Consolas, monospace';
      ctx.globalAlpha=value>.85?1:value;
      ctx.fillText(signpostLetter(ch,value),x,y);
    }
    ctx.globalAlpha=1;
    if(!point&&!showReach)return;
    ctx.save();
    ctx.translate(point?.x??field.cols*5,point?.y??field.rows*8);
    ctx.shadowColor='#101513';
    ctx.shadowBlur=3;
    ctx.fillStyle='#fff9e5';
    ctx.beginPath();
    ctx.arc(0,0,3,0,Math.PI*2);
    ctx.fill();
    for(const radius of showReach?[40,...signpostRadii]:[40]){
      ctx.strokeStyle=radius===40?'#fff9e5':'#ffb394';
      ctx.lineWidth=1.5;
      ctx.setLineDash(radius===40?[]:[6,6]);
      ctx.beginPath();
      ctx.arc(0,0,radius,0,Math.PI*2);
      ctx.stroke();
    }
    ctx.restore();
  }
  function step(){
    if(trace>=0){
      const angle=.4+trace/118*5.95;
      point={x:field.cols*(5+2.55*Math.cos(angle)),y:field.rows*(8+4.5*Math.sin(angle))};
      if(++trace>119){trace=-1;point=null}
    }
    for(const letter of letters){
      const pressure=point&&signpostPressure(letter.x-point.x,letter.y-point.y);
      if(pressure)letter.value=Math.max(0,letter.value-.15*pressure);
      else letter.value+=.022*(1-letter.value);
    }
    const scale=1+.22*Math.sin(time++*16.67*.000262);
    if(contact)for(let i=0;i<contact.length;i++)contact[i]*=.94;
    field.advance(point,scale,contact);
  }
  function run(now){
    if(now-last>=16){last=now;step();draw()}
    frame=requestAnimationFrame(run);
  }
  function playback(){
    cancelAnimationFrame(frame);
    if(paused&&trace<0)point=null;
    play.textContent=paused?'Play':'Pause';
    if(!signal.aborted&&!paused&&visible&&!document.hidden)frame=requestAnimationFrame(run);
  }
  function touch(e){
    // Crossing the canvas to switch layers must preserve the paused frame.
    if(paused)return;
    const rect=canvas.getBoundingClientRect();
    trace=-1;
    point={x:(e.clientX-rect.left)*field.cols*10/rect.width,y:(e.clientY-rect.top)*field.rows*16/rect.height};
    if(e.type==='pointerdown'){step();draw()}
  }
  canvas.onpointermove=canvas.onpointerdown=touch;
  canvas.onpointerleave=canvas.onpointercancel=canvas.onpointerup=()=>{
    if(!paused&&trace<0){point=null;draw()}
  };
  play.onclick=()=>{paused=!paused;playback()};
  figure.querySelector('[data-reset]').onclick=reset;
  reset();
  if(wake){
    for(const button of modes)button.onclick=()=>{
      mode=button.dataset.mode;
      figure.querySelector('.sign-ink-key').hidden=mode!=='ink';
      for(const other of modes)other.setAttribute('aria-pressed',other===button);
      draw();
    };
    reach.onclick=()=>{
      showReach=!showReach;
      reach.setAttribute('aria-pressed',showReach);
      reach.textContent=showReach?'Hide reach':'Show reach';
      draw();
    };
    figure.querySelector('[data-trace]').onclick=()=>{
      reset();
      trace=0;
      paused=false;
      playback();
    };
    // Leave the first arc visible before the figure scrolls into view.
    trace=0;
    for(let i=0;i<72;i++)step();
    draw();
  }else{
    figure.querySelector('[data-erase]').onclick=()=>{
      for(let i=0;i<signpostTitle.indexOf("'");i++)letters[i].value=0;
      draw();
    };
  }
  const threshold=wake ? .25 : .01;
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=threshold;
    playback();
  },{threshold});
  observer.observe(canvas);
  reduced.addEventListener('change',()=>{paused=reduced.matches;playback()},{signal});
  narrow.addEventListener('change',reset,{signal});
  document.addEventListener('visibilitychange',playback,{signal});
  signal.addEventListener('abort',()=>{observer.disconnect();cancelAnimationFrame(frame)});
}
