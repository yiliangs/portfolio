import '../src/text-rippling.js';
import {boxSamples,createHeatField,glowWeight,parchmentShader,SHEET_W,SHEET_H,CONT_LEVELS,burnTiming} from '../parchment.js';
import * as THREE from '../vendor/three-0.160.0.module.min.js';
export {createHeatField};

const ink='#22211e',paper='#f6f1e5';
const {PI,min,max,round,floor}=Math;
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x));

// All diagrams stop with the article. A change of layer keeps the same
// sample on screen. A deliberate change of time stops the player.
export function mountStudies(article,players){
  const find=s=>article.querySelector(s);
  const glow=find('.glow-study');
  document.fonts.load('400 144px Newsreader').catch(()=>{}).then(()=>{
    if(players.signal.aborted)return;
    wordStudy(glow,players);
    glyphStudy(find('.glyph-study'),players);
  });
  matches(find('.match-study'),players);
  const terrain=find('.terrain-study'),clock=find('.clock-study');
  let studio;
  const ready=new IntersectionObserver(entries=>{
    if(players.signal.aborted)return;
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      ready.unobserve(target);
      if(!studio){
        try {studio=paperStudio()}
        catch{
          ready.disconnect();
          for(const fig of [terrain,clock]){
            fig.querySelector('canvas').replaceWith('The contour studies require WebGL. Open this page in a browser with hardware acceleration enabled.');
            fig.querySelectorAll('button,input').forEach(control=>control.disabled=true);
          }
          return;
        }
      }
      if(target===terrain)sectionStudy(target,players,studio);
      else returnStudy(target,players,studio);
    }
  },{rootMargin:'1000px'});
  ready.observe(terrain);ready.observe(clock);
  players.signal.addEventListener('abort',()=>{ready.disconnect();studio?.destroy()});
}

function timeline(fig,players,rate,paint){
  const range=fig.querySelector('input'),output=fig.querySelector('.pond-controls output');
  const play=fig.querySelector('.pond-controls button');
  const modes=fig.querySelectorAll('[data-mode]');
  const start=+range.min,limit=+range.max;
  let mode=fig.querySelector('[data-mode][aria-pressed=true]').dataset.mode;
  let at=+range.value,first=true;
  function draw(){
    range.value=round(at);
    output.value=paint(at,mode);
    range.setAttribute('aria-valuetext',output.value);
  }
  const playback=players.player(fig,dt=>{
    if(first||at>=limit)at=start;
    first=false;
    at=min(limit,at+rate*dt);
    draw();
    if(at>=limit)playback.run(false);
  },play,range.getAttribute('aria-label'));
  function seek(n){
    first=false;
    playback.run(false);
    at=clamp(n,start,limit);
    draw();
  }
  range.oninput=()=>seek(+range.value);
  modes.forEach(b=>b.onclick=()=>{
    mode=b.dataset.mode;
    modes.forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
    draw();
  });
  for(const b of fig.querySelectorAll('[data-seek]'))b.onclick=()=>seek(+b.dataset.seek);
  draw();
  fig.querySelectorAll('input,button').forEach(control=>control.disabled=false);
  return {seek,draw};
}

function toggle(button,what,change){
  button.onclick=()=>{
    const on=button.getAttribute('aria-pressed')!=='true';
    button.setAttribute('aria-pressed',String(on));
    button.textContent=(on?'Hide ':'Show ')+what;
    change(on);
  };
}

function pointOn(canvas,move,hover=false){
  function read(e){
    const r=canvas.getBoundingClientRect();
    move(clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height));
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);read(e)};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)||hover&&e.pointerType==='mouse')read(e)};
}

