const skyStory={id:'sky-story',slug:'river-sky',group:3,year:2026,image:'hero.png',
  name:'The river that became a cloud',
  caption:'Seven missing birds and a small patch of dry land that turns black on the way to About.'};

function mountSkyStory(leaf,credit,section){
  const file=name=>asset(skyStory,name);
  const cap=(n,text)=>`<figcaption><i>Fig. ${n}</i><span>${text}</span></figcaption>`;
  const heading=(n,text)=>`<h3><span>${n}</span>${text}</h3>`;
  const choices=(label,items)=>`<div class="pond-tools" role="group" aria-label="${label}">${items.map(([key,text],i)=>
    `<button type="button" data-layer="${key}" aria-pressed="${!i}">${text}</button>`).join('')}</div>`;
  const controls=(label,max,value,reverse=false)=>`<div class="pond-controls">
    <button type="button">Play</button>${reverse?'<button type="button" data-reverse>Reverse</button>':''}
    <input type="range" aria-label="${label}" min="0" max="${max}" value="${value}"><output></output>
  </div>`;
  const article=document.createElement('article');
  article.className='pond-story sky-story';
  article.innerHTML=`
    ${credit}
    <div class="pond-heading">
      <h2 id="title">The river that <em>became a cloud</em></h2>
      <time datetime="2026-12">December 2026</time>
    </div>
    <nav class="pond-series" aria-label="Pond essays"><a href="#river/tangents/swimming">I · Swimming</a><a href="#river/tangents/koi-pond">II · Pixelation</a><i>III · Sky</i></nav>
    <p class="pond-lead">There are seven birds in this picture of my About page. I picked a bad time to take it.</p>
    <figure class="sky-count">
      ${choices('Position of the flock',[['about','Behind the cloud'],['front','In front of it']])}
      <img src="${file('about.png')}" width="1200" height="720" alt="The About page. A low cloud beneath the email address completely hides the flock.">
      ${cap(1,'Bring the birds to the front and look just below my email address. The clock stays at 6.00 seconds.')}
    </figure>
    <p>My <a href="#river/about">About page</a> is two paragraphs long. The first tells you what I do for a living. The second is about the decisions our drawing tools quietly make for us.</p>
    <p>Then there’s the matter of how far below my email address a bird ought to fly.</p>
    <p>On a wide screen there’s a nice stretch of open paper under the two paragraphs. The flock comes in from the left, flies along the bottom of the text and turns up past the last few words. Narrow the window and “Chicago” might go down a line. At some point the birds have to go down a line too.</p>

    ${heading('01','On my way to GitHub')}
    <p>The page measures down to the bottom of the links. In Figure 1 that leaves plenty of room for the birds to start about five sixths of the way down the window. If the writing gets in the way, the flight path drops. On a phone the sky gets a row of its own.</p>
    <p>On the river I have to feed the fish to get their attention. Here I can cause quite a commotion on my way to GitHub.</p>
    <p>Leave the cursor in the path of the flock. The birds will make a little room for it. Now try putting the cursor in exactly the same place in a hurry.</p>
    <figure class="sky-sweep">
      ${choices('Cursor motion',[['still','Still cursor'],['sweep','Quick sweep'],['live','Try it yourself']])}
      <canvas class="wind" hidden width="1200" height="720"></canvas>
      <canvas class="sweep-view" width="990" height="640" aria-label="Birds bend around a stationary coral square or scatter when it sweeps through them. Lines connect each bird to its undisturbed position."></canvas>
      <div class="pond-controls"><button type="button">Play</button><button type="button" data-reset>Reset</button>
        <input type="range" min="0" max="450" value="0" aria-label="Time in the cursor experiment"><output></output></div>
      <div class="pond-stops"><button type="button" data-jump>Jump to 1 s</button><button type="button" data-guides aria-pressed="true">Hide guides</button><span data-distance></span></div>
      ${cap(2,'Play Quick sweep with the guides off and watch the last two birds. Turn the guides back on at one second and switch between the runs. The coral square is the cursor. Each ring marks where a bird would have been if I’d kept my hands off the mouse.')}
    </figure>
    <p>Five go down and two go up. For a little while the two at the back seem to have a pressing engagement with the bottom of my bio.</p>
    <p>At one second the mouse is sitting in precisely the same spot in both pictures. In the quiet run the bird farthest out of line is 43 pixels from its place. In the other it’s 116, and still going.</p>
    <p>I think of the cursor as a cat. A cat sitting on the lawn is one thing. A cat arriving at the same spot at a dead run is quite another.</p>
    <p>The sitting cat gave me a small problem. Once I leave the mouse alone, the browser stops sending me news of it. From the bird’s point of view the cat is still getting closer. So on every frame the bird looks ahead and a little to either side. If it’s going to pass too close, it starts a shallow turn while there’s still room.</p>
    <p>For a while I had a spring attached to each bird. Give it a fright and I’d pull the other end of the spring a long way off to one side. The flock could do a beautifully coordinated sidestep in midair.</p>
    <p>Try the quick run again. The cursor cuts across the tail of the flock first. The last bird has already started to bank while the one out in front is still minding its own business. Each has a slightly different delay before it turns. I give it a steering angle and a speed to aim for, and a limit on how fast it can turn. It has to fly the bend.</p>
    <p>There’s another way to find out about a cat. The bird just ahead of you has done something peculiar.</p>
    <p>Each bird watches the turns of its neighbors, paying a little more attention to the ones ahead. If a neighbor banks away, some of that turn rubs off on the next bird. Get too close and the two need a little more room between them. I let all seven look at the same instant before moving any of them. Otherwise the last bird in my loop could get news from six birds up the line in a single frame.</p>
    <p>In <em>Try it yourself</em>, chase one, then hold still. It has two things to do now. Get over the fright, and get around the cat. It’s still sitting there.</p>
    <p>As for the two with the appointment, the gray rectangle marks the corner of the text. There’s a final check in case either of them cuts it too fine.</p>
    <pre><code>const right = copyRight - bird.x
const down = copyBottom - bird.y
const clearance = Math.max(0, Math.min(right, down))

bird.x += clearance
bird.y += clearance</code></pre>
    <p>Suppose the bird is three squares short of the right edge of the text and twelve short of the bottom. It goes three squares to the right <em>and</em> three down. That gets it just clear of the right edge. A bird already outside the rectangle gets zero. There’s a little margin built into both edges for the wings.</p>
    <p>Somehow, in the course of writing two paragraphs about my work in architecture, I’ve drawn a setback around my email address.</p>

    ${heading('02','How much cloud is in the way?')}
    <p>There are four banks of cloud on the page. To draw one, start with a short sloping line. Give it a little more room above than below and let it taper off at either end. Bend the whole thing in a few places. That gets you a reasonably good potato.</p>
    <p>For the wisps, I stretch a pattern of random grays over the drawing. One of the coarser patterns starts with a grid just six cells across and 47 tall. The gray changes gradually from one grid point to the next. Walk across it and very little happens. Walk down it and you’re in and out of several streaks before you get very far.</p>
    <p>Put the birds back behind the cloud. The first thing to come out the other side is a very short gray dash.</p>
    <figure class="sky-flight">
      <canvas width="220" height="110" aria-label="An enlarged view of the right edge of the low cloud. The birds emerge one wing at a time."></canvas>
      ${controls('Time in the flight',98,0)}
      ${cap(3,'The right end of the cloud in Figure 1. Stop at 7.00 seconds. Look a third of the way across the picture, near the bottom, then inch the slider forward.')}
    </figure>
    <p>At 7.00 seconds I can make out the wing on the right. I’d have a hard time drawing the rest of the bird from that. By 8.00 there are two quite respectable birds and the beginnings of a third.</p>
    <p>Each bird is nine little squares across. If I faded the whole bird according to the cloud at its center, the two wingtips would always come out together. I’d lose that first little dash.</p>
    <p>It helps to draw a section. Imagine a line from your eye through one square of the picture. Somewhere along that line you enter the cloud and a little farther on you come out. Put a bird halfway through. Only the first half of the cloud is any use for hiding it.</p>
    <p>The drawing keeps a density for each square of sky. Its square root gives the thickness of that little slice of cloud. A density of 0.64 gives a thickness of 0.8, centered at 0.5. The near face is at 0.1 and the far face at 0.9. A wing at 0.3 has a quarter of the thickness in front of it.</p>
    <p>That would hide 0.64 × ¼, or 16 percent of the mark, in an even cloud. The code puts a little more of the stuff near the front in some places and near the back in others. Each square of the wing gets its own look through the mist. A gap stays with the cloud as the bird flies by.</p>

    ${heading('03','A second use for the cloud')}
    <p>Now go back to the <a href="#river">homepage</a>. There’s a dark river running from the lower left to the upper right, more or less along the route the birds just took. Click About and the water seems to lift off the page.</p>
    <figure class="sky-trip">
      ${choices('Transition layers',[['trip','Both pages'],['mist','Ink alone'],['even','No scatter']])}
      <canvas width="800" height="480" aria-label="The river breaks up into dark streaks where the clouds will be. The words of the introduction appear as the streaks thin out."></canvas>
      ${controls('Frame of the trip between Home and About',48,0,true)}
      ${cap(4,'Play the trip once, then try Ink alone. Watch the upper right corner. Reverse will take you back from wherever you are. The trip takes about 1.14 seconds with a mouse and half a second on a phone.')}
    </figure>
    <p>Stop at frame zero and switch between <em>Both pages</em> and <em>Ink alone</em>. The river has exactly the same bends. Try finding a fish in the second one.</p>
    <p>The river on the homepage knows how far each square is from either bank. Take the smaller of those two numbers. It’s positive in the water and negative on land. That gives me the whole river, down to the little chips along the shore, with every last fish taken out.</p>
    <p>I put a sheet of dark squares over the water and let the original drawing fade underneath. By frame 11 the fish are gone. Look at the upper right again. You can already see the ends of the clouds poking out over the bank.</p>
    <p>Where should the river go next? For the birds I needed to know how much cloud was in the way. Here I’m after a different drawing of the very same cloud. How dark did it come out on paper?</p>
    <p>When you click About, the page takes a reading of the sky it’s about to show you. A dark patch of cloud gives the ink somewhere to collect. A pale one lets the paper show through.</p>

    ${heading('04','A little rain on dry land')}
    <p>Take the square marked <i>A</i> below. It’s a little over two river squares up the bank. At the same address on the About page there’s a dark fold in a cloud.</p>
    <figure class="sky-detail">
      ${choices('Detail of the temporary ink',[['mist','With scatter'],['even','No scatter']])}
      <canvas width="960" height="540" aria-label="Two squares near the upper bank. A begins on land and fills with ink as B, in the water, clears."></canvas>
      <div class="sky-readings"><span><i>A</i> · Land <b></b></span><span><i>B</i> · Water <b></b></span></div>
      ${controls('Frame of the enlarged riverbank',48,7)}
      <div class="pond-stops"><button data-frame="7">7 · River</button><button data-frame="16">16 · Cloud</button><button data-frame="48">48 · Clear</button></div>
      ${cap(5,'A piece of the upper bank from Figure 4. The percentages tell you how opaque the temporary ink is at the two marked squares. Jump between frames 7 and 16.')}
    </figure>
    <p>At frame 7, the ink at <i>B</i> is 98 percent opaque and <i>A</i> is untouched. Nine frames later <i>B</i> is down to 7 percent and <i>A</i> is up to 92. You can get a fair impression of water going uphill this way. Neither square has moved.</p>
    <p>The temporary grid fits four little squares to a river square. At the center of each I take two readings. The first is the distance from shore, squeezed down so a wide stretch of water won’t take forever to clear. The second comes from the red channel of the sky drawing. The paper is about 245. Subtract the red value from 245 and you have a measure of the ink.</p>
    <pre><code>const ink = 245 - red
const sky = Math.max(-1, Math.min(1, (ink - 34) / 34))</code></pre>
    <p>At <i>A</i> the red value is 188. That gives 57 units of ink, comfortably above the cutoff of 34. The square starts with a shore reading of −0.30 and ends with a sky reading of +0.68. At <i>B</i> the readings go the other way, from +0.12 to −0.35.</p>
    <p>Let <i>s</i> run from zero to one as the river gives way to the cloud. Here’s the number that decides which side of the new edge a square falls on.</p>
    <div class="pond-math">D = (1 − s) shore + s sky <wbr>+ 4s(1 − s) ξ</div>
    <p>Leave off the last term for a moment. Halfway through, the two readings at <i>A</i> average out to +0.19. At <i>B</i> they average out to about −0.11. Positive puts you inside the drawing, negative outside, with a narrow soft edge around zero.</p>
    <p>That’s the version called <em>No scatter</em> in Figure 4. Stop around frame 16. There’s a broad gray stripe connecting the clouds. I find it a little too easy to see the river in it.</p>
    <p>The last term breaks up the stripe. A square gets a small fixed nudge, <i>ξ</i>. Some of it is luck and some comes from two sets of long, wavy stripes, so a few neighbors tend to go together. The multiplier is zero at either end and reaches one halfway through. The nudge also affects how soon the ink thins out.</p>
    <p>There are two ways for a square to go clear. The moving edge can pass it, as it does at <i>B</i>. Or it can stay well inside a dark cloud and simply run out of ink. That’s what happens at <i>A</i>. By then you can see the real cloud underneath.</p>

    ${heading('05','On the way back')}
    <p>There’s one thing you can do on the site that you can’t quite do with the film in Figure 4. Start at the river, click About and, before my name has finished appearing in large type, click my name in small type at the top.</p>
    <p>The sheet of ink has a single clock. After the second click, each frame subtracts a little time where it used to add it. Change your mind half a second into the trip and it takes half a second to get home.</p>
    <p>The birds have their own clock. Keep an eye on the one out in front. The river comes back down. The bird carries on uphill.</p>

    <aside class="pond-notes">
      <h4>Notes on the studies</h4>
      <p>All five studies use a 1,200 × 720 window. Figure 1 changes only the depth of the birds. Figure 2 runs the <a href="#river/about">About page</a> flight code in clear air at 60 steps a second. Both runs start 10.6 seconds into the loop. The quick cursor travels from (320, 680) to (740, 421) in 25 steps and stays there. The still cursor spends the whole flight at (740, 421).</p>
      <p>Figure 3 samples the undisturbed flight every 0.05 seconds, starting six seconds into the 24-second loop. Figures 4 and 5 share 49 samples of the <a href="../concepts/sky.js">transition</a>. The film replays those samples in either direction, including the birds. In the two ink studies, a silhouette of the <a href="../concepts/river-ink.js">river</a> stands in for the homepage until the ink takes over at frame 7. The enlarged view reads the opacity directly from each frame.</p>
    </aside>
    <p class="pond-next"><a href="#river/tangents/koi-pond">← II · Growing a koi from a riverbank</a></p>
    <div class="pond-end"><button data-page="return">${arrow} Back to ${section}</button><button data-page="home">Visit the river ${arrow}</button></div>
  `;
  leaf.append(article);
  return skyFigures(article,file);
}

