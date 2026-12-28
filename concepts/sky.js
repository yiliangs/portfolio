// A view up from the water.
function mountSky(leaf,arrow){
  leaf.insertAdjacentHTML('beforeend',`<section class="sky">
    <canvas class="clouds" aria-hidden="true"></canvas>
    <canvas class="wind" role="img" aria-label="A small flock dips in and out of several banks of mist and cloud."></canvas>
    <div class="sky-copy">
      <h2>I’m <em>Yiliang Shao.</em></h2>
      <p>I build software for architects at Skidmore, Owings &amp; Merrill in Chicago. I created <a href="#river/practice/natalie">Natalie</a>, the firm’s computational design platform, and lead its development.</p>
      <p>I’m interested in the decisions we make when we draw, and the ones our tools quietly make for us. I <a href="#river/research">study</a> some of them and <a href="#river/essays">write</a> about others.</p>
      <div class="about-contact"><a href="mailto:yiliangsh@gmail.com">yiliangsh@gmail.com ${arrow}</a><a href="https://github.com/yiliangs">GitHub ${arrow}</a>${publicSite?'<a href="./cv.html">CV '+arrow+'</a>':''}</div>
    </div>
    <button class="flow" type="button"></button>
  </section>`);
  return skyRenderer(leaf.querySelector('.sky'));
}

