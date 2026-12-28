// Kept separate from the production data snapshot and the earlier studies.
const pondStory={id:'pond-story',slug:'koi-pond',group:3,year:2026,day:27,image:'hero.png',
  name:'Growing a koi from a riverbank',
  caption:'The koi were already there. The river started as a game of Minesweeper.'};

function mountPondStory(leaf,credit,section){
  const file=name=>asset(pondStory,name);
  const still=(name,alt)=>`<img loading="lazy" src="${file(name+'.png')}" alt="${alt}">`;
  const cap=(n,text)=>`<figcaption><i>Fig. ${n}</i><span>${text}</span></figcaption>`;
  const heading=(n,text)=>`<h3><span>${n}</span>${text}</h3>`;
  const film=(label,layers,frame,count=48)=>`<div class="pond-film" data-count="${count}">
    <div class="pond-frames">${layers.map(([src,description])=>`<div><div class="pond-frame" role="img" aria-label="${description}" style="background-image:url('${file(src)}')"></div>${layers.length>1?`<b>${description}</b>`:''}</div>`).join('')}</div>
    <div class="pond-controls"><button type="button" aria-label="Play ${label}">Play</button>
      <input type="range" aria-label="${label} frame" min="0" max="${count-1}" value="${frame}"><output></output></div>
  </div>`;
  const pose=(i)=>`<div class="pond-pose" style="background-position:${i%4*100/3}% ${i<4?0:100}%"><time>${(i/3).toFixed(2)} s</time></div>`;
  const sample=(n)=>`<button type="button" data-frame="${n}" aria-label="Inspect release frame ${n+1}" style="background-image:url('${file('joined.png')}');background-position:${n%8*100/7}% ${Math.floor(n/8)*20}%"><span>${pad(n+1)}</span></button>`;
  const article=document.createElement('article');
  article.className='pond-story';
  article.innerHTML=`
    ${credit}
    <div class="pond-heading">
      <h2 id="title">Growing a koi <em>from a riverbank</em></h2>
      <time datetime="2026-12-${pad(pondStory.day)}">December ${pondStory.day}, 2026</time>
    </div>
    <nav class="pond-series" aria-label="Pond essays"><a href="#river/tangents/swimming">I · Swimming</a><i>II · Pixelation</i></nav>
    <p class="pond-lead">My old portfolio had two islands, Research and Development. I’m still trying to figure out which one this essay would go on.</p>
    <figure class="pond-portal">
      <a href="#river/tangents/swimming"><img src="${file('current-portal.png')}" width="1280" height="770" alt="Read the first pond essay. Small line-drawn fish and gold koi swim around two islands labeled Research and Development."></a>
      ${cap(1,'The original homepage. You can still feed the school in <a href="#river/tangents/swimming">The koi that missed lunch</a>.')}
    </figure>
    <p>Research and Development worked pretty well for papers and software. Essays were a stretch. And there’s a whole category of things I make simply because I’m curious how they’ll turn out.</p>
    <p>It would’ve been easy enough to add a third island. But even with a pond full of fish, the homepage still felt like two very elaborate buttons. I wanted something more personal, a little closer to a piece of art. So the plan was to start over from scratch.</p>
    <p>Well, almost. I was keeping the koi.</p>

    ${heading('01','A game of Minesweeper')}
    <p>I went looking for web design ideas on <a href="https://www.pinterest.com/yiliangsh/web-design/">Pinterest</a>, wandered around for a while, and came back with a game of Minesweeper and some fish.</p>
    <figure class="pond-pair">
      <div>${still('reference-bank','A built-in game of Minesweeper cuts a black, stepped diagonal across the Baby Adult Protection Agency homepage.')}
      ${still('reference-fish','Three swimming fish made from a fine grid of letters and shaded cells.')}</div>
      ${cap('2a','Two finds from Pinterest. The Baby Adult Protection Agency homepage has a built-in game of Minesweeper. The second image draws koi out of little squares of type.')}
    </figure>
    <p>The tiny numbers give the game away. Even so, every time I looked at that black diagonal, I saw a river.</p>
    <div class="pond-callout">What if the koi from my homepage could swim through it, pixelated like the fish in the second picture?</div>
    <p>The koi on my site were little line drawings with gold patches. The second image suggested a way to redraw them. If the fish and the land were made of the same pale squares, a little piece of the bank might be able to break off and swim away.</p>
    <p>The first attempts had a surprising amount going on for such a small fish. Eyes, letters, patches of color. Even the little numbers along the bank had survived the trip from Minesweeper. Once those details came off, it got much harder to tell where the land ended and the fish began.</p>
    <figure class="pond-crossing">
      ${film('river study',[['opening.png','One koi approaches the bank as another swims through the dark water.']],47)}
      ${cap('2b','A replay from the rebuild. Watch the fish on the left swim up to the edge of the river.')}
    </figure>

    ${heading('02','Getting the land to follow the water')}
    <p>Start with two lines across the screen, eleven points apiece. For any column <i>x</i>, interpolate between the points on either side to get the heights of the upper and lower banks, <i>U</i> and <i>L</i>. Screen coordinates run downhill, so a square between the banks has two positive distances.</p>
    <div class="pond-math">d₁ = y − U(x) <span> d₂ = L(x) − y</span></div>
    <p>That’s enough to get the bends in place. The little ledges and stray squares along the shore come from varying the distances slightly. A hash of each square’s address supplies the same random-looking number on every frame. Otherwise the bank would fizz. The amount of scatter varies along the river, leaving some stretches almost perfectly clean.</p>
    <p>I like the dithering here. The first attempt at adding a little gray softened the very edge I wanted to keep. What looked better was letting the light change <em>on either side</em> of that edge. A square still has to pick a side.</p>
    <figure class="pond-relief">
      <div class="pond-tools" role="group" aria-label="Terrain layer">
        ${['Cut','Noise','Height','Light'].map((label,i)=>`<button type="button" aria-pressed="${i===3}" data-field="${i}">${label}</button>`).join('')}
      </div>
      <div class="pond-fields">${['mask','noise','valley','relief'].map((name,i)=>`<div ${i===3?'':'hidden'}>${still(name,['Only the two binary regions','Unrelated patches of brightness over both banks','Land rising with distance from the river','Shaded ridges curving along the channel'][i])}</div>`).join('')}</div>
      ${cap(3,'Try Noise, then Height, then Light. Noise reconstructs an early attempt. The other views come from the pond code. In Light, the contrast is turned up fivefold on land and sevenfold on the water so the ridges and ripples are easier to see.')}
    </figure>
    <p>Water first. Slide a pattern straight across the screen and sooner or later a ripple runs headlong into a bend. A better address for a ripple is how far across the channel it sits.</p>
    <div class="pond-math">r = <span class="pond-frac"><span>y − U(x)</span><span>L(x) − U(x)</span></span> − ½</div>
    <p>Halfway across the river, <i>r</i> is always zero. A quarter of the way across, it’s −0.25. A ripple that keeps the same <i>r</i> follows the bends, even where the river widens. Two layers of noise drift past each other this way. Their sample positions are <i>x</i> + 3.25<i>t</i> and <i>x</i> + 4.15<i>t</i>, with time in seconds. The plus signs make the patterns travel left.</p>
    <p>The land gave me more trouble. In one version the hills looked quite convincing until I noticed the ridges ran straight across the river and up the other side. Adding contour lines cleared up the geography, but now the pond looked like a hiking map.</p>
    <p>The useful constraint was almost embarrassingly obvious. The river is at the bottom of the valley. Give every wet square a height of zero. For each dry square, find the nearest water, even if it’s just a stray pixel, and let the ground rise with that distance. A few broad hills and hollows break up the slope farther inland. Close to the water, their influence tapers off.</p>
    <p>There’s a neat trick for getting the ridges to follow the contours. Smooth the terrain first, then put every height <i>h</i> through the same mildly wobbly function.</p>
    <div class="pond-math">F(h) = h + 0.95 sin(0.78h) <wbr>+ 0.48 sin(0.43h)</div>
    <p>Why those particular numbers? There’s room to play with them, provided the function keeps going uphill. Differentiate it and take the worst case for both cosine terms. Even then the slope is at least 1 − 0.95 × 0.78 − 0.48 × 0.43 = 0.0526. A higher point stays higher. The two waves steepen and flatten the hillside in bands that follow the existing contours.</p>
    <p>Light the surface from the side and those bands show up as ridges. Figure 3 is deliberately heavy-handed. In the pond itself, the water hovers around 33 on a scale of 0 to 255. Three steps in either direction is about as lively as it gets.</p>

    ${heading('03','How many squares make a fish?')}
    <p>Halve the length of a fish and keep the pixels the same size. You’ve just lost about three quarters of the squares you had to draw it with. In a still, some of the smaller koi could pass for commas.</p>
    <figure>
      ${still('route','A coral path loops along the channel, passes under the upper bank and comes back through the water.')}
      ${cap(4,'One of eight routes, marked off in 65 equal lengths. Yes, it goes quite a long way inland. The fish keeps swimming up there.')}
    </figure>
    <p>Each route is a closed Catmull–Rom spline. There’s a small trap here. Give the fish the same amount of time between each pair of control points and it’ll speed up wherever the points are far apart. The fix is to measure the route once. Divide each span into 64 intervals, add up the short straight lengths, and use that table to look up a position by <a href="https://splines.readthedocs.io/en/latest/euclidean/re-parameterization.html">distance traveled</a>. A lap takes about 65 seconds, with a slight variation in pace.</p>
    <p>The <a href="#river/tangents/swimming">original fish</a> could pick a direction and swim off. In a narrow river, that would leave a lot of fish on dry land. Here the loops bring them back into view. Underneath the squares there’s still a smooth curve from nose to tail. How much of that curve survives the grid?</p>
    <figure class="pond-turns">
      <div class="pond-tools" role="group" aria-label="Pixel size"><button data-grid="whole" aria-pressed="false">Shore grid</button><button data-grid="adaptive" aria-pressed="true">Adaptive grid</button><button type="button" data-trace aria-pressed="true">Hide spine</button></div>
      <div class="pond-poses" role="img" aria-label="Eight poses on a selectable grid. The coral spine stays fixed when the grid changes.">
        ${Array.from({length:8},(_,i)=>pose(i)).join('')}
      </div>
      ${cap(5,'A third of a second between frames. Switch grids and watch the thin end of the fish. The coral line stays put. Only the sampling changes.')}
    </figure>
    <p>The grid takes a vote at the center of each square. A sliver of tail can run almost the whole way through a square and miss its center. Put the same sliver half a square to the side and it suddenly weighs as much as a shoulder. Hide the spine and you can see the fish gaining and losing weight as it turns.</p>
    <p>The obvious fix is to use smaller squares. Which works beautifully, right up until the fish touches the bank.</p>

    ${heading('04','When does the bank let go?')}
    <p>Getting a koi to disappear into the bank was easy enough. Draw the fish, hide the parts that fall on land, and let it carry on swimming out of sight. On the way back out, though, it looked exactly like a fish sliding out from under a piece of paper.</p>
    <p>The giveaway was the paper. It sat perfectly still.</p>
    <p>The effect I had in mind was the little neck that forms between two metaballs as they pull apart. The tricky part was keeping the attraction subtle enough that a passing fish could still look like it had somewhere to be.</p>
    <figure class="pond-release">
      ${film('bank crossing',[['clipped.png','Clipping alone'],['joined.png','A moving bank']],24)}
      ${cap('6a','Both fish follow the same route on the same clock. The left one simply gets clipped at the shore. On the right, the fish leans in, the bank stretches and the two share a little color. Pick a frame below to compare them.')}
      <div class="pond-contact">${[8,15,25,32,36,39,40,41].map(sample).join('')}</div>
    </figure>
    <p>Frames 41 and 42 are a fourteenth of a second apart. Go back and forth between them a few times. There’s the last little thread of land, and then there’s water.</p>
    <p>It helps to keep two versions of the shore. The sharp one decides which squares are wet. The other averages a five-by-five neighborhood so the fish can lean toward the bank without getting tugged sideways by every stray white pixel. Even at full strength, the pull moves a point on the spine by less than one square, at most 0.78 of a cell.</p>
    <p>For the join itself, picture a string of overlapping disks along the spine. Together they approximate the skin. At a nearby water square, call the estimated distances to the bank and the skin <i>a</i> and <i>b</i>. A negative distance means the square is inside. Taking the smaller value gives the outline of the two shapes together. Inigo Quilez’s <a href="https://vgracianos.github.io/blog/smin/">polynomial smooth minimum</a> rounds out the join where the distances are close.</p>
    <div class="pond-math pond-double">
      <div>q = max(0, 1 − |a − b| / k)</div>
      <div>D = min(a, b) − kq² / 4</div>
    </div>
    <p>There’s a handy way to predict when the bridge will form. Halfway across a gap of width <i>g</i>, both distances are <i>g</i>/2. That makes <i>q</i> equal to one and <i>D</i> equal to <i>g</i>/2 − <i>k</i>/4. As soon as the gap drops below half the blend radius <i>k</i>, the midpoint counts as part of the bridge.</p>
    <figure class="pond-gap">
      <div class="pond-frames">
        <div><canvas width="528" height="272" aria-label="Smooth union of a flat bank and a rounded nose"></canvas><b>Fine sampling</b></div>
        <div><canvas width="33" height="17" aria-label="The same union at one sample per square"></canvas><b>Shore grid</b></div>
      </div>
      <label class="pond-controls">Gap <input type="range" min="0" max="6" step=".05" value="2.6" aria-label="Gap in shore cells"><output></output></label>
      ${cap('6b','A flat bank, a round nose and a blend radius of six cells. Try moving the gap just above and below three. The math is identical on both sides. The grid gets the last word.')}
    </figure>
    <p>In the actual pond, the calculation runs at the center of each square and only allows a bridge in a narrow strip along the shore. The tip borrows its color from the nearest land. As the neck thins, the markings on the fish come through.</p>

    ${heading('05','The trouble with 45 percent')}
    <p>Matching the pixels at the shore worked a little too well out in open water. A single square could swallow a fin. A forked tail could disappear altogether.</p>
    <p>At first the fine pixels were a quarter of a shore square wide. The koi were so easy to recognize that they’d lost some of their charm. I asked for the pixels to be 80 percent larger, a suspiciously precise number for a decision made by eye. That’s how a square ended up 0.25 × 1.8 = 0.45 of a cell wide.</p>
    <figure class="pond-proof">
      ${still('edge','A koi touching the bank. A fringe of overlapping gray rectangles runs down its left side toward the tail.')}
      <div class="pond-callout">What’s that smudge along the flank?</div>
      ${cap(7,'The screenshot that caught it. Follow the left edge of the fish from the bank down to the tail. See those thin gray slivers?')}
    </figure>
    <p>Say the big square is 20 units wide. The little ones are nine. Two fit, with two units left over. The third has to be cut in two. To smooth out the change in scale, the old renderer also mixed a little of the big square’s color into each small sample. That meant a perfectly good patch of open water could pick up some fish.</p>
    <figure>
      ${film('pixel comparison',[['blended.png','0.45 · blended'],['nested.png','0.50 · nested']],14)}
      ${cap(8,'A different pass along the bank, replayed in sync. At frame 15, follow the curve of the fish’s back. The old renderer (left) leaves a gray fringe. On the right, the same curve breaks into clean steps.')}
    </figure>
    <p>At 0.5, four small squares fit exactly inside a large one. No offcuts. If a cell is an odd number of screen pixels wide, the renderer rounds the midpoint once and lets both halves share that edge.</p>
    <p>But switching the entire fish from one size to the other would be quite a jolt. Instead, each square of river gets a permanent random-looking threshold. Toward the middle of the channel, a detail value rises and more squares qualify for subdivision.</p>
    <pre><code>const threshold = hash(column, row + 121)
const split = detail &gt; threshold * threshold

// At the point of contact, keep the bank whole.
const fine = split &amp;&amp; !bridge</code></pre>
    <p>For example, set the detail value to 0.25. Any threshold below 0.5 passes the test, so about half the eligible cells split. The fish can swim back tomorrow and find the same arrangement. Squares touching land stay whole.</p>
    <p>The first pass turned the koi into big blocks while they were still a fair way offshore. Squeezing the transition into a narrow strip made the fins pop back into focus the instant a fish left the bank. The version here splits the difference. Half the weight comes from a curve based on distance to land. The other half also takes the width of the channel into account.</p>

    ${heading('06','A ripple in two resolutions')}
    <p>Drop a coral square in the middle of the river. Now try one as close to shore as you can get. Pause while the ring is still spreading.</p>
    <figure class="pond-feed">
      <canvas width="980" height="530" aria-label="Interactive pond. Drop food in dark water or use the Feed button."></canvas>
      <div class="pond-tools">
        <button type="button" data-feed>Feed the koi</button>
        <button type="button" data-pause>Pause</button>
      </div>
      ${cap(9,'The river in the rebuilt portfolio. Click the water to feed the koi, or drag a short trail across the current.')}
    </figure>
    <p>For a while the food kept its old pixel size. Next to a small koi in midstream, a pellet was about the size of its head. The food now uses the same detail value as the fish. Each part of a ripple checks the grid as it goes, so a ring can be coarse on the side nearest land and fine on the other.</p>
    <p>For a while during the rebuild, the fish doubled as links. I’d go to feed one and end up in Practice. They’ve been relieved of their navigation duties.</p>

    ${heading('07','What happens when you click a title?')}
    <p>By now the two islands had given way to four titles. Research kept its name. Practice took in the work at SOM, Essays got a place of its own, and Tangents finally gave this post somewhere to live.</p>
    <p>There was one snag. In the first working prototype, the river vanished the moment you clicked anything worth reading. I missed it. Could the banks just move over and make room for the work?</p>
    <figure class="pond-navigation">
      ${film('navigation sequence',[['navigation.jpg','From the river through Essays to The Paved World']],6,25)}
      <div class="pond-stops"><button data-frame="0">River</button><button data-frame="12">Essays</button><button data-frame="24">The Paved World</button></div>
      ${cap(10,'Scrub from the homepage into Essays and on to The Paved World. Keep an eye on the upper bank as it turns into the left edge of the illustration.')}
    </figure>
    <p>The two distances from the beginning of this post come in handy again. Every square has a distance to each bank on the homepage, and another pair of distances to the edges of the illustration. During the move, each value slides from its starting point to its destination. The smaller of the two, plus a bit of scatter, determines whether the square is inside the opening.</p>
    <div class="pond-math">D = min(d₁, d₂) + 5ξ · 4s(1 − s)</div>
    <p>Here <i>s</i> runs from zero to one as the banks move. Each cell has its own fixed value of <i>ξ</i> between −½ and ½. The useful part is 4<i>s</i>(1 − <i>s</i>). It peaks halfway through and drops to zero at both ends. A few squares can get ahead of their neighbors on the way over, and every last one lands where it belongs.</p>
    <p>Click a project and the banks part again, this time traveling right off the screen. The preview and the article often show different crops of the same picture. To avoid a brief double exposure, each tile passes through the color of the paper on the way from one crop to the other. Back runs the whole thing in reverse.</p>

    ${heading('08','One square of water')}
    <p>Most of the pond is easier to judge in motion. The exception, for me, is the instant a fish lets go of the bank.</p>
    <p>There’s a surprisingly practical way to check it. Pick a square of water near the shore and try to feed the fish there. If the bank has stretched out and borrowed that square, it should refuse the pellet. A moment later the same spot should take food again.</p>
    <p>I kept coming back to frames 41 and 42. The white tip of the bank is still there in both. What finally makes the fish look free is one dark square of water.</p>

    <aside class="pond-notes">
      <h4>Notes on the studies</h4>
      <p>Figure 1 shows the original portfolio. Figure 2a pairs the two Pinterest references. Figure 7 is an early screenshot from the rebuild. The motion studies include replays and reconstructions. The two versions in Figure 8 run at matching timestamps in the same 1,210 × 1,208 window.</p>
      <p>The automated tests check that each koi disappears and reforms, the bank gives back the squares it borrows, and neither size of pixel gets painted over the other. They also check that the fish find their way home after feeding.</p>
      <p>The <a href="../concepts/river-ink.js">pond renderer</a> starts with a canvas one pixel per cell and enlarges it with <a href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled">image smoothing turned off</a>. The <a href="../concepts/river-print.js">navigation code</a> handles the moving banks.</p>
    </aside>
    <p class="pond-next"><a href="#river/tangents/swimming">← I · The koi that missed lunch</a></p>
    <div class="pond-end"><button data-page="return">${arrow} Back to ${section}</button><button data-page="home">Visit the pond ${arrow}</button></div>
  `;
  leaf.append(article);
  return pondFigures(article);
}