// The letter centers are measured, not evenly spaced. The curves show
// the settled response between centers, the marks show actual samples.
function wordStudy(fig,players){
  const canvas=fig.querySelector('canvas'),g=canvas.getContext('2d');
  const probeLight=fig.querySelector('[data-light]'),probeHeat=fig.querySelector('[data-input]');
  const word='computation',font='300 98px Newsreader, Georgia, serif';
  const gold='#a16c20',red='#a43826',ground='#f3f2f2';
  const presets=fig.querySelectorAll('[data-brightness]');
  g.font=font;
  const advances=Array.from(word,ch=>g.measureText(ch).width);
  let left=(1000-advances.reduce((a,b)=>a+b,0))/2;
  const xs=advances.map(width=>{left+=width;return left-width/2});
  const u=xs[word.indexOf('u')];
  const heat=b=>glowWeight(b)**2;
  const gaussian=globalThis.TextRippling.falloffs.gaussian;
  let radius;
  function line(x,y,x2,y2,color,dash=[],width=1.25){
    g.beginPath();g.setLineDash(dash);g.lineWidth=width;
    g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=color;g.stroke();g.setLineDash([]);
  }
  function dot(x,y,color,r=5){
    g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=color;g.fill();
  }
  function render(cursor,mode){
    radius=+mode;
    const glow=x=>gaussian(x-cursor,radius);
    const small=canvas.clientWidth<540;
    const H=small?650:500,top=small?220:185,bottom=H-(small?80:60);
    const height=v=>bottom-v*(bottom-top);
    const scale=canvas.width/1000;
    if(canvas.height!==H*scale)canvas.height=H*scale;
    g.setTransform(scale,0,0,scale,0,0);
    g.fillStyle=ground;g.fillRect(0,0,1000,H);
    g.textAlign='center';g.font=font;
    xs.forEach((x,i)=>{
      const b=glow(x);
      g.fillStyle='rgb('+[32+143*Math.sqrt(b),31+90*Math.sqrt(b),29+19*Math.sqrt(b)].join(',')+')';
      g.shadowColor='rgba(182,130,53,'+.56*b+')';g.shadowBlur=b*16;
      g.fillText(word[i],x,113);
      g.shadowBlur=0;
    });
    const handle=small?19:12;
    g.fillStyle=gold;g.fillRect(clamp(cursor-handle/2,0,1000-handle),22,handle,handle);
    line(u-23,128,u+23,128,ink,[],small?3:2);
    line(u,136,u,bottom,'#625947',[4,5],small?2:1.25);
    g.font=(small?'34':'23')+'px Newsreader, Georgia';
    for(const v of [0,.55,1]){
      line(88,height(v),960,height(v),v===.55?'#b4a890':'#d3cfc5',v===.55?[6,6]:[]);
      g.fillStyle='#666052';g.textAlign='right';g.fillText(String(v),72,height(v)+8);
    }
    for(const [fn,color] of [[glow,gold],[x=>heat(glow(x)),red]]){
      g.beginPath();
      for(let x=88;x<=960;x+=2)g.lineTo(x,height(fn(x)));
      g.strokeStyle=color;g.lineWidth=small?4:2.5;g.stroke();
      for(const x of xs)if(x!==u)dot(x,height(fn(x)),color,small?4:3);
    }
    const b=glow(u);
    // Put the labels on opposite sides of the guide. At full light
    // the two points coincide, so a gold ring surrounds the red dot.
    function reading(output,value,y,color,side){
      const delta=side*(small?44:28);
      line(u,y,u+delta,y+delta,color,[],small?2.5:1.5);
      const r=(side<0?9:6)*(small?1.5:1);
      dot(u,y,ground,r+2);dot(u,y,color,r);
      output.value=value;
      const label=output.parentElement;
      label.style.left=(u+delta*1.25)/10+'%';
      label.style.top=(y+delta)/H*100+'%';
    }
    reading(probeLight,b.toFixed(2),height(b),gold,-1);
    reading(probeHeat,(100*heat(b)).toFixed(2)+'%',height(heat(b)),red,1);
    for(const button of presets)button.setAttribute('aria-pressed',Math.abs(b-Number(button.dataset.brightness))<1e-8);
    return round(Math.abs(cursor-u))+' px from u';
  }
  const control=timeline(fig,players,150,render);
  const resize=new ResizeObserver(control.draw);
  resize.observe(canvas);
  players.signal.addEventListener('abort',()=>resize.disconnect());
  pointOn(canvas,x=>control.seek(x*1000));
  const setBrightness=b=>control.seek(u+radius*Math.sqrt(-Math.log(b)/2.5));
  for(const button of presets)button.onclick=()=>setBrightness(+button.dataset.brightness);
  setBrightness(.55);
}