function skyFigures(article,file){
  const {player,stop,signal}=studyPlayers();
  const sheets=new Map();
  function sheet(layer){
    if(!sheets.has(layer)){
      const img=new Image();
      img.src=file(layer+(layer==='trip'?'.jpg':'.png'));
      sheets.set(layer,img);
    }
    return sheets.get(layer);
  }
  function choose(fig,change){
    const buttons=fig.querySelectorAll('button[data-layer]');
    for(const button of buttons)button.onclick=()=>{
      for(const b of buttons)b.setAttribute('aria-pressed',String(button===b));
      change(button.dataset.layer);
    };
  }
  const count=article.querySelector('.sky-count img');
  choose(count.parentNode,key=>{
    count.src=sheet(key).src;
    count.alt=key==='front'?'Seven birds flying below the email address.':
      'The same seven birds completely hidden by the low cloud.';
  });

  function film(selector,label,layer,rate,detail=false){
    const fig=article.querySelector(selector);
    const canvas=fig.querySelector('canvas');
    const g=canvas.getContext('2d',{willReadFrequently:detail});
    const slider=fig.querySelector('input'),output=fig.querySelector('output');
    const buttons=fig.querySelector('.pond-controls');
    const max=+slider.max,flight=layer==='flight';
    let time=+slider.value,direction=1;
    const playback=player(fig,dt=>{
      if(time===max&&direction>0)time=0;
      if(time===0&&direction<0)time=max;
      time=Math.max(0,Math.min(max,time+rate*dt*direction));
      draw();
      if(time===max||time===0)playback.run(false);
    },buttons.firstElementChild,label);
    function draw(){
      const n=Math.round(time);
      slider.value=n;
      output.textContent=flight?(6+n/20).toFixed(2)+' s':'Frame '+n;
      slider.setAttribute('aria-valuetext',output.textContent);
      const image=sheet(layer);
      if(!image.naturalWidth){
        image.addEventListener('load',draw,{once:true,signal});
        return;
      }
      const cols=flight?11:7;
      const w=image.naturalWidth/cols,h=image.naturalHeight/(flight?9:7);
      const x=n%cols*w,y=Math.floor(n/cols)*h;
      canvas.dataset.layer=layer;
      g.clearRect(0,0,canvas.width,canvas.height);
      g.imageSmoothingEnabled=false;
      if(detail){
        g.drawImage(image,x+124,y+18,64,36,0,0,960,540);
        mark('A',162-124,30-18,0);
        mark('B',147-124,42-18,1);
      }else{
        g.drawImage(image,x,y,w,h,0,0,canvas.width,canvas.height);
      }
    }
    function mark(name,i,j,index){
      const x=i*15,y=j*15;
      const a=g.getImageData(x+7,y+7,1,1).data[3];
      fig.querySelectorAll('.sky-readings b')[index].textContent=Math.round(a/255*100)+'%';
      g.fillStyle='#a43826';
      g.fillRect(x-15,y-53,45,42);
      g.fillStyle='#fffaf1';
      g.font='italic 32px Georgia';
      g.textAlign='center';
      g.fillText(name,x+7,y-21);
      g.strokeStyle='#ff694c';
      g.lineWidth=4;
      g.strokeRect(x-3,y-3,21,21);
    }
    function seek(n){playback.run(false);time=n;direction=1;draw()}
    slider.oninput=()=>seek(+slider.value);
    for(const b of fig.querySelectorAll('[data-frame]'))b.onclick=()=>seek(+b.dataset.frame);
    const reverse=buttons.querySelector('[data-reverse]');
    if(reverse)reverse.onclick=()=>{
      direction=time===max?-1:time===0?1:-direction;
      playback.run(true);
    };
    choose(fig,key=>{
      if(!detail&&key!==layer&&time===max){time=0;direction=1}
      layer=key;
      draw();
    });
    draw();
  }
  sweepStudy(article.querySelector('.sky-sweep'),player,choose,signal);
  film('.sky-flight','flight','flight',15);
  film('.sky-trip','river to sky','trip',10);
  film('.sky-detail','enlarged riverbank','mist',10,true);
  return stop;
}

