const motionStory={id:'motion-story',slug:'swimming',group:3,year:2026,image:'hero.png',
  name:'The koi that missed lunch',
  caption:'Two fish, one pellet, and the cost of facing the wrong way.'};

function mountMotionStory(article){
  const cap=(n,text)=>`<figcaption><i>Fig. ${n}</i><span>${text}</span></figcaption>`;
  // The pellet stays on the left in both views. Only the gold fish turns.
  const direction=`<svg viewBox="0 0 42 18" aria-hidden="true">
    <circle cx="4" cy="9" r="3" fill="var(--pellet)"/>
    <g fill="currentColor">
      <path d="M11 3l8 4c10-4 16-3 22 2-6 5-12 6-22 2l-8 4 3-6z"/>
      <path d="M29 6l-3-5 7 5v6l-7 5 3-5z"/>
      <path d="M20 8q7-3 12-1l-2 5q-5 0-10-2z" fill="#dfad5c"/>
    </g>
  </svg>`;
  const choice=(key,names,selected)=>names.map((label,i)=>
    `<button type="button" class="pond-choice" data-${key}="${i}" aria-pressed="${i===selected}">${key==='start'?direction:''}${label}</button>`
  ).join('');
  article.classList.add('pond-story', 'motion-story');
  article.insertAdjacentHTML('beforeend',`
    <p class="article-lead">I’d have put my money on the gold one. It’s nearly six pixels closer to lunch.</p>
    <figure class="motion-trial" data-interactive>
      <div class="pond-tools" role="group" aria-label="Gold koi’s starting direction">${choice('start',['Facing away','Facing the food'],0)}</div>
      <canvas width="1440" height="720" aria-label="A gold koi to the right and a plain fish at lower left approach the same pellet. Dotted lines trace their paths."></canvas>
      <div class="pond-controls"><button type="button"></button>
        <input type="range" min="0" max="48" value="0" aria-label="Time in the feeding trial"><output></output></div>
      <div class="motion-score">
        <span>Plain <b></b> px</span><span>Gold <b></b> px</span>
        <strong aria-live="polite"></strong>
      </div>
      ${cap(1,'Press Play, then turn the gold fish around and run it again. Both fish are 24 pixels long and start at 42 pixels a second. The replay runs at quarter speed.')}
    </figure>
    <p>On the old portfolio you could spend quite a while feeding the fish without ever finding out what I do for a living. I know because I did.</p>
    <p>With a whole school milling about, it was hard to see why a particular fish won. So here’s a small experiment with the original pond code. Clear out the rocks and lily pads, keep two fish and drop a single pellet between them. The gold one starts 56 pixels away. The other has 61.6 pixels to go.</p>
    <p>In the first run the plain fish gets there in 0.55 seconds. Watch the little hook in the gold fish’s trail. For the first few frames it’s actually getting <em>farther</em> from the food.</p>

    <h3>The price of a U-turn</h3>
    <p>Try drawing that turn with a paper cutout. Put a pin through its nose, then rotate the fish half a turn. The tail sweeps out a semicircle about 75 pixels long. It looks like a windshield wiper.</p>
    <figure class="motion-turn" data-interactive>
      <div class="pond-tools" role="group" aria-label="Body construction">${choice('shape',['Rigid','Trailing','Swimming'],2)}<button class="pond-toggle" data-spine aria-pressed="true">Spine</button></div>
      <div class="pond-poses">${Array.from({length:8},(_,i)=>`<div><canvas width="540" height="460" aria-label="Gold koi at ${(i*.05).toFixed(2)} seconds"></canvas><time>${(i*.05).toFixed(2)} s</time></div>`).join('')}</div>
      ${cap(2,'The first 350 milliseconds of the losing run, recentered on the body. Switch between the three drawings of each pose. The coral square marks the nose. Each dot is a joint.')}
    </figure>
    <p>Look at 0.10 seconds in <em>Rigid</em>. The tail points down. Switch to <em>Trailing</em> and it’s still off to the left. The nose has taken exactly the same trip. The next point gets a more modest assignment. Stay one link behind the nose, as close as possible to where you were a moment ago. Repeat that instruction all the way down the fish.</p>
    <p>There are eight points. Together they cover 78 percent of the fish’s length, leaving room for the fork of the tail. On this particular fish each of the seven links measures 24 × 0.78 / 7, or about 2.67 pixels.</p>
    <pre><code>// Walk from the head toward the tail.
const dx = joint.x - previous.x
const dy = joint.y - previous.y
const scale = linkLength / Math.hypot(dx, dy)
joint.x = previous.x + dx * scale
joint.y = previous.y + dy * scale</code></pre>
    <p>There’s one awkward case. If two points land on top of each other, the distance is zero. Before dividing, the pond checks for that and lays the link straight back along the fish’s heading.</p>
    <p>The order matters. By the time the loop gets to a joint, <code>previous</code> has already moved and <code>joint</code> hasn’t. That tiny bit of history is enough to leave the tail pointing back along the path the head took.</p>

    <h3>Swimming in a straight line</h3>
    <p>A chain of seven links does a lovely U-turn. Pull it straight for a few seconds and it does a very good impression of a stick.</p>
    <p>Switch to <em>Swimming</em> in Figure 2. Each point gets nudged sideways, perpendicular to the chain at that point. The nudge travels down the body. Its size depends on the strength of the beat <i>A</i> and how far through the beat the fish is, its phase <i>φ</i>. Let <i>s</i> run from zero at the nose to one at the base of the tail.</p>
    <div class="pond-math">y(s) = A (0.2 − 0.6s + 1.4s²) <wbr>sin(φ − 1.8πs)</div>
    <p>It’s tempting to start the wave at zero and let it grow steadily toward the tail. That pins the nose in place. Here the nose gets a fifth of the tail’s swing, and the quietest spot is a little way back, at <i>s</i> = 3/14. The head can wag slightly while the shoulders stay fairly steady.</p>
    <figure class="motion-wave">
      <canvas width="1440" height="690" aria-label="A straight fish with eight joints. Dashed guides show the limits of the sideways movement."></canvas>
      <div class="pond-controls"><button></button><input aria-label="Phase of the tail beat" type="range" min="0" max="360" value="65"><output></output></div>
      ${cap(3,'One beat, with the fish held in place. Slide through a full cycle and follow the last dot. The guides mark the widest swing on either side of the resting spine.')}
    </figure>
    <p>That sideways movement only happens when the fish is drawn. The next frame starts from the plain chain again. Otherwise yesterday’s wag would be part of today’s posture.</p>
    <p>The outline gets its own pass. Find the new sideways direction at each point on the bent spine and step out on both sides by half the local width. That gives the two flanks. The gold patches use the same moving frame of reference. A spot on a shoulder goes around the bend with the shoulder.</p>

    <h3>Coasting</h3>
    <p>One thing I like about the losing fish is what it does with the rest of the second. It carries on past the spot where lunch used to be, with remarkably little effort.</p>
    <figure class="motion-coast">
      <canvas width="1440" height="590" aria-label="The speed and tail beat amplitude of the gold koi over a one-second glide, each relative to its starting value."></canvas>
      <div class="pond-controls"><button></button><input aria-label="Glide time" type="range" min="30" max="90" value="60"><output></output></div>
      ${cap(4,'From 0.50 to 1.50 seconds in the first run. Both curves start at 100 percent. The inset follows the same fish, with its actual posture at the selected instant.')}
    </figure>
    <p>The fish swims in short bursts. A typical burst lasts one to three beats. A hard reversal can start with a single emphatic stroke, called a C-start in the code. For three tenths of a second the head is allowed to turn much faster than usual.</p>
    <p>Between bursts two clocks run down. For a glide lasting <i>t</i> seconds, the forward speed and the size of the sideways swing fall off like this.</p>
    <div class="pond-math">v(t) = v₀ e<sup>−t/1.4</sup> <span>A(t) = A₀ e<sup>−t/0.35</sup></span></div>
    <p>After one second the fish still has about half its speed and just six percent of its swing. The tail settles while the body slips ahead. The two little fins behind the head keep sculling, a bit wider as the fish slows down.</p>

    <h3>What counts as a bite?</h3>
    <p>In the first run, step from 0.53 to 0.55 seconds. The pellet disappears while there’s still a gap between it and the winner. The dashed circle gives away the trick.</p>
    <p>The pond measures from the head of the chain. A fish gets the food as soon as that point comes within 0.3 times its length plus four pixels. For these two fish that’s 11.2 pixels. The plain fish is 10.7 pixels away and the gold one is still 12.6 away. The pellet comes out of the list and a little ring goes out across the water.</p>
    <p>Turn the gold fish around at the start and it wins in half a second. Same drop, same two starting positions. I like that the answer to “which one’s closer?” depends on whether you’re asking with a ruler or a stopwatch.</p>

    <h3>An address worth remembering</h3>
    <p>Put the rest of the school back and something else becomes visible. Drag a short line of food across the pond. Then leave the mouse alone for a bit.</p>
    <figure class="motion-live" data-interactive id="pond">
      <canvas width="1000" height="540" aria-label="Original pond simulation. Click the water or drag to feed the school."></canvas>
      <div class="pond-tools"><button data-drop>Feed the koi</button><button class="pond-toggle" data-memory aria-pressed="false">Memory</button><button data-live></button></div>
      ${cap(5,'The original simulation in open water, with the navigation islands taken out. Turn on memory to see the places where the fish have eaten. Try feeding them twice in almost the same spot.')}
    </figure>
    <p>A fish can pick up the nearest pellet within 240 pixels, even behind its back. Its neighbors get less attention. There’s a 60-degree blind spot behind it, and it generally keeps tabs on just four nearby fish. It turns to swim alongside the close ones and tries to catch up with the more distant ones. At very close range, getting out of each other’s way takes priority.</p>
    <p>An uneaten pellet sinks after eight seconds. An eaten one leaves an address. The pond keeps four of these, shared by the whole school. A meal within 80 pixels of a remembered spot moves the marker there. A fifth distinct spot pushes the oldest one out.</p>
    <p>When a fish needs a new destination, there’s a 15 percent chance it’ll go somewhere near one of those addresses. A fish can spend the afternoon revisiting a good lunch spot where it has personally never eaten.</p>
    <figure class="pond-portal">
      <img loading="lazy" src="${asset(pondStory,'current-portal.png')}" width="1280" height="770" alt="The two islands labeled Research and Development in the original portfolio pond.">
      ${cap(6,'The original homepage. The gap between Research and Development was a particularly good place to drop food.')}
    </figure>
    <p>On the homepage, a 24-pixel fish is about as long as the word “the” in this sentence. When it came time to rebuild the site, I wanted to keep that little gesture. There was one complication. In the new river a fish might be only a handful of squares long.</p>
    <aside class="article-notes">
      <h4>Notes on the studies</h4>
      <p>Figures 1, 2 and 4 replay a controlled run of the <a href="../concepts/pond-archive.js">archived pond code</a> at 60 steps a second. The <a href="../concepts/koi-motion.js">experiment</a> uses seed 19 and turns off spontaneous stops and detours. The rigid and trailing views are redrawings of the same recorded poses. Figure 3 isolates the wave on a straight chain.</p>
    </aside>
    <p class="pond-next"><a href="#river/tangents/koi-pond">II · Growing a koi from a riverbank →</a></p>`);
  return motionFigures(article);
}