// Enlarge one patch of the upright roll. The letter's advance and line
// height go through the same inset and sample spacing as the live type.
function glyphStudy(fig,players){
  const [type,map]=Array.from(fig.querySelectorAll('canvas'),c=>c.getContext('2d'));
  const count=fig.querySelector('.study-tail');
  const field=createHeatField(()=>.5);
  const {width,height,heat,stepHeat}=field;
  const scale=5,margin=320;
  const light=document.createElement('canvas');
  light.width=light.height=20;
  const raster=light.getContext('2d'),image=raster.createImageData(20,20);
  const xAt=v=>margin+(v-.5)*437*scale;
  const yAt=u=>margin+(.5-u)*700*scale;
  function render(n,letter){
    const size=round(n);
    type.font='400 '+(size*scale)+'px Newsreader, Georgia';
    type.textAlign='center';type.textBaseline='middle';
    const dx=type.measureText(letter).width*.35/scale/437;
    const dy=size*1.06/700;
    const left=.5-dx,right=.5+dx,top=.5+dy*.2,bottom=.5-dy*.28;
    const points=boxSamples(bottom,top,left,right).map(([u,v])=>({u,v,w:1}));
    count.value=points.length+(points.length===1?' point':' points');
    type.fillStyle='#e9e3d6';type.fillRect(0,0,640,640);
    type.fillStyle=ink;type.fillText(letter,320,320);
    type.strokeStyle='#9b3628';type.lineWidth=2;
    type.setLineDash([7,6]);
    type.strokeRect(xAt(left),yAt(top),xAt(right)-xAt(left),yAt(bottom)-yAt(top));
    type.setLineDash([]);
    for(const {u,v} of points){
      type.beginPath();type.arc(xAt(v),yAt(u),9,0,PI*2);
      type.fillStyle='#c9391e';type.fill();type.strokeStyle=paper;type.lineWidth=3;type.stroke();
    }
    // A single step from cold. No square can reach ignition in one step.
    heat.fill(0);stepHeat(1/60,points,1/60);
    const pitchX=437*scale/height,pitchY=700*scale/width;
    for(let y=0;y<20;y++)for(let x=0;x<20;x++){
      const i=(height/2+9-x)*width+width/2+9-y;
      const amount=heat[i]/.0224,k=(20*y+x)*4;
      image.data[k]=34+220*Math.sqrt(amount);
      image.data[k+1]=33+169*amount;
      image.data[k+2]=30+70*amount**2;
      image.data[k+3]=255;
    }
    raster.putImageData(image,0,0);
    map.drawImage(light,320-10*pitchX,320-10*pitchY,20*pitchX,20*pitchY);
    map.fillStyle='#fef7de79';
    for(let x=-10;x<10;x++)for(let y=-10;y<10;y++)
      map.fillRect(318+(x+.5)*pitchX,318+(y+.5)*pitchY,4,4);
    return size+' px';
  }
  fig.querySelector('input').min=15;
  timeline(fig,players,16,render);
}

// The 2026-09-06 rule multiplied all weights by sqrt(24 / n).
// Its hottest raw deposit here is below the modern cap, so the same
// solver can compare the two rules without a second propagation model.
export function matchRun(spacing,old){
  const field=createHeatField(()=>.5);
  const {width,height,heat,stepHeat,ignite}=field;
  const weight=glowWeight(.775)*(old?Math.sqrt(24/100):1);
  const spots=Array.from({length:100},(_,i)=>({
    u:.5+(i%10-4.5)*spacing/width,
    v:.5+(floor(i/10)-4.5)*spacing/height,w:weight
  }));
  const frames=[],size=34;
  for(let t=0;t<=90;t++){
    if(t)stepHeat(1/60,t<=30?spots:[],t/60);
    const cells=new Float32Array(size*size);
    for(let y=0;y<size;y++){
      const start=(height/2-size/2+y)*width+width/2-size/2;
      cells.set(heat.subarray(start,start+size),y*size);
    }
    frames.push({cells,peak:Math.max(...cells)});
  }
  return {frames,ignite,size};
}