function sweepStudy(fig,player,choose,signal){
  const wind=fig.querySelector('.wind'),canvas=fig.querySelector('.sweep-view');
  const g=canvas.getContext('2d'),output=fig.querySelector('output');
  const slider=fig.querySelector('input'),distance=fig.querySelector('[data-distance]');
  const left=170,top=80,start=[320,680],end=[740,421];
  const birds=[];
  const flight=skyRenderer(fig,{right:519,bottom:504,track(n,x,y,bx,by){
    birds[n]={x,y,bx,by};
  }});
  const rate=60,finish=+slider.max;
  let mode='still',frame=0,elapsed=0,cursor,waiting;
  const play=fig.querySelector('.pond-controls button');
  const guides=fig.querySelector('[data-guides]');
  const jump=fig.querySelector('[data-jump]');
  let showGuides=true;
  guides.onclick=()=>{
    showGuides=!showGuides;
    guides.setAttribute('aria-pressed',String(showGuides));
    guides.textContent=showGuides?'Hide guides':'Show guides';
    draw();
  };
  const playback=player(fig,step,play,'cursor experiment');
  const toggle=play.onclick;
  play.onclick=()=>{
    if(frame===finish)reset();
    waiting=false;
    toggle();
  };
  fig.querySelector('[data-reset]').onclick=()=>seek(0);
  slider.oninput=()=>seek(+slider.value);
  jump.onclick=()=>seek(rate);
  choose(fig,key=>{
    const at=mode==='live'||key==='live'||frame===finish?0:frame;
    mode=key;
    canvas.classList.toggle('live',mode==='live');
    slider.disabled=mode==='live';
    jump.disabled=mode==='live';
    seek(at);
  });
  function reset(){
    frame=elapsed=0;
    waiting=mode==='live';
    flight.reset();
    flight.flight(10.6,0);
    cursor=null;
    if(mode!=='live')preset();
  }
  function preset(){
    // Same destination in both runs. Only one cursor crosses the flock.
    const u=mode==='still'?1:Math.min(1,frame/25);
    cursor=start.map((x,i)=>x+(end[i]-x)*u);
    flight.move(...cursor,1000*frame/rate);
  }
  function advance(target){
    while(frame<target){
      frame++;
      if(mode!=='live'&&frame<=25)preset();
      flight.flight(10.6+frame/rate,1/rate);
    }
    draw();
  }
  function seek(n){
    playback.run(false);
    reset();
    elapsed=n/rate;
    advance(n);
  }
  function step(dt){
    elapsed+=dt;
    advance(Math.min(finish,Math.round(elapsed*rate)));
    if(frame===finish)playback.run(false);
  }
  function point(e){
    if(mode!=='live'||!e.isPrimary)return;
    if(frame===finish)reset();
    const box=canvas.getBoundingClientRect();
    cursor=[left+(e.clientX-box.left)*canvas.width/box.width,
      top+(e.clientY-box.top)*canvas.height/box.height];
    flight.move(...cursor,e.timeStamp);
    if(waiting){
      waiting=false;
      playback.run(true);
    }
  }
  function leave(){
    if(mode!=='live')return;
    cursor=null;
    flight.leave();
    draw();
  }
  canvas.onpointermove=canvas.onpointerdown=point;
  canvas.onpointerup=e=>{if(e.pointerType!=='mouse')leave()};
  canvas.onpointerleave=canvas.onpointercancel=leave;
  window.addEventListener('blur',leave,{signal});
  function draw(){
    g.save();
    g.clearRect(0,0,canvas.width,canvas.height);
    g.translate(-left,-top);
    g.fillStyle='#e4e3da';
    g.fillRect(left,top,519-left,504-top);
    g.font='italic 24px Georgia';
    g.fillStyle='#726f64';
    g.fillText('About',432,478);
    g.lineWidth=1.6;
    if(showGuides&&mode==='sweep'){
      g.strokeStyle='#a4382699';
      g.setLineDash([5,6]);
      g.beginPath();g.moveTo(...start);g.lineTo(...cursor);g.stroke();
      g.setLineDash([]);
    }
    let farthest=0;
    for(const {x,y,bx,by} of birds){
      const gap=Math.hypot(x-bx,y-by);
      farthest=Math.max(farthest,gap);
      if(!showGuides)continue;
      g.strokeStyle='#a43826a0';
      g.beginPath();g.moveTo(x,y);g.lineTo(bx,by);g.stroke();
      g.strokeStyle='#a43826';
      g.beginPath();g.arc(x,y,gap<14?12:4,0,Math.PI*2);g.stroke();
    }
    g.drawImage(wind,0,0);
    if(cursor){
      g.fillStyle='#bf442f';
      g.fillRect(cursor[0]-6,cursor[1]-6,12,12);
    }
    g.restore();
    slider.value=frame;
    output.textContent=(frame/rate).toFixed(2)+' s';
    slider.setAttribute('aria-valuetext',output.textContent);
    distance.textContent='Farthest out · '+Math.round(farthest)+' px';
  }
  seek(0);
}