function skyRenderer(sky,study){
  const wind=sky.querySelector('.wind');
  const g=wind.getContext('2d');
  const {sin,cos,PI,floor,min,max,round}=Math;
  const clamp=x=>max(0,min(x,1));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const {hash}=skyNoise();
  const period=24;
  let pitch,cols,rows,stamp,back,density,texture,clear;

  const queue=[0,1.54,3.06,4.8,6.27,7.78,9.2];
  // Individual timing stays consistent when the essay replays a pass.
  const flock=queue.map((_,n)=>({
    reaction:.048+.16*(hash(22,n)+.5),
    recovery:.49+.49*(hash(n,71)+.5),
    clearance:.41+.18*(hash(n,13)+.5),
    burst:.76+1.44*(hash(n,36)+.5),
    bias:hash(90,n)
  }));
  let pointer=null,radius,copyRight,copyBottom;
  function point(e){
    if(!e.isPrimary||paused||document.hidden)return;
    const box=wind.getBoundingClientRect();
    if(!box.width||!box.height)return;
    pass({
      x:clamp((e.clientX-box.left)/box.width)*wind.width/pitch,
      y:clamp((e.clientY-box.top)/box.height)*wind.height/pitch,
      time:e.timeStamp
    });
  }
  function pass(next){
    const previous=pointer;
    pointer=next;
    if(!previous)return;
    const dx=next.x-previous.x,dy=next.y-previous.y;
    const length2=dx*dx+dy*dy;
    if(!length2)return;
    // Express speed in local avoidance radii per second. Filter small
    // hand movements without missing a whole crossing between frames.
    const elapsed=max(8,next.time-previous.time);
    const speed=Math.sqrt(length2)*1000/(elapsed*radius);
    const rush=smooth((speed-.45)/6);
    if(!rush)return;
    for(const bird of flock){
      if(bird.x==null||bird.x<0||bird.x>cols||bird.y<0||bird.y>rows)continue;
      const u=clamp(((bird.x-previous.x)*dx+(bird.y-previous.y)*dy)/length2);
      const x=bird.x-(previous.x+dx*u),y=bird.y-(previous.y+dy*u);
      const gap=Math.hypot(x,y)/radius;
      const closing=(x*dx+y*dy)/(Math.sqrt(length2)*radius);
      const strength=rush*(1-smooth(gap/(.78+.34*rush)))*clamp(1+closing);
      if(strength>(bird.pass?.strength??.025)){
        // Where will the sweep pass if it keeps coming? Start turning
        // before the cursor arrives rather than waiting to be touched.
        const lead=max(0,(x*dx+y*dy)/length2);
        bird.pass={x:x-dx*lead,y:y-dy*lead,strength};
      }
    }
  }
  function leave(){
    pointer=null;
  }
  function resetFlock(){
    leave();
    for(const bird of flock)resetBird(bird);
  }
  function resetBird(bird){
    Object.assign(bird,{x:null,y:null,side:0,vx:0,vy:0,pass:null,pending:null,
      alarm:0,escape:0,bank:0,beat:0,effort:0,signal:0});
  }
  function flightRadius(short,dpr){
    return max(45,min(135,short*.146))*dpr/pitch;
  }
  // The essay runs the same flight on clear paper, one step at a time.
  if(study){
    pitch=4;
    cols=wind.width/pitch;
    rows=wind.height/pitch;
    radius=flightRadius(min(wind.width,wind.height),1);
    clear=.836;
    copyRight=study.right/pitch+3;
    copyBottom=study.bottom/pitch+3;
    density=new Float32Array(cols*rows);
    texture=new Float32Array(cols*rows);
    return {
      reset:resetFlock,leave,flight,radius:radius*pitch,
      move(x,y,time){pass({x:x/pitch,y:y/pitch,time})}
    };
  }
  const cloud=sky.querySelector('.clouds'),bg=cloud.getContext('2d');
  const pause=sky.querySelector('.flow');
  const controller=new AbortController();
  const {signal}=controller;
  const paper=document.createElement('canvas');
  const ink=paper.getContext('2d');
  let last,raf,time=10.6,paused=reduced.matches;
  let worker,busy=false,ready=false,generation=0,lastSize;
  // Still plates and reduced motion need their complete first frame synchronously.
  if(!paused&&skySource&&typeof Worker!=='undefined'){
    try{
      worker=new Worker(skySource);
      worker.onmessage=({data})=>present(data);
      worker.onerror=()=>{
        worker.terminate();
        worker=null;
        busy=false;
        stamp=-1;
        if(back)atmosphere(time);
      };
    }catch{worker=null}
  }
  sky.addEventListener('pointerenter',point,{signal});
  sky.addEventListener('pointermove',point,{signal});
  sky.addEventListener('pointerdown',point,{signal});
  sky.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')leave()},{signal});
  sky.addEventListener('pointerleave',leave,{signal});
  sky.addEventListener('pointercancel',leave,{signal});
  window.addEventListener('blur',leave,{signal});

  // At 5:3 the drawing fills the viewport. Scale cloud detail uniformly
  // in both directions, then place the banks separately along the route.
  let sx,sy,layout;
  function resize(){
    const dpr=min(devicePixelRatio,2);
    const W=cloud.clientWidth,H=cloud.clientHeight;
    if(!W||!H)return;
    const copy=sky.querySelector('.sky-copy');
    // In landscape the biography sits entirely to the left of the flight.
    const right=copy.offsetLeft+copy.offsetWidth-cloud.offsetLeft;
    const copyEnd=right>0?copy.offsetTop+copy.offsetHeight-cloud.offsetTop:0;
    const size=[W,H,dpr,copyEnd,right].join('/');
    if(lastSize===size)return;
    lastSize=size;
    generation++;
    ready=false;
    clear=max(.836,copyEnd/H+.061);
    const ratio=(W/H)/(5/3);
    // Limit growth to keep open sky between the banks at either extreme.
    sx=max(.86,ratio*.79,1+.54*Math.log(ratio));
    sy=sx/ratio;
    const shift=clamp(-Math.log(ratio));
    layout=banks.map(([x,y,left,right,top,bottom,tilt,nudgeX,nudgeY],index)=>{
      const crestX=x+nudgeX*shift;
      const crestY=y+nudgeY*shift+(index===0?clear-.836:0);
      // Keep the first crossing broad enough for the whole queue.
      const scaleX=index===0?max(1,sx*.97):1;
      const rise=index===0?Math.sqrt(max(1,sy)):1;
      return [.6+(crestX-.6)*sx,.56+(crestY-.56)*sy,
        left*scaleX*(1-.09*shift),right*scaleX*(1+.07*shift),
        top*rise,bottom*rise,tilt*(1+.25*shift)];
    });
    wind.width=cloud.width=round(W*dpr);
    wind.height=cloud.height=round(H*dpr);
    bg.imageSmoothingEnabled=false;
    pitch=2*max(1,round(max(1,min(W/510,H/285))*dpr));
    cols=paper.width=Math.ceil(cloud.width/pitch);
    rows=paper.height=Math.ceil(cloud.height/pitch);
    back=ink.createImageData(cols,rows);
    density=new Float32Array(cols*rows);
    texture=new Float32Array(cols*rows);
    const short=min(W,H);
    radius=flightRadius(short,dpr);
    copyRight=right*dpr/pitch+3;
    copyBottom=copyEnd*dpr/pitch+3;
    resetFlock();
    stamp=-1;
    paint();
  }

  // Each cloud follows a sloping line. Its two ends taper independently.
  // Crest x/y, left/right extent, height above/below, slope, and
  // the shift of the crest on tall windows.
  const banks=[
    [.205,.84,.207,.17,.104,.09,-.026,0,0],
    [.599,.566,.187,.261,.174,.139,-.32,.017,.024],
    [.893,.255,.209,.221,.112,.091,.198,-.012,.006],
    [.83,.867,.357,.331,.131,.097,-.095,-.09,-.032]
  ];
  // Keep just one cloud calculation in flight. Slow devices can skip
  // cloud ticks without holding back pointer input or the flight clock.
  function atmosphere(t){
    const tick=floor(t*8);
    if(tick===stamp||busy)return;
    stamp=tick;
    const job={tick,period,cols,rows,layout,sx,sy,generation};
    if(worker){
      busy=true;
      worker.postMessage(job);
    }else present(drawClouds(job));
  }
  function present(result){
    busy=false;
    if(result.generation!==generation){
      atmosphere(time);
      return;
    }
    density=result.density;
    texture=result.texture;
    back.data.set(result.bits);
    ready=true;
    ink.putImageData(back,0,0);
    bg.drawImage(paper,0,0,cols*pitch,rows*pitch);
  }

  // The flight passes behind the first bank, through the middle of
  // the second, then back into deeper mist. Depth increases away from us.
  function birdDepth(x,n,t){
    const path=1.34-.76*smooth((x-.31)/.215)+.21*smooth((x-.69)/.24);
    return path+.19*sin(n*2.31+t*.53)+.062*sin(17*x+t*.38);
  }
  function route(t,n){
    const x=t/period*1.29-.035-queue[n]*.0185+.002*cos(t*1.3+n);
    const y=mix(clear,.208,smooth((x-.32)/.682))
      +.022*sin(17*x-t*.78)+.014*cos(t*.82-n*.58)+.012*sin(n*17);
    return {x:x*cols,y:y*rows};
  }

  // All seven birds see the same instant. A turn can reach a companion on
  // the next step, never run through the flock in array order.
  function advanceFlock(t,dt){
    const count=max(1,Math.ceil(dt*60));
    const step=dt/count;
    for(let s=1;s<=count;s++){
      const at=t-(count-s)*step;
      const next=flock.map((bird,n)=>{
        const ref=route(at,n);
        if(!step||bird.x==null||bird.rx-ref.x>cols*.7){
          resetBird(bird);
          return {...ref,rx:ref.x,ry:ref.y};
        }
        return steer(bird,ref,step,wingPhase(at,n));
      });
      for(let n=0;n<flock.length;n++)Object.assign(flock[n],next[n]);
    }
  }

  function neighbours(bird,tx,ty){
    let lead=0,diverge=0,turn=0,pace=0,weight=0,warning=0;
    for(const other of flock){
      if(other===bird)continue;
      const dx=(other.x-bird.x)/radius,dy=(other.y-bird.y)/radius;
      const gap=Math.hypot(dx,dy);
      if(gap>=.94||gap===0)continue;
      const ahead=(dx*tx+dy*ty)/gap;
      const w=(1-smooth(gap/.94))*(.63+.37*ahead);
      // Pick up a neighbour's change of course, particularly one in front.
      turn+=w*(other.vy*tx-other.vx*ty);
      pace+=w*(other.vx*tx+other.vy*ty);
      weight+=w;
      warning=max(warning,other.alarm*w);
      const close=1-smooth((gap-.11)/.21);
      lead-=close*ahead;
      diverge-=close*(dy*tx-dx*ty)/gap;
    }
    return {turn:turn/max(1,weight),pace:pace/max(1,weight),lead,diverge,warning};
  }

  function wingPhase(t,n){
    return t*(4.8+.45*sin(n))+n*2.3+2*PI+flock[n].beat;
  }

  function steer(bird,ref,dt,phase){
    const dx=(ref.x-bird.rx)/dt,dy=(ref.y-bird.ry)/dt;
    const cruise=Math.hypot(dx,dy);
    const tx=dx/cruise,ty=dy/cruise;
    const near=neighbours(bird,tx,ty);
    const ox=bird.rx-bird.x,oy=bird.ry-bird.y;
    if(!bird.pass&&!bird.pending&&!bird.alarm&&!near.warning&&
       (!pointer||Math.hypot(bird.x-pointer.x,bird.y-pointer.y)>2*radius)&&
       Math.hypot(ox,oy,bird.vx,bird.vy,near.turn,near.pace,bird.effort,bird.signal)<.005){
      return {...ref,rx:ref.x,ry:ref.y,vx:0,vy:0,bank:0,effort:0,signal:0,side:0};
    }
    const signal=bird.signal+(near.warning-bird.signal)*(1-Math.exp(-dt/.14));
    let alarm=bird.alarm*Math.exp(-dt/bird.recovery);
    let escape=bird.escape;
    // A bird has time to see a pass before banking. Keep the closest
    // approach during that interval. A fresh dive can provoke another turn.
    if(bird.pass){
      const wait=bird.pending?.wait??bird.reaction;
      if(bird.pass.strength>(bird.pending?.strength??0))bird.pending={...bird.pass,wait};
      bird.pass=null;
    }
    if(bird.pending&&(bird.pending.wait-=dt)<=0){
      const hit=bird.pending;
      bird.pending=null;
      if(hit.strength>alarm*.78){
        const across=(hit.y*tx-hit.x*ty)/radius;
        const cue=across+.13*bird.bias+.12*near.turn/cruise;
        escape=(Math.sign(cue)||1)*(.94+.32*sin(phase));
        alarm=max(hit.strength,alarm);
      }
    }
    if(alarm<.012)alarm=0;

    // Look down the line of flight. Start a shallow turn early enough to
    // clear a resting cursor, keeping the chosen side through the pass.
    let bend=0,side=bird.side;
    if(pointer){
      const px=(bird.x-pointer.x)/radius,py=(bird.y-pointer.y)/radius;
      const ahead=-(px*tx+py*ty),across=py*tx-px*ty;
      if(ahead>1.65||ahead<-.38||Math.abs(across)>1.05)side=0;
      else{
        if(!side||side*across<-.42){
          side=Math.sign(across+.12*bird.bias+.12*near.turn/cruise)||1;
          if(pointer.x<copyRight&&pointer.y>copyBottom&&
              pointer.y-copyBottom<radius*bird.clearance)side=1;
        }
        const approach=smooth((1.65-ahead)/1.25)*smooth((ahead+.38)/.52);
        bend=side*approach*max(0,bird.clearance-side*across);
      }
    }else side=0;

    // Aim ahead along the route. The more urgent the turn, the less
    // important it is to catch up with the undisturbed flight.
    const back=ox*tx+oy*ty,across=oy*tx-ox*ty;
    const engaged=clamp(alarm+signal+Math.hypot(ox,oy)/(.32*radius)+Math.abs(bend)*3);
    const gather=(1-alarm)**2;
    const urge=escape*alarm*(1.15+.58*bird.burst);
    const social=near.turn*.62+near.diverge*cruise*engaged;
    let lateral=across*1.55*gather+social+cruise*urge;
    if(bend)lateral=mix(lateral,cruise*bend*3.1+social+cruise*urge,clamp(Math.abs(bend)*5));
    const forward=cruise+back*1.25*gather+near.pace*.38+near.lead*cruise*engaged;
    let ax=tx*forward-ty*lateral,ay=ty*forward+tx*lateral;
    // Anticipate the text corner and the bottom of the canvas.
    if(engaged){
      if(bird.x<copyRight&&ay<0)ay*=smooth((bird.y-copyBottom)/(.55*radius));
      if(bird.y<copyBottom&&ax<0)ax*=smooth((bird.x-copyRight)/(.55*radius));
      if(ay>0)ay*=smooth((rows-bird.y)/(.45*radius));
    }

    const oldX=dx+bird.vx,oldY=dy+bird.vy;
    const speed=Math.hypot(oldX,oldY);
    const desired=max(.6*cruise,min(cruise*(1.55+alarm*bird.burst),
      Math.hypot(ax,ay)+cruise*(.32*signal+.5*alarm*bird.burst)));
    // The downstroke drives the burst. Keep coasting through the upstroke.
    const drive=desired>speed ? 1+.62*alarm*sin(phase) : 1;
    const pace=mix(speed,desired,1-Math.exp(-dt*drive/(.28-.15*alarm)));
    const angle=Math.atan2(oldX*ay-oldY*ax,oldX*ax+oldY*ay);
    const limit=dt*(2.5+alarm*(2+bird.burst));
    const yaw=max(-limit,min(limit,angle*(1-Math.exp(-dt/(.16-.08*alarm)))));
    const heading=Math.atan2(oldY,oldX)+yaw;
    let vx=pace*cos(heading)-dx,vy=pace*sin(heading)-dy;
    let x=ref.x-ox+vx*dt,y=ref.y-oy+vy*dt;
    if(!engaged&&Math.hypot(vx,vy)<.005){x=ref.x;y=ref.y;vx=vy=0}
    const clearance=max(0,min(copyRight-x,copyBottom-y));
    x+=clearance;
    y+=clearance;
    const bank=mix(bird.bank,Math.tanh(yaw/(dt*2.1)),1-Math.exp(-dt/.085));
    const effort=mix(bird.effort,clamp(alarm+signal*.48+max(0,pace/cruise-1)*.25),1-Math.exp(-dt/.1));
    return {x,y,rx:ref.x,ry:ref.y,vx,vy,side,bank,alarm,signal,escape,effort,
      beat:bird.beat+dt*effort*7};
  }
  function flight(t,dt){
    g.clearRect(0,0,wind.width,wind.height);
    function mark(i,j,tone,distance){
      const x=floor(i/2),y=floor(j/2);
      if(x<0||y<0||x>=cols||y>=rows)return;
      // A cloud occupies a finite interval along the line of sight.
      // Clip the interval at the bird, so only the part in front hides it.
      const k=y*cols+x,cloud=density[k];
      const span=Math.sqrt(cloud);
      const through=span?clamp(.5+(distance-.5)/span):0;
      const cover=cloud*clamp(through+4*through*(1-through)*texture[k]);
      if(cover>.97)return;
      const left=round(i*pitch/2),top=round(j*pitch/2);
      g.fillStyle=tone;
      g.globalAlpha=1-cover;
      g.fillRect(left,top,round((i+1)*pitch/2)-left,round((j+1)*pitch/2)-top);
    }
    advanceFlock(t,dt);
    for(let n=0;n<queue.length;n++){
      const {x:bx,y:by,bank,alarm,rx,ry}=flock[n];
      const x=rx/cols,y=ry/rows;
      const distance=birdDepth(x,n,t);
      if(study)study.track(n,x*cols*pitch,y*rows*pitch,bx*pitch,by*pitch,alarm);
      const i=round(bx*2),j=round(by*2);
      const phase=wingPhase(t,n);
      const effort=max(flock[n].effort,smooth(.5+.74*sin(t*1.61+n)));
      const tilt=.84*sin(7*x+t+n*.72)-2.2*bank;
      mark(i,j,'#242421',distance);
      mark(i,j+1,'#5d5d55',distance);
      // Fold the wing tip a little later than the wrist.
      for(const side of [-1,1]){
        let prev=0;
        for(let d=1;d<=4;d++){
          const beat=mix(.43,cos(phase-d*.28),effort);
          const rise=round(beat*d*.68+sin(d*.79)*1.26+side*tilt*d/4);
          // The inside wing foreshortens in a steep bank.
          const col=i+side*round(d*(1-.33*max(0,side*bank)));
          mark(col,j-rise,d===4?'#62625b':'#32322f',distance);
          for(let row=prev;row!==rise;row+=Math.sign(rise-prev)){
            mark(col,j-row,d===4?'#797972':'#50504a',distance);
          }
          prev=rise;
        }
      }
    }
    g.globalAlpha=1;
  }
  function paint(dt=0){
    if(!back)return;
    atmosphere(time);
    flight(time,dt);
  }
  const touch=matchMedia('(pointer:coarse)');
  function tick(now){
    if(last===undefined||now-last>=15){
      const pace=touch.matches?1.25:1;
      const dt=last===undefined?0:min(.12,pace*(now-last)/1000);
      time=(time+dt)%period;
      last=now;
      paint(dt);
    }
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);
    last=undefined;
    leave();
    pause.setAttribute('aria-label',paused?'Play sky':'Pause sky');
    pause.innerHTML=`<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="${paused?'M3 1v14l11-7z':'M3 2h3v12H3zm7 0h3v12h-3z'}"/></svg>`;
    if(!paused&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  pause.onclick=()=>{paused=!paused;sync()};
  const observer=new ResizeObserver(resize);
  observer.observe(cloud);
  observer.observe(sky.querySelector('.sky-copy'));
  document.addEventListener('visibilitychange',sync,{signal});
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync()},{signal});
  sync();
  function cloudMap(){
    // A navigation click can precede the first ResizeObserver callback.
    resize();
    const rect=cloud.getBoundingClientRect();
    return {left:rect.left,top:rect.top,pitch,cols,rows,get bits(){return ready?back.data:null}};
  }
  return {cloudMap,stop(){
    controller.abort();
    observer.disconnect();
    worker?.terminate();
    cancelAnimationFrame(raf);
  }};
}

