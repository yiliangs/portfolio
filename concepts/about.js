// Two desktop studies for the River portfolio.
function mountAboutStudy(leaf,page,arrow){
  const contact=`<div class="about-contact">
    <a href="mailto:yiliangsh@gmail.com">yiliangsh@gmail.com ${arrow}</a>
    <a href="https://github.com/yiliangs">GitHub ${arrow}</a>
  </div>`;
  if(page==='about-prints')return mountPrints(leaf,contact,arrow);
  const image=(path,style)=>`<span class="inset ${style}" aria-hidden="true"><img src="../assets/${path}" alt=""></span>`;
  leaf.insertAdjacentHTML('beforeend',`<section class="in-words">
    <h2 class="intro-lines">
      <span>I’m <em>Yiliang Shao.</em> I make <a href="#river/practice/natalie"><canvas class="letter-machine" aria-hidden="true" width="104" height="76"></canvas> software</a></span>
      <span>for architects at SOM in Chicago.</span>
      <span class="new-thought">I’ve helped build a <a href="#river/research/notra">coffee table ${image('notra/fig-04.jpg','wood')}</a>,</span>
      <span>studied <a href="#river/research/floor-types">how to fit 814 apartments</a></span>
      <span>in a tower, and written about <a href="#river/essays/the-paved-world">${image('the-paved-world/hero.jpg','walker')} AI.</a></span>
      <span class="new-thought">The <a href="#river/tangents/swimming"><canvas class="letter-fish" width="380" height="148" aria-hidden="true"></canvas> fish</a> are here for fun.</span>
    </h2>
    ${contact}
    <a class="study-next" href="#river/about-prints">In pictures ${arrow}</a>
  </section>`);
  const machine=leaf.querySelector('.letter-machine');
  const koi=leaf.querySelector('.letter-fish');
  const controller=new AbortController();
  const {signal}=controller;
  let raf;
  const drawMachine=computerIcon(machine);
  // A single short tail beat on arrival and when the reader returns to the link.
  import('./pond-archive.js').then(P=>{
    if(signal.aborted)return;
    const p={...P.defaults(),count:1,koi:1},g=koi.getContext('2d');
    const fish=P.createWorld(p,{w:440,h:170,seed:19}).fish[0];
    const world={params:{...p,width:.15,alpha:1},fish:[fish],treats:[],ripples:[],pads:[],flowers:[],striders:[]};
    Object.assign(fish,{len:24,h:0,sp:26,amp:1.02});
    function draw(t){
      g.clearRect(0,0,koi.width,koi.height);
      g.save();g.translate(342,65);g.scale(12.2,12.2);g.rotate(-.065);
      fish.phase=.45+t*2*Math.PI;
      fish.fin=.4+Math.sin(t*Math.PI*2);
      for(let j=0;j<P.SPINE;j++){
        const d=j*fish.len*P.BODY/(P.SPINE-1);
        fish.rope[2*j]=-d;
        fish.rope[2*j+1]=1.55*Math.sin(d/5.65);
      }
      P.drawLive(g,world,'#22231e','#faf7ec','#e14b2f');
      g.restore();
    }
    function swim(){
      cancelAnimationFrame(raf);
      const start=performance.now();
      function frame(now){
        const t=reduced.matches?1:Math.min(1,(now-start)/1400);
        draw(t*t*(3-2*t));
        if(t<1)raf=requestAnimationFrame(frame);
      }
      frame(start);
    }
    swim();
    koi.parentElement.onpointerenter=koi.parentElement.onfocus=swim;
  });
  return ()=>{controller.abort();cancelAnimationFrame(raf);drawMachine()};
}