function matches(fig,players){
  const charts=[...fig.querySelectorAll('canvas')].map(canvas=>({
    g:canvas.getContext('2d'),label:canvas.nextElementSibling
  }));
  const runs=new Map();
  let points=true;
  function paint(t,mode){
    t=round(t);
    const spacing=+mode;
    if(!runs.has(mode))runs.set(mode,[matchRun(spacing,true),matchRun(spacing,false)]);
    charts.forEach(({g,label},k)=>{
      const {frames,size,ignite}=runs.get(mode)[k],{cells,peak}=frames[t];
      const step=g.canvas.width/size;
      g.fillStyle=ink;g.fillRect(0,0,g.canvas.width,g.canvas.height);
      cells.forEach((v,i)=>{
        const x=(i%size+.5)*step,y=(floor(i/size)+.5)*step;
        if(v>0){
          const b=Math.min(1,Math.sqrt(v/ignite));
          g.fillStyle=v===1?'#f2e8cc':v>=ignite?'rgb(220,'+(66+v*99)+',40)':'rgba(216,152,51,'+.86*b+')';
          g.fillRect(x-step/2,y-step/2,step,step);
        }else{
          g.fillStyle='#46453f';g.fillRect(x-1,y-1,2,2);
        }
      });
      if(points)for(let i=0;i<100;i++){
        const x=340+(i%10-4.5)*spacing*step,y=340+(floor(i/10)-4.5)*spacing*step;
        g.beginPath();g.arc(x,y,5,0,2*PI);
        g.fillStyle=t>0&&t<=30?'#fff8dd':ink;g.fill();
        g.lineWidth=1.7;g.strokeStyle=t>0&&t<=30?ink:'#fff8dd';g.stroke();
      }
      label.value='Peak '+peak.toFixed(3);
    });
    return (t/60).toFixed(2)+' s';
  }
  const panel=timeline(fig,players,15,paint);
  toggle(fig.querySelector('[data-points]'),'points',on=>{points=on;panel.draw()});
}

// Both plates use the roll's own shader. For the section, read one
// row of heights from the GPU so the plotted crossings and the map
// agree even on devices with different floating point precision.
function paperStudio(){
  const renderer=new THREE.WebGLRenderer({alpha:false,antialias:false,powerPreference:'low-power'});
  const scene=new THREE.Scene(),camera=new THREE.Camera();
  const uniforms={
    uSize:{value:new THREE.Vector2(SHEET_W,SHEET_H)},
    uT:{value:0},uDepth:{value:0},uReference:{value:0},uMode:{value:0},uRelief:{value:true},
    uGrid:{value:new THREE.Vector2()},uHeat:{value:null},uTrace:{value:false},
    uGold:{value:new THREE.Color(.48,.29,.12)}
  };
  const material=new THREE.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:parchmentShader+`
      varying vec2 coord;
      uniform float uDepth,uReference;
      uniform int uMode;
      uniform bool uRelief,uTrace;
      const float levels=${CONT_LEVELS.toFixed(1)};
      float isoline(float v,float halfWidth){
        float d=abs(fract(v+.5)-.5)/max(fwidth(v),.00001);
        return 1.-smoothstep(halfWidth-.5,halfWidth+.5,d);
      }
      void main(){
        float h=paperHeight(coord,uT,uDepth);
        if(uMode==0){
          vec3 land=vec3(.94,.91,.82);
          if(uRelief){
            vec3 water=mix(vec3(.095,.245,.255),vec3(.66,.78,.73),smoothstep(.12,.5,h));
            vec3 earth=mix(vec3(1.,.95,.83),vec3(.65,.48,.29),smoothstep(.5,.92,h));
            land=mix(water,earth,smoothstep(.498,.502,h));
          }
          float hair=isoline(h*levels,.95);
          float shore=1.-smoothstep(2.,3.,abs(h-.5)/max(fwidth(h),.00001));
          vec3 col=mix(land,vec3(.13,.15,.13),.78*hair);
          col=mix(col,vec3(.78,.21,.11),shore);
          // The map is opaque on screen. The spare channel in the render
          // target holds the height used by the cutting plane.
          gl_FragColor=vec4(col,h);
        }else{
          vec4 printed=shade(coord,.105+.56*isoline(h*levels,1.15));
          vec3 col=mix(vec3(.971,.961,.93),printed.rgb,printed.a);
          if(uTrace){
            // Keep both samples on the same GPU arithmetic path. Folding
            // sin() at compile time changes the noise hash on some drivers.
            float first=paperHeight(coord,uReference,uReference);
            float trace=isoline(first*levels,1.25);
            col=mix(col,vec3(.77,.17,.08),.9*trace);
          }
          gl_FragColor=vec4(col,1.);
        }
      }`
  });
  const plane=new THREE.PlaneGeometry(2,2);
  scene.add(new THREE.Mesh(plane,material));
  const target=new THREE.WebGLRenderTarget(1200,600,{depthBuffer:false});
  const samples=new Uint8Array(target.width*4);
  const texture=new THREE.DataTexture();
  texture.magFilter=texture.minFilter=THREE.NearestFilter;
  const copy=new THREE.ShaderMaterial({
    uniforms:{picture:{value:target.texture}},vertexShader:material.vertexShader,
    fragmentShader:'uniform sampler2D picture; varying vec2 coord; void main(){gl_FragColor=vec4(texture2D(picture,coord).rgb,1.);}'
  });
  function size(width,height){
    if(renderer.domElement.width!==width||renderer.domElement.height!==height)renderer.setSize(width,height,false);
  }
  function drawMap(g,t,flow,cut,relief){
    uniforms.uMode.value=0;
    uniforms.uT.value=t;
    uniforms.uDepth.value=flow?t:0;
    uniforms.uRelief.value=relief;
    size(target.width,target.height);
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.readRenderTargetPixels(target,0,round((1-cut)*(target.height-1)),target.width,1,samples);
    renderer.setRenderTarget(null);
    // Draw an opaque copy without color conversion.
    scene.overrideMaterial=copy;
    renderer.render(scene,camera);
    scene.overrideMaterial=null;
    g.drawImage(renderer.domElement,120,0,1200,600);
    return samples;
  }
  function drawRoll(g,time,frame,trace){
    uniforms.uMode.value=1;
    uniforms.uT.value=uniforms.uDepth.value=time;
    uniforms.uTrace.value=trace;
    uniforms.uGrid.value.set(frame.width,frame.height);
    texture.image=frame;
    texture.needsUpdate=true;
    uniforms.uHeat.value=texture;
    size(g.canvas.width,g.canvas.height);
    renderer.render(scene,camera);
    g.drawImage(renderer.domElement,0,0);
  }
  function destroy(){
    plane.dispose();material.dispose();target.dispose();texture.dispose();copy.dispose();
    renderer.dispose();renderer.forceContextLoss();
  }
  return {drawMap,drawRoll,destroy};
}