function pondFigures(article){
  const {player,stop}=studyPlayers();
  const gap=article.querySelector('.pond-gap input');
  gap.oninput=()=>{
    const distance=Number(gap.value);
    article.querySelector('.pond-gap output').textContent=distance.toFixed(2)+' cells';
    for(const diagram of article.querySelectorAll('.pond-gap canvas')){
      const g=diagram.getContext('2d'),unit=diagram.width/33;
      g.fillStyle='#21211e';
      g.fillRect(0,0,diagram.width,diagram.height);
      g.fillStyle='#e6e6e0';
      for(let row=0;row<diagram.height;row++){
        const a=(row+.5)/unit-3;
        // Symmetry gives a single interval per row. Fill it in one pass.
        for(let col=0;col<Math.ceil(diagram.width/2);col++){
          const b=Math.hypot((col+.5)/unit-16.5,a-distance-6)-6;
          const q=Math.max(0,1-Math.abs(a-b)/6);
          if(Math.min(a,b)-1.5*q*q<0){
            g.fillRect(col,row,diagram.width-2*col,1);
            break;
          }
        }
      }
    }
  };
  gap.oninput();
  const grids=article.querySelectorAll('[data-grid]');
  grids.forEach(button=>button.onclick=()=>{
    grids.forEach(other=>other.setAttribute('aria-pressed',String(button===other)));
    article.querySelector('.pond-poses').classList.toggle('whole',button.dataset.grid==='whole');
  });
  const trace=article.querySelector('[data-trace]');
  trace.onclick=()=>{
    const show=trace.getAttribute('aria-pressed')!=='true';
    trace.setAttribute('aria-pressed',String(show));
    trace.textContent=show?'Hide spine':'Show spine';
    article.querySelector('.pond-poses').classList.toggle('bare',!show);
  };
  const fields=article.querySelectorAll('.pond-fields>div');
  const switches=article.querySelectorAll('[data-field]');
  switches.forEach((button,index)=>button.onclick=()=>{
    switches.forEach((other,j)=>{
      other.setAttribute('aria-pressed',String(j===index));
      fields[j].hidden=j!==index;
    });
  });

  for(const film of article.querySelectorAll('.pond-film')){
    const frames=film.querySelectorAll('.pond-frame');
    const input=film.querySelector('input');
    const count=Number(film.dataset.count),cols=count===48?8:count===30?6:5,rows=count/cols;
    const output=film.querySelector('output');
    const samples=film.closest('figure').querySelectorAll('[data-frame]');
    let playhead=Number(input.value);
    function position(n){
      input.value=n;
      output.textContent=pad(n+1)+' / '+count;
      input.setAttribute('aria-valuetext','Frame '+(n+1)+' of '+count);
      for(const frame of frames){
        frame.style.backgroundPosition=(n%cols)*100/(cols-1)+'% '+Math.floor(n/cols)*100/(rows-1)+'%';
      }
      for(const sample of samples)sample.setAttribute('aria-pressed',String(Number(sample.dataset.frame)===n));
    }
    const button=film.querySelector('button');
    const crossing=film.closest('.pond-crossing')!==null;
    const playback=player(film,dt=>{
      if(playhead>=count-1)playhead=0;
      playhead+=dt*(crossing?15:count===48?9:7);
      const n=Math.floor(playhead);
      if(n!==Number(input.value))position(n);
      if(n===count-1)playback.run(false);
    },button,button.getAttribute('aria-label').slice(5));
    function seek(n){
      playback.run(false);
      playhead=n;
      position(n);
    }
    input.oninput=()=>seek(Number(input.value));
    for(const sample of samples)sample.onclick=()=>{
      seek(Number(sample.dataset.frame));
      if(film.getBoundingClientRect().top<0)
        film.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
    };
    position(playhead);
    playhead=0;
  }
  const canvas=article.querySelector('.pond-feed canvas');
  const river=pixelRiver(canvas);
  let t=3.4;
  function draw(dt){t+=dt;river.paint(t)}
  const resize=new ResizeObserver(()=>{
    river.resize(devicePixelRatio);
    draw(0);
  });
  resize.observe(canvas);
  const live=player(canvas,draw,article.querySelector('[data-pause]'),'live pond',!reduced.matches);
  function feed(x,y){
    if(river.feed(x,y)){
      draw(0);
      if(!reduced.matches)live.run(true);
    }
  }
  article.querySelector('[data-feed]').onclick=()=>feed(canvas.clientWidth*.5,canvas.clientHeight*.65);
  let start;
  function point(e){
    const box=canvas.getBoundingClientRect();
    return {x:e.clientX-box.left,y:e.clientY-box.top};
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const p=point(e);
    if(!river.inWater(p.x,p.y))return;
    canvas.setPointerCapture(e.pointerId);
    start=p;
    feed(p.x,p.y);
  };
  canvas.onpointermove=e=>{
    const p=point(e);
    canvas.style.cursor=river.inWater(p.x,p.y)?'crosshair':'default';
    if(!start||!canvas.hasPointerCapture(e.pointerId))return;
    if(Math.hypot(p.x-start.x,p.y-start.y)<river.spacing)return;
    start=p;
    feed(p.x,p.y);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{start=null};
  return ()=>{
    stop();
    resize.disconnect();
  };
}

function studyPlayers(){
  const controller=new AbortController();
  const {signal}=controller;
  // Each pair shares a playhead. Stop drawing as soon as the reader
  // scrolls the figure out of view or switches tabs.
  const players=new Map();
  const observer=new IntersectionObserver(entries=>{
    for(const item of entries)players.get(item.target)?.visible(item.isIntersecting);
  });
  function player(element,paint,button,label,playing=false){
    let frame=0,onscreen=false,stamp;
    function tick(now){
      frame=0;
      if(!playing||!onscreen||signal.aborted||document.hidden)return;
      if(stamp==null)stamp=now;
      if(now-stamp>=32){
        paint(Math.min(100,now-stamp)/1000);
        stamp=now;
      }
      if(playing)frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      stamp=null;
      button.textContent=playing?'Pause':'Play';
      button.setAttribute('aria-label',button.textContent+' '+label);
      if(playing&&onscreen&&!document.hidden&&!signal.aborted)frame=requestAnimationFrame(tick);
    }
    function run(value){playing=value;sync()}
    const api={run,visible:value=>{onscreen=value;sync()}};
    players.set(element,api);
    button.onclick=()=>run(!playing);
    observer.observe(element);
    document.addEventListener('visibilitychange',sync,{signal});
    reduced.addEventListener('change',()=>{if(reduced.matches)run(false)},{signal});
    sync();
    return api;
  }
  function stop(){
    controller.abort();
    observer.disconnect();
    for(const p of players.values())p.run(false);
  }
  return {player,stop,signal};
}