function computerIcon(canvas){
  const g=canvas.getContext('2d');
  const ink='#21221f',paper='#f7f4e9',coral='#dd4c33';
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  rect(15,7,69,55,ink);
  rect(19,3,61,62,ink);
  rect(18,7,61,52,paper);
  rect(21,6,55,55,paper);
  rect(79,10,3,48,'#908e81');
  rect(23,11,50,34,ink);
  rect(26,9,44,38,ink);
  rect(55,53,16,3,ink);
  rect(24,52,4,4,coral);
  rect(10,65,74,8,ink);
  rect(13,65,66,5,paper);
  for(let x=16;x<76;x+=6)rect(x,65,2,3,ink);
  rect(89,66,12,7,ink);rect(91,63,8,7,ink);
  rect(92,65,6,3,paper);
  rect(94,52,2,11,ink);rect(83,50,11,2,ink);
  for(let i=0;i<4;i++){
    rect(30+3*i,17+3*i,4,3,paper);rect(30+3*i,35-3*i,4,3,paper);
  }
  function cursor(on){rect(48,35,14,3,on?coral:ink)}
  cursor(true);
  let timer;
  canvas.parentElement.onpointerenter=()=>{
    if(!reduced.matches){cursor(false);timer=setTimeout(()=>cursor(true),180)}
  };
  return ()=>clearTimeout(timer);
}

function mountPrints(leaf,contact,arrow){
  const prints=[
    {name:'a table',work:'Notra',url:'research/notra',src:'notra/fig-08.jpg',
      alt:'Detail of two kerfed plywood strips curving together.',
      note:'Those little cuts let a flat strip of plywood bend around the corner of a coffee table.'},
    {name:'a tower',work:'Canti-Lever House',url:'practice/canti-lever-house',src:'canti-lever-house/fig-01.jpg',
      alt:'A model of Lever House, showing the truss beneath the tower.',
      note:'What would it take to make the glass podium at Lever House float above the plaza?'},
    {name:'a few fish',work:'Growing a koi from a riverbank',url:'tangents/koi-pond',
      note:'The pond on this site started with a game of Minesweeper. I kept seeing a river in it.'}
  ];
  leaf.insertAdjacentHTML('beforeend',`<section class="in-prints">
    <div class="print-copy">
      <h2>A <button data-pick="0">table</button>, a <button data-pick="1">tower</button>,<br>and <button data-pick="2">a few fish</button>.</h2>
      <p>I’m Yiliang Shao, a computational designer at Skidmore, Owings &amp; Merrill in Chicago. I created <a href="#river/practice/natalie">Natalie</a>, our in-house design platform, and lead its development.</p>
      <p>I like working at different scales. Sometimes the whole problem fits in the corner of a table.</p>
      <p>Elsewhere here I <a href="#river/research">publish research</a> and <a href="#river/essays">write about AI</a>.</p>
    </div>
    <div class="prints">
      <div class="print-stack">
        ${prints.map((p,i)=>`<button class="paper-print" data-print="${i}" aria-label="Next photograph after ${p.work}">
          ${p.src?`<img src="../assets/${p.src}" alt="${p.alt}" draggable="false">`:'<canvas aria-hidden="true"></canvas>'}
          <span><i>${p.work}</i><small>${i+1} / ${prints.length}</small></span>
        </button>`).join('')}
      </div>
      <div class="print-note" aria-live="polite"><p></p><a>${arrow}</a></div>
    </div>
    ${contact}
    <a class="study-next" href="#river/about-words">In words ${arrow}</a>
  </section>`);
  const buttons=[...leaf.querySelectorAll('[data-pick]')];
  const stack=[...leaf.querySelectorAll('[data-print]')];
  const note=leaf.querySelector('.print-note');
  const pond=leaf.querySelector('.print-stack canvas');
  const river=pixelRiver(pond);
  function resize(){river.resize(devicePixelRatio);river.paint(3.6)}
  const observer=new ResizeObserver(resize);
  observer.observe(pond);
  let current=-1;
  function show(index){
    if(current===index)return;
    current=index;
    const p=prints[index];
    stack.forEach((card,j)=>{
      const layer=(j+stack.length-index)%stack.length;
      card.inert=layer!==0;
      card.dataset.layer=layer;
      buttons[j].setAttribute('aria-pressed',String(index===j));
    });
    note.querySelector('p').textContent=p.note;
    const link=note.querySelector('a');
    link.href='#river/'+p.url;
    link.setAttribute('aria-label','Open '+p.work);
  }
  buttons.forEach((b,i)=>{b.onclick=b.onpointerenter=()=>show(i)});
  stack.forEach((card,i)=>card.onclick=e=>{
    const next=(i+1)%stack.length;
    show(next);
    if(!e.detail)stack[next].focus({preventScroll:true});
  });
  show(0);
  return ()=>observer.disconnect();
}