function sectionStudy(fig,players,studio){
  const canvas=fig.querySelector('canvas'),g=canvas.getContext('2d');
  const cut=fig.querySelector('#burn-cut'),reading=cut.nextElementSibling;
  let relief=true;
  function path(x,y,x2,y2,color,width=1,dashed=false){
    g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dashed?[8,7]:[]);
    g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();
    g.setLineDash([]);
  }
  function paint(frame,mode){
    const t=frame/20,y=+cut.value*6;
    g.fillStyle='#f0ede3';g.fillRect(0,0,1440,940);
    const samples=studio.drawMap(g,t,mode==='flow',y/600,relief);
    g.font='italic 42px Newsreader, Georgia';g.fillStyle=ink;g.textAlign='center';
    for(const [x,label] of [[61,'A'],[1379,'A′']])g.fillText(label,x,y+11);
    path(93,y,1347,y,ink,2.6,true);
    const level=z=>910-z*280;
    const sea=level(.5);
    g.beginPath();g.moveTo(120,910);
    const marks=[];
    for(let x=0;x<1200;x++){
      const h=samples[4*x+3]/255;
      g.lineTo(x+120,level(h));
      if(x&&((samples[4*x-1]>=128)!==(h>=.5)))marks.push(x+120);
    }
    g.lineTo(1320,910);g.closePath();g.fillStyle='#d8c19a';g.fill();
    g.lineWidth=2.5;g.strokeStyle=ink;g.stroke();
    g.fillStyle='#7eaba955';g.fillRect(120,sea,1200,910-sea);
    for(let i=1;i<CONT_LEVELS;i++){
      const py=level(i/CONT_LEVELS);
      if(i===3)path(120,py,1320,py,'#b94229',2);
      else path(120,py,1320,py,'#30343255',1,true);
    }
    g.font='42px Newsreader, Georgia';g.fillStyle='#9e301a';
    g.fillText('½',61,sea+9);
    for(const x of marks){
      path(x,y,x,sea,'#972f1d',1.7,true);
      for(const py of [y,sea]){
        g.beginPath();g.arc(x,py,7.5,0,2*PI);g.fillStyle='#c33e20';g.fill();
        g.strokeStyle=paper;g.lineWidth=2.5;g.stroke();
      }
    }
    reading.value=marks.length+(marks.length===1?' crossing':' crossings');
    return t.toFixed(2)+' s';
  }
  const panel=timeline(fig,players,20,paint);
  cut.oninput=panel.draw;
  for(const b of fig.querySelectorAll('[data-section]'))b.onclick=()=>{
    cut.value=40;
    panel.seek(+b.dataset.section);
  };
  pointOn(canvas,(_,y)=>{cut.value=round(y*940/6);panel.draw()});
  toggle(fig.querySelector('[data-relief]'),'relief',on=>{relief=on;panel.draw()});
}