function motionFigures(article){
  const {player,stop,signal}=studyPlayers();
  const controls=article.querySelectorAll('.pond-controls button,[data-live]');
  for(const button of controls){
    setPlaybackAction(button,'Play');
    button.disabled=true;
  }
  import('./pond-archive.js').then(P=>{
    if(signal.aborted)return;
    const trials=[feedingTrial(P),feedingTrial(P,true)];
    const {frames,w}=trials[0], p=w.params;
    const ink='#21211f',paper='#f7f6ef',red='#ff735b',gold='#db9d37';
    const get=selector=>article.querySelector(selector);
    function panel(selector,label,rate,paint){
      const fig=get(selector),input=fig.querySelector('input'),output=fig.querySelector('output');
      const g=fig.querySelector('canvas').getContext('2d');
      let t=+input.value;
      function show(n){
        input.value=n;
        output.textContent=paint(g,n);
        input.setAttribute('aria-valuetext',output.textContent);
      }
      const play=player(fig,dt=>{
        if(t>=+input.max)t=+input.min;
        t=Math.min(+input.max,t+rate*dt);
        show(Math.floor(t));
        if(t===+input.max)play.run(false);
      },fig.querySelector('.pond-controls button'),label);
      function seek(n){play.run(false);t=n;show(n)}
      input.oninput=()=>seek(+input.value);
      show(t);
      return seek;
    }
    function choose(selector,change){
      const buttons=article.querySelectorAll(selector);
      buttons.forEach((button,i)=>button.onclick=()=>{
        buttons.forEach(other=>other.setAttribute('aria-pressed',String(button===other)));
        change(i);
      });
    }
    function toggle(selector,update){
      const button=get(selector);
      button.onclick=()=>{
        const on=button.getAttribute('aria-pressed')!=='true';
        button.setAttribute('aria-pressed',String(on));
        update(on);
      };
    }
    function clear(g){
      g.fillStyle=ink;
      g.fillRect(0,0,g.canvas.width,g.canvas.height);
    }
    function line(g,points,color,width,dash=[]){
      g.beginPath();
      for(const [x,y] of points)g.lineTo(x,y);
      g.setLineDash(dash);g.strokeStyle=color;g.lineWidth=width;g.stroke();g.setLineDash([]);
    }
    let trial=0;
    const distance=f=>Math.hypot(f.x-300,f.y-200);
    const [plain,golden,result]=article.querySelectorAll('.motion-score b,.motion-score strong');
    const seek=panel('.motion-trial','feeding trial',15,(g,n)=>{
      const run=trials[trial].frames,frame=run[n];
      clear(g);
      // Leave room above the pellet for both fish after the faster finish.
      g.save();g.translate(720,360);g.scale(7.2,7.2);g.translate(-300,-209);
      for(let i=0;i<2;i++){
        const points=run.slice(0,n+1).map(({fish})=>[fish[i].x,fish[i].y]);
        line(g,points,i?paper:gold,.4,[.7,1.1]);
      }
      g.strokeStyle='#a09e93';g.lineWidth=.2;g.setLineDash([1,1]);
      g.beginPath();g.arc(300,200,11.2,0,Math.PI*2);g.stroke();g.setLineDash([]);
      P.drawLive(g,{...w,...frame,params:{...p,width:.3,alpha:1}},paper,paper,gold);
      if(!frame.eaten){
        g.fillStyle=red;g.beginPath();g.arc(300,200,2.4,0,Math.PI*2);g.fill();
      }
      g.restore();
      plain.textContent=distance(frame.fish[1]).toFixed(1);
      golden.textContent=distance(frame.fish[0]).toFixed(1);
      const bite=run.find(a=>a.eaten);
      const status=frame.eaten?(distance(bite.fish[0])<11.2?'Gold':'Plain')+' wins · '+bite.t.toFixed(2)+' s':'Bite radius · 11.2 px';
      if(result.textContent!==status){
        result.textContent=status;
        result.classList.toggle('winner',!!frame.eaten);
      }
      return frame.t.toFixed(2)+' s';
    });
    choose('[data-start]',i=>{trial=i;seek(0)});
    let shape=2,trace=true;
    function poses(){
      article.querySelectorAll('.motion-turn canvas').forEach((canvas,i)=>{
        const g=canvas.getContext('2d');
        clear(g);
        const f={...frames[i*3].fish[0],koi:false};
        if(shape===0)f.rope=straightSpine(P,f);
        if(shape!==2)f.amp=0;
        drawPosture(P,g,p,f,270,212,13,trace);
      });
    }
    choose('[data-shape]',i=>{shape=i;poses()});
    toggle('[data-spine]',on=>{trace=on;poses()});
    poses();
    panel('.motion-wave','tail beat',105,(g,n)=>{
      clear(g);
      const f={...frames[0].fish[0],koi:false,h:Math.PI,amp:1,phase:n*Math.PI/180};
      f.rope=straightSpine(P,f);
      const unit=37;
      drawPosture(P,g,p,f,320,345,unit,true,true);
      for(const sign of [-1,1]){
        const guide=Array.from({length:101},(_,i)=>[320+f.len*P.BODY*unit*i/100,345+sign*unit*f.len*p.amp*P.envelope(i/100)]);
        line(g,guide,'#8e8e83',2.8,[9,8]);
      }
      return n+'°';
    });
    panel('.motion-coast','glide',24,(g,n)=>{
      clear(g);
      drawPosture(P,g,p,frames[n].fish[0],1145,290,16,false);
      const x=i=>74+(i-30)*13;
      const y=(i,key)=>500-424*frames[i].fish[0][key]/frames[30].fish[0][key];
      line(g,[[74,76],[74,500],[854,500]],'#85857f',2);
      line(g,[[x(n),64],[x(n),500]],'#aaa99e',2,[6,6]);
      g.font='36px Georgia';
      for(const [key,color,name,offset] of [['sp',paper,'Speed',-25],['amp',red,'Swing',-26]]){
        line(g,Array.from({length:61},(_,j)=>[x(j+30),y(j+30,key)]),color,5);
        g.fillStyle=color;
        g.fillRect(x(n)-8,y(n,key)-8,16,16);
        g.fillText(name+'  '+Math.round(100*frames[n].fish[0][key]/frames[30].fish[0][key])+'%',604,y(77,key)+offset);
      }
      g.fillStyle=paper;g.fillText('0.50 s',72,554);g.fillText('1.50 s',767,554);
      return (n/60).toFixed(2)+' s';
    });
    const canvas=get('.motion-live canvas'),g=canvas.getContext('2d');
    const school=P.createWorld(P.defaults(),{w:canvas.width,h:canvas.height,seed:19});
    const base=document.createElement('canvas'),bg=base.getContext('2d');
    base.width=canvas.width;base.height=canvas.height;
    bg.fillStyle=P.waterOf(paper,p.water);bg.fillRect(0,0,base.width,base.height);
    P.drawMarks(bg,P.waterMarks(school.seed,base.width,base.height,p.markDensity,p.markJitter),ink,p.markAlpha);
    let memory=false;
    function draw(dt){
      if(dt)P.step(school,dt);
      P.draw(g,school,ink,paper,'#b88223',{img:base,w:base.width,h:base.height});
      if(memory)for(const {x,y} of school.fed){
        line(g,[[x-8,y],[x+8,y]],'#bf3828',2);
        line(g,[[x,y-8],[x,y+8]],'#bf3828',2);
      }
    }
    draw(0);
    const live=player(canvas,draw,get('[data-live]'),'original pond',!reduced.matches);
    for(const button of controls)button.disabled=false;
    function refresh(){draw(0);if(!reduced.matches)live.run(true)}
    toggle('[data-memory]',on=>{memory=on;draw(0)});
    get('[data-drop]').onclick=()=>{P.dropTreat(school,500,270);refresh()};
    function point(e){
      const box=canvas.getBoundingClientRect();
      return [(e.clientX-box.left)*canvas.width/box.width,(e.clientY-box.top)*canvas.height/box.height];
    }
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);
      P.strokeStart(school,...point(e));
    };
    canvas.onpointermove=e=>{
      if(!e.isPrimary)return;
      P.setPointer(school,...point(e),true);
      if(!school.stroke)return;
      P.strokeTo(school,...point(e));refresh();
    };
    canvas.onpointerleave=()=>P.setPointer(school,0,0,false);
    canvas.onpointerup=e=>{if(e.isPrimary){P.strokeEnd(school);refresh()}};
    canvas.onpointercancel=canvas.onlostpointercapture=()=>P.strokeCancel(school);
  });
  return stop;
}