// The shore distances and the sky's actual ink values share a temporary
// grid. A single playhead can reverse while either bank is moving.
function riverToSky(main,home,sky,up,done){
  const {canvas,cols,step,upperBank,lowerBank}=home;
  const {min,max,floor,sin}=Math;
  const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
  const overlay=document.createElement('canvas');
  overlay.className='river-mist';
  overlay.setAttribute('aria-hidden','true');
  const ctx=overlay.getContext('2d');
  const w=canvas.width,h=canvas.height;
  const scale=w/canvas.clientWidth;
  const unit=step/2;
  const width=overlay.width=Math.ceil(w/unit),height=overlay.height=Math.ceil(h/unit);
  overlay.style.width=width*unit/scale+'px';
  overlay.style.height=height*unit/scale+'px';
  const bitmap=ctx.createImageData(width,height);
  const pixels=bitmap.data;
  const depth=new Float32Array(width*height);
  const target=new Float32Array(width*height);
  const scatter=new Float32Array(width*height);
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const k=j*width+i,x=(i+.5)*unit,y=(j+.5)*unit;
    const index=min(home.rows-1,floor(y/step))*cols+min(cols-1,floor(x/step));
    const shore=min(upperBank[index],lowerBank[index])/home.rows;
    depth[k]=1.55*shore/(.14+Math.abs(shore));
    target[k]=-1;
    const seed=sin(i*121.13+j*47.83)*12345.67;
    // Keep neighboring squares together along the current. The short
    // horizontal streaks thin out before the darkest cloud cores.
    const flow=sin(12*x/w+27*y/h)+.5*sin(21*x/w+71*y/h);
    scatter[k]=.32*(seed-floor(seed)-.5)+.135*flow;
    pixels[4*k]=pixels[4*k+1]=33;
    pixels[4*k+2]=30;
  }
  // The initial river silhouette needs no cloud samples. Start it now
  // and take one reading as soon as the first sky bitmap arrives.
  let sampled=false;
  function sampleSky(bits){
    sampled=true;
    for(let j=0;j<height;j++){
      const row=floor(((j+.5)*unit-sky.top*scale)/sky.pitch);
      if(row<0||row>=sky.rows)continue;
      for(let i=0;i<width;i++){
        const col=floor(((i+.5)*unit-sky.left*scale)/sky.pitch);
        if(col<0||col>=sky.cols)continue;
        const ink=245-bits[4*(row*sky.cols+col)];
        target[j*width+i]=max(-1,min(1,(ink-34)/34));
      }
    }
  }
  const duration=matchMedia('(pointer:coarse)').matches?480:bankDuration*1.16;
  canvas.after(overlay);
  main.classList.add('sky-travel');
  main.querySelector('.sky').classList.add('arrived');
  let frame,last,t=up?0:1,direction;
  function play(toSky){
    direction=toSky?1:-1;
    cancelAnimationFrame(frame);
    last=performance.now();
    draw();
    frame=requestAnimationFrame(tick);
  }
  function tick(now){
    t+=direction*max(0,now-last)/duration;
    last=now;
    if(t<=0&&direction<0||t>=1&&direction>0||reduced.matches||
      canvas.width!==w||canvas.height!==h||document.hidden){
      remove();
      done();
      return;
    }
    draw();
    frame=requestAnimationFrame(tick);
  }
  function draw(){
    if(!sampled&&sky.bits)sampleSky(sky.bits);
    const travel=ease((t-.05)/.78);
    const spread=travel*(1-travel)*4;
    const solid=ease(t/.14);
    for(let k=0;k<depth.length;k++){
      const ink=target[k];
      const distance=depth[k]*(1-travel)+ink*travel+spread*scatter[k];
      const thin=ease((t-.13-.1*ink-.24*scatter[k])/.68);
      const edge=ease(.5+distance/.13);
      pixels[k*4+3]=255*solid*(1-thin)*edge;
    }
    ctx.putImageData(bitmap,0,0);
    main.style.setProperty('--river-image',1-ease((t-.065)/.15));
    main.style.setProperty('--river-type',1-ease(t/.26));
    main.style.setProperty('--sky-type',ease((t-.48)/.42));
    main.classList.toggle('sky-unreadable',t<.48);
  }
  function remove(){
    cancelAnimationFrame(frame);
    overlay.remove();
    main.classList.remove('sky-travel','sky-unreadable');
    for(const key of ['--river-image','--river-type','--sky-type'])main.style.removeProperty(key);
  }
  return {play,remove};
}