// Treat the word as one light. Once the center catches, the paper
// carries the fire outwards on its own.
export async function recordBurn(signal){
  let seed=29;
  const field=createHeatField(()=>{seed=seed*16807%2147483647;return seed/2147483647});
  const {width,height,heat,burnedAt,stepHeat}=field;
  // Ease the visible ink first. The renderer takes the square root
  // of brightness, so a linear heat ramp would flash at the dark end.
  const rise=2,fall=3;
  const light=progress=>{
    const u=clamp(progress);
    return (u*u*(3-2*u))**2;
  };
  const source=[{u:.5,v:.5,w:0}];
  const center=width*height/2+width/2;
  const rate=20,frames=[new Uint8Array(heat.length)];
  let n=0,start=performance.now(),ignition;
  do{
    n++;
    const t=n/rate;
    source[0].w=glowWeight(light(t/rise));
    const done=stepHeat(1/rate,ignition?[]:source,t);
    if(!ignition&&heat[center]>=field.ignite)ignition=t;
    const frame=new Uint8Array(heat.length);
    for(let i=0;i<heat.length;i++)frame[i]=255*heat[i];
    frames.push(frame);
    if(done)break;
    if(signal&&performance.now()-start>10){
      await new Promise(requestAnimationFrame);
      if(signal.aborted)return;
      start=performance.now();
    }
  }while(n<rate*60);
  const last=Math.max(...burnedAt);
  const turn=n/rate+burnTiming.idle;
  const end=turn+last/burnTiming.rewind+1/burnTiming.cooling;
  const data=new Uint8Array(heat.length*4);
  function sample(t){
    const returnTime=max(0,t-turn);
    const step=min(n,round(t*rate)),heat=frames[step];
    for(let i=0;i<heat.length;i++){
      const age=max(0,(step<n?step/rate:t)-burnedAt[i]);
      const restored=returnTime-(last-burnedAt[i])/burnTiming.rewind;
      const ember=max(0,1-age/burnTiming.ember);
      const k=i*4;
      data[k]=t>=turn&&restored>=0?max(0,.999-restored*burnTiming.cooling)*255:heat[i];
      data[k+1]=data[k]===255?255:0;
      data[k+2]=data[k+1]?ember*ember*255:0;
      data[k+3]=255;
    }
    // Finish fading halfway through the pause above the bare sheet.
    const glow=light(min(t/rise,(last+burnTiming.idle/2-t)/fall));
    return {width,height,data,glow};
  }
  return {sample,turn,end,last,ignition};
}

async function returnStudy(fig,players,studio){
  const g=fig.querySelector('canvas').getContext('2d');
  const font='400 300px Newsreader, Georgia';
  await document.fonts.load(font).catch(()=>{});
  if(players.signal.aborted)return;
  g.font=font;g.textAlign='center';g.textBaseline='middle';
  const drawType=glow=>{
    const mix=Math.sqrt(glow);
    g.save();
    g.fillStyle='rgb('+[39+136*mix,31+90*mix,27+21*mix].join(',')+')';
    g.shadowColor='rgba(182,130,53,'+.85*glow+')';
    g.shadowBlur=42*glow;
    g.fillText('ink',g.canvas.width/2,371);
    g.restore();
  };
  const {width,height}=createHeatField(()=>.5);
  studio.drawRoll(g,0,{width,height,data:new Uint8Array(width*height*4)},false);
  drawType(0);
  const run=await recordBurn(players.signal);
  if(players.signal.aborted)return;
  const paperTime=fig.querySelector('[data-sheet]'),mapTime=fig.querySelector('[data-time]');
  let trace=false;
  function paint(frame,mode){
    const t=frame/1000*run.end;
    const backwards=t>run.turn;
    const map=mode==='both'&&backwards?max(0,run.turn-(t-run.turn)*burnTiming.rewind):t;
    const texture=run.sample(t);
    studio.drawRoll(g,map,texture,trace);
    drawType(texture.glow);
    paperTime.value=t===0||frame===1000?'whole':backwards?'returning':t>=run.last?'gone':t<run.ignition?'warming':'burning';
    mapTime.value=map.toFixed(2)+' s';
    return t.toFixed(2)+' s';
  }
  const stages={first:0,hole:round(1000*run.last*.25/run.end),empty:round(1000*(run.turn-.6)/run.end),end:1000};
  const panel=timeline(fig,players,1000/run.end,paint);
  toggle(fig.querySelector('[data-trace]'),'trace',on=>{trace=on;panel.draw()});
  for(const b of fig.querySelectorAll('[data-stage]'))b.onclick=()=>panel.seek(stages[b.dataset.stage]);
}