function straightSpine(P,f){
  const rope=new Float32Array(2*P.SPINE);
  for(let j=0;j<P.SPINE;j++){
    const d=j*f.len*P.BODY/(P.SPINE-1);
    rope[2*j]=f.x-d*Math.cos(f.h);
    rope[2*j+1]=f.y-d*Math.sin(f.h);
  }
  return rope;
}

function drawPosture(P,g,p,f,x,y,scale,trace,anchor=false){
  const pts=[],r=f.rope;
  for(let i=0;i<P.SPINE;i++){
    const a=2*Math.max(0,i-1),b=2*Math.min(P.SPINE-1,i+1);
    const dx=r[a]-r[b],dy=r[a+1]-r[b+1];
    const m=P.lateral(i/(P.SPINE-1),f.phase,f.len*p.amp*f.amp)/(Math.hypot(dx,dy)||1);
    pts.push([r[2*i]-dy*m,r[2*i+1]+dx*m]);
  }
  const center=k=>{
    const v=pts.map(pt=>pt[k]);
    return (Math.min(...v)+Math.max(...v))/2;
  };
  g.save();g.translate(x,y);g.scale(scale,scale);
  g.translate(anchor?-f.x:-center(0),anchor?-f.y:-center(1));
  P.drawLive(g,{params:{...p,width:.21,alpha:1},fish:[f],treats:[],ripples:[],pads:[],flowers:[],striders:[]},'#faf8f0','#faf8f0','#e0a344');
  if(trace){
    g.beginPath();for(const pt of pts)g.lineTo(...pt);
    g.strokeStyle=g.fillStyle='#ff664d';g.lineWidth=.19;g.stroke();
    for(const [x,y] of pts){g.beginPath();g.arc(x,y,.245,0,Math.PI*2);g.fill()}
    g.fillRect(pts[0][0]-.45,pts[0][1]-.45,.9,.9);
  }
  g.restore();
}

function feedingTrial(P,turned=false){
  const p={...P.defaults(),count:2,koi:1,rocks:0,pads:0,flowers:0,leaves:0,branch:0,striders:0,whim:0,idle:0};
  const w=P.createWorld(p,{w:600,h:400,seed:19});
  const start=[[356,200,turned?Math.PI:-.16],[250,236,Math.atan2(-36,50)]];
  w.fish.forEach((f,i)=>{
    const [x,y,h]=start[i];
    Object.assign(f,{x,y,h,pace:1,len:24,sp:42,amp:.15,goal:null});
    f.rope=straightSpine(P,f);
  });
  P.dropTreat(w,300,200);
  const frames=[];
  for(let n=0;n<=90;n++){
    frames.push({t:n/60,fish:w.fish.map(f=>({...f,rope:f.rope.slice()})),
      treats:w.treats.map(t=>({...t})),ripples:w.ripples.map(q=>({...q})),eaten:w.eaten});
    P.step(w,1/60);
  }
  return {w,frames};
}