// The worker and the synchronous fallback use the same seeded field.
let skyField;
function skyNoise(){
  if(skyField)return skyField;
  const floor=Math.floor;
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>x*x*(3-2*x);
  let seed=481;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const noise=new Float64Array(65536);
  for(let k=0;k<noise.length;k++)noise[k]=rand()-.5;
  const hash=(x,y)=>noise[(x&255)+((y&255)<<8)];
  function field(x,y){
    const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j);
    return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v);
  }
  return skyField={hash,field};
}

function drawClouds({tick,period,cols,rows,layout,sx,sy,generation}){
  const {sin,cos,PI,min,max,floor}=Math;
  const {hash,field}=skyNoise();
  const clamp=x=>max(0,min(x,1));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const phi=tick*2*PI/(period*8);
  const dx=.018*sin(phi),dy=.006*cos(phi);
  const bits=new Uint8ClampedArray(cols*rows*4);
  const density=new Float32Array(cols*rows);
  const texture=new Float32Array(cols*rows);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const k=j*cols+i,x=i/cols,y=j/rows;
    const ax=.6+(x-.6)*sx+dx,by=.56+(y-.56)*sy+dy;
    // Shear the small eddies with height. Broad lifting currents bend
    // the wisps first so the fine detail follows the larger forms.
    const lift=field(ax*6,by*9);
    const v=by+.039*lift+.009*field(ax*15,by*14);
    const u=ax+.092*field(ax*4,v*12)+.038*field(ax*11,v*25);
    const swell=field(u*12,v*15)+.57*field(u*24,v*33)+.27*field(u*47,v*62);
    const streak=field(ax*6+dx,v*47)+.52*field(ax*12,v*99)+.26*field(ax*28,v*164);
    const speck=hash(i,j);
    let depth=-2,level=0,runOut=0;
    for(const bank of layout){
      const d=u-bank[0];
      const run=d/(d<0?bank[2]:bank[3]);
      if(Math.abs(run)>1.42)continue;
      const h=v-bank[1]-bank[6]*d;
      const z=h/(h<0?bank[4]:bank[5]);
      const width=1-Math.abs(run);
      const plume=1-Math.abs(z)+.47*swell+.19*lift;
      const value=min(width*1.35,plume)-.35*Math.abs(run*z)
        +(.29+.46*Math.abs(run))*streak+.14*swell;
      if(value>depth){depth=value;level=z;runOut=run}
    }
    const far=field(ax*5-dx,19*by)+.5*field(10*ax,38*by+dy);
    const horizon=max(1-(1-y)*sy*6.7,1-y*sy*9.8,1-Math.abs(y-.31)*sy*14-Math.abs(x-.56)*sx*5.2);
    const distanceHaze=smooth((horizon+.68*far+.26*streak+.18)/1.44)*smooth((x-.29)/.39+y);
    const behind=26*distanceHaze;
    const thickness=1-.68*smooth((x+dx-.47)/.26)*smooth((y+dy-.695)/.115);
    const fringe=smooth((Math.abs(runOut)-.55)/.61);
    const haze=.52*smooth((depth+.38)/.67);
    const core=smooth((depth+.08)/.39);
    const mask=clamp(core+4*speck*core*(1-core))*(1-.72*fringe);
    const edge=smooth((x-.02)/.083)*smooth((1.01-x)/.084);
    const open=clamp(smooth((x-.39)/.136)+smooth((y-.715)/.097));
    const cover=open*thickness*edge*(1-(1-haze)*(1-mask));
    density[k]=smooth((cover-.045)/.81);
    const shadow=clamp(.34+.32*level+.39*depth+.34*swell+.12*streak);
    // More of the vapour is on the near side in the shaded folds.
    // Keep the little openings anchored to the cloud, not to each bird.
    texture[k]=.54*(shadow-.57)+.73*field(u*66,v*99)+.32*speck;
    const face=10+74*shadow;
    const body=mix(mix(behind,29,haze),face,mask);
    const tone=mix(behind,body,thickness*(.58+.42*edge))*open;
    const shade=11*floor(tone/11+.5+speck);
    const base=245+speck*2;
    bits[k*4]=base-shade*1.05;
    bits[k*4+1]=base-1-shade;
    bits[k*4+2]=base-6-shade*.91;
    bits[k*4+3]=255;
  }
  return {bits,density,texture,generation};
}

const skySource=typeof document!=='undefined'&&document.currentScript?.src;
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
  self.onmessage=({data})=>{
    const result=drawClouds(data);
    self.postMessage(result,[result.bits.buffer,result.density.buffer,result.texture.buffer]);
  };
}
