// Headline-size g and its six heat sources from the essay's type study.
const burningStory={id:'burning-story',slug:'burning-type',group:3,year:2026,image:'glyph.png',
  name:'The fine print caught fire',caption:'For a day in September, the small print on my website was fireproof.'};

function mountBurningStory(article){
  const controls=(label,max,value)=>`<div class="pond-controls">
    <button type="button"></button>
    <input type="range" min="0" max="${max}" value="${value}" aria-label="${label}"><output></output>
  </div>`;
  const caption=(n,text)=>`<figcaption><i>Fig. ${n}</i><span>${text}</span></figcaption>`;
  article.classList.add('pond-story', 'burn-story');
  article.insertAdjacentHTML('beforeend',`
    <p class="article-lead">On September 7 I fixed a small problem with my website. The fine print wouldn’t catch fire.</p>
    <p>The headline went up beautifully. Run the mouse across “The reasoning behind the building” and the letters would turn gold. Linger over a word and a hole would open in the roll of parchment behind it.</p>
    <p>A little way down the same sheet I’d written a few lines about what I do for a living. I could hold the mouse over that paragraph all afternoon. The letters lit up just the same.</p>
    <p>The only way to burn my bio was to set fire to the headline and wait.</p>

    <figure class="pond-portal" data-interactive>
      <div class="burn-window">
        <iframe title="Glowing type over a moving roll of parchment" scrolling="no" tabindex="-1" loading="lazy" src="../concepts/parchment-roll.html"></iframe>
      </div>
      <figcaption><i>Fig. 1</i><span>Come in from below. Sweep across “computation,” then come back and linger on it. Once you see the first brown mark, move the pointer away. Watch what happens to the letters and to the fine lines behind them.</span></figcaption>
    </figure>

    <h3>How hot is gold?</h3>
    <p>Run the pointer along a line and stop halfway. For a moment you can tell which way you came. The letters brighten quickly and give up the light rather slowly. Hold still and the pool of gold goes on widening and narrowing, once every 3.4 seconds.</p>
    <p>Each letter has a brightness between zero and one. I use that number to mix the ink toward gold and draw a soft gold shadow around it. Then I pass the very same number, along with the position of the letter, to the sheet behind it.</p>
    <p>How much of that gold can I get away with? I’ve taken one word out of the paragraph and put a meter under the <em>u</em>.</p>
    <figure class="burn-plate glow-study" data-interactive>
      <div class="pond-tools" role="group" aria-label="Width of the glow">
        <button data-mode="150" aria-pressed="false">Narrow glow</button>
        <button data-mode="300" aria-pressed="true">Wide glow</button>
        <span class="study-tail">Under the <em>u</em></span>
      </div>
      <div class="glow-plot">
        <canvas width="1600" height="800" aria-label="Drag the light across computation. The gold curve shows brightness and the red curve shows heat input. Both readings follow the underlined u."></canvas>
        <span class="glow-label">Brightness <output data-light></output></span>
        <span class="glow-label">Heat input <output data-input></output></span>
      </div>
      ${controls('Position of the light across the word',1000,500)}
      <div class="pond-stops">
        <button data-brightness="0.55">Cutoff · 0.55</button>
        <button data-brightness="0.60">0.60</button>
        <button data-brightness="0.90">0.90</button>
        <button data-brightness="1">Full light</button>
      </div>
      ${caption(2,'Follow the guide down from the u. At 0.55 the letter is already gold. How much heat is it giving off? Drag the gold square across the word or press Play.')}
    </figure>
    <p>None. The little red mark is still sitting on the floor. Only the part of the brightness above 0.55 counts. I divide that part by the 0.45 that’s left and square the result.</p>
    <p>Try 0.60, then 0.90. The brightness of the <em>u</em> goes up by half. Its heat input goes from 1.23 to 60.49 percent of what it could supply at full brightness. The excess above the cutoff went from 0.05 to 0.35. Seven times as much, squared.</p>
    <div class="pond-math">Heat at 0.90 / Heat at 0.60 = (0.35 / 0.05)² = 49</div>
    <p>Go back to 0.60 with the wide glow. Switch to <em>Narrow glow</em>. The little gold square hasn’t moved. There’s still light on the word, but the <em>u</em> has stopped supplying heat. A letter can do that well before it stops glowing.</p>
    <p>My mistake in September was to ask for the brightness of every letter when I drew the glow, and only the ones in the headline when I went looking for heat. I put the paragraph on the list. Now I had a hundred little sources of heat where I’d had none.</p>
    <p>It got warm.</p>

    <h3>A hundred matches</h3>
    <p>Imagine lighting a hundred matches. Hold all the heads together and you’ve got a rather alarming object in your hand. Lay them out an inch apart and the first match has very little to contribute to the last one.</p>
    <p>I’d been counting matches.</p>
    <p>Behind each large letter I picked out six spots to heat. Each spot could warm a little patch of the sheet. Where the patches overlapped, the heat added up. To keep a long word from going up too quickly, I turned down the strength of each spot as their number grew.</p>
    <p>With a hundred spots the old rule gave each one about half strength. Heat goes up with the square of that number.</p>
    <div class="pond-math">Strength = √(24 / 100) ≈ 0.49<br>Heat = 0.49² ≈ 0.24</div>
    <p>Each match was down to a quarter of its heat before I’d even looked at where the others were. A paragraph has ample room to spread a hundred matches out.</p>
    <p>The roll keeps a grid of 96 by 64 squares. Now I add up what lands in each square first. If the hottest one gets too much, I turn the whole field down by the same proportion. Otherwise I leave it alone.</p>
    <figure class="burn-plate match-study" data-interactive>
      <div class="pond-tools" role="group" aria-label="Spacing of a hundred heat sources">
        <button data-mode="1" aria-pressed="true">Close together</button>
        <button data-mode="3" aria-pressed="false">Spread out</button>
        <button class="study-tail" data-points aria-pressed="true">Hide points</button>
      </div>
      <div class="match-pair">
        <div><i>Count the matches</i><canvas width="680" height="680" aria-label="Heat after reducing every source according to the number of matches."></canvas><output></output></div>
        <div><i>Measure the heat</i><canvas width="680" height="680" aria-label="Heat after limiting the hottest square on the paper."></canvas><output></output></div>
      </div>
      ${controls('Time in the hundred-match comparison',90,30)}
      <div class="pond-stops"><button data-seek="30">Light off · 0.50 s</button><button data-seek="60">One second</button></div>
      ${caption('3a','A hundred identical points of light, held for half a second. The number under each drawing is the hottest square. Switch the spacing without touching the clock. Amber is warm, red has caught and cream has burned through.')}
    </figure>
    <p>Start with the matches close together. At half a second the old rule gets the hottest square to 0.226. It needs 0.22 to catch. Just made it.</p>
    <p>Spread them out. The old rule still counts a hundred and makes exactly the same deduction. The hottest square gets to 0.096. Now go to one second. On the left you can hide the points and lose the whole drawing. On the right the matches have been out for half a second and the fire is getting bigger.</p>
    <p>That still leaves a fairly basic question. How many matches does it take to light a <em>g</em>?</p>
    <figure class="burn-plate glyph-study" data-interactive>
      <div class="pond-tools" role="group" aria-label="Letter to sample">
        <button data-mode="g" aria-pressed="true">g</button>
        <button data-mode="i" aria-pressed="false">i</button>
        <button data-mode="m" aria-pressed="false">m</button>
        <output class="study-tail"></output>
      </div>
      <div class="match-pair">
        <div><i>Light on the letter</i><canvas width="640" height="640" aria-label="A type specimen with its sampling box and heat sources in red."></canvas></div>
        <div><i>Heat on the sheet</i><canvas width="640" height="640" aria-label="The first step of heat calculated from the letter at left. Dots mark paper cell centers."></canvas></div>
      </div>
      ${controls('Type size in pixels',86,86)}
      <div class="pond-stops"><button data-seek="15">Fine print · 15 px</button><button data-seek="86">Headline · 86 px</button></div>
      ${caption('3b','The red spots on the left are the matches. The dots on the right are the centers of the paper squares. Switch from m to i at headline size, then take the i down to 15 pixels.')}
    </figure>
    <p>At headline size I can get six points on the <em>g</em>. Some of them miss the ink altogether. I’ve taken the middle 70 percent of the letter’s width and just under half the height of its line as a quick estimate of where the ink is. The <em>i</em> gives the game away. I’ve left the dot off.</p>
    <p>Each point warms a little oval. As the type gets smaller, the ovals start landing on top of one another. At 15 pixels, one point will do. I can put the other five back in the box.</p>

    <h3>One more sixtieth</h3>
    <p>Here’s one match. I’ve taken a small patch of the roll, made the grain even and put one bright spot in the middle. I’m going to take it away after nine sixtieths of a second. Then I’ll do it again and let it stay for ten.</p>
    <figure class="heat-study" data-interactive>
      <div class="pond-tools" role="group" aria-label="Time the spot stays lit">
        <span>Light for</span>
        <button data-exposure="9" aria-pressed="false">9 steps</button>
        <button data-exposure="10" aria-pressed="true">10 steps</button>
        <span class="heat-phase"></span>
      </div>
      <div class="heat-sheet">
        <table aria-label="Heat in each square of the paper"><tbody></tbody></table>
        <div class="heat-key"><span>0 · Cold</span><span>Warm</span><span>0.22 · Kindled</span><span>1 · Gone</span></div>
      </div>
      <div class="pond-controls">
        <button type="button" data-play></button>
        <input type="range" aria-label="Simulation step" min="0" max="150" value="100">
        <output></output>
      </div>
      <div class="pond-stops"><button data-jump="10">Step 10</button><button data-jump="45">Step 45</button><button data-jump="100">Step 100</button></div>
      ${caption(4,'The outlined square is where I held the match. Stop at step 10 and switch between the two exposures. Then try the same thing at step 45. The numbers give heat on the roll’s own scale, from cold paper at 0 to a hole at 1.')}
    </figure>
    <p>At step nine the two sheets are identical. The middle square reads 0.202. It needs 0.22 to keep itself going.</p>
    <p>Watch that square for one more step. Take the match away and the number drops to 0.193. Leave it there and the number climbs to 0.224. Four thousandths over the line. I can take the match away now, too.</p>
    <p>Where does the next bit of heat come from? At step 11 the middle square adds 0.010 of its own. It also warms all eight neighbors, giving a little more to the four that share a side.</p>
    <p>Follow the square just to the right. At step 10 it reads 0.069. At step 45 it reads 0.224. There’s that number again. I haven’t moved the match over. The paper has lit the paper.</p>
    <p>At step 100 the middle is gone. A square can still give off heat for a second after it burns through. In the shorter exposure, by this time you’d have a hard time telling me where I’d held the match.</p>

    <h3>A moving contour map</h3>
    <p>There are two kinds of ink on the roll. A fire is a good way to tell them apart.</p>
    <p>Leave the pointer outside the picture for a moment. Pick one of the faint lines curling around my name and follow it. The ends of the roll wind and unwind a little out of step with one another. There’s a draught across the middle. Neither quite accounts for what the line is doing. Every so often a loop pinches shut and disappears.</p>
    <p>On a site plan I can draw a contour by joining all the points at the same elevation. Raise the water in a valley and the shoreline draws one for me. Keep raising it and a hill becomes an island, then a smaller island, then a point.</p>
    <figure class="burn-plate terrain-study" data-interactive>
      <div class="pond-tools" role="group" aria-label="Motion of the contour field">
        <button data-mode="slide" aria-pressed="false">Slide only</button>
        <button data-mode="flow" aria-pressed="true">Slide and slice</button>
        <button class="study-tail" data-relief aria-pressed="true">Hide relief</button>
      </div>
      <canvas width="1440" height="940" aria-label="A contour plan cut by a movable horizontal line. Below it a section shows the height of the land along the cut. Coral dots locate the crossings at half height."></canvas>
      ${controls('Time in the moving contour map',240,0)}
      <div class="pond-controls"><label for="burn-cut">Section</label><input id="burn-cut" type="range" min="5" max="95" value="40"><output></output></div>
      <div class="pond-stops"><button data-section="0">Original cut · 0 s</button><button data-section="240">Same cut · 12 s</button></div>
      ${caption(5,'Drag the cut across the plan. Follow a coral dot straight down to the section. Each time the ground crosses the waterline below, the cut crosses a shoreline above.')}
    </figure>
    <p>Here I keep the water levels fixed and move the land. I give every point on the sheet a height by taking a slice through a block of three-dimensional noise. A second, finer pattern puts the little bends in the larger ones. I draw a hairline wherever the height crosses a multiple of one sixth. In Figure 5 I’ve picked out the third of those lines in red.</p>
    <p>Press <em>Original cut</em>. Switch between the two motions and nothing happens. They start on the same drawing. Now jump to 12 seconds and try that switch again. Imagine walking from A to A′.</p>
    <p>On my first walk, with <em>Slide only</em>, I start ankle deep in water. I’m on dry land almost immediately and I can walk the rest of the way to A′. With <em>Slide and slice</em> I start on dry land and cross the shoreline four times. I’d have put the bridge in quite the wrong place.</p>
    <p><em>Slide only</em> pulls a finished map under the cut. In <em>Slide and slice</em> I go just as far sideways and a little deeper into the block. The hill that made a particular loop may be lower there, or have two summits. A little island can disappear without ever reaching the edge of the page.</p>
    <h3>Which clock runs backwards?</h3>
    <p>Let a letter burn a hole across one of those lines. The line stops at the scorched edge. I draw it as part of the paper, so it browns, chars and goes with the sheet. The letter that started the fire is still there, perfectly legible over the hole.</p>
    <p>Let the sheet go altogether. There’s a pause of a little over a second, just long enough to see the headline, my name and the paragraph hanging in the air.</p>
    <p>Each square remembers when it burned through. I run that clock backwards at 4.4 times the speed, so the last part to go is the first to come back. If you started at “computation,” that word will be among the last to get its paper back.</p>
    <figure class="burn-plate clock-study" data-interactive>
      <div class="pond-tools" role="group" aria-label="What to rewind">
        <button data-mode="both" aria-pressed="false">Rewind both</button>
        <button data-mode="paper" aria-pressed="true">Paper only</button>
        <button class="study-tail" data-trace aria-pressed="false">Trace first frame</button>
      </div>
      <canvas width="1440" height="680" aria-label="A single hole spreads through the moving contour map beneath the glowing word ink. A trace compares the original contours with the returned ones."></canvas>
      <div class="burn-readings"><span>Paper <output data-sheet></output></span><span>Contours <output data-time></output></span></div>
      ${controls('Time through the burn and return',1000,0)}
      <div class="pond-stops"><button data-stage="first">Start</button><button data-stage="hole">Burn</button><button data-stage="empty">Bare type</button><button data-stage="end">Return</button></div>
      ${caption(6,'Turn on the trace and jump to Return. Switch between the two ways of bringing the paper back. The fine red lines mark where the contours began.')}
    </figure>
    <p>Pick a bend near the dot of the <em>i</em>. With <em>Rewind both</em> the new line fits the tracing so well it’s hard to see that there are two of them. Switch to <em>Paper only</em> and the tracing comes loose.</p>
    <p>That’s the one I kept. While the paper was gone, the hills kept moving. You get the same sentence back, on a slightly different map.</p>
    <aside class="article-notes">
      <h4>Notes on the roll</h4>
      <p>Figure 1 uses the original <a href="../src/text-rippling.js">letter glow</a> and <a href="../parchment.js">parchment</a>. Figure 2 lets the glow settle at each position. The red curve gives the heat input before neighboring letters contribute and before the limit on the hottest square.</p>
      <p>Figures 3 and 4 use even grain and 60 steps a second. The hundred points have a brightness of 0.775 and sit one or three squares apart. Figure 3b uses a 437 by 700 pixel reference sheet. The single point in Figure 4 is at full brightness. The two timed heat studies run at quarter speed.</p>
      <p>Figures 5 and 6 use the roll’s contour calculation on a flat sheet. I’ve darkened the lines to make them easier to follow. In the <a href="../concepts/burn-studies.js">last study</a> the whole word lights up at once. The paper catches at one point beneath it. Both replays use the same record of the fire.</p>
    </aside>`);
  const controller=new AbortController();
  const frame=article.querySelector('iframe');
  const crop=new ResizeObserver(([{target:hero}])=>{
    const {top,height}=hero.getBoundingClientRect();
    // Trim equal margins above and below, leaving space for the curls to tilt.
    const margin=height*.13;
    frame.style.top=-(top+margin)+'px';
    frame.parentElement.style.height=(height-2*margin)+'px';
  });
  frame.onload=()=>{
    const hero=frame.contentDocument?.querySelector('main');
    if(hero&&!controller.signal.aborted)crop.observe(hero);
  };
  // Do not let a jump to a later figure accept an input before its
  // event handlers and first frame are ready.
  article.querySelectorAll('.burn-plate button,.burn-plate input').forEach(el=>el.disabled=true);
  // The contour studies load only as they approach the viewport.
  for(const button of article.querySelectorAll('.pond-controls button')){
    setPlaybackAction(button,'Play',button.nextElementSibling.getAttribute('aria-label'));
  }
  const study=article.querySelector('.heat-study');
  const players=studyPlayers();
  import('../concepts/burn-studies.js').then(({mountStudies,createHeatField})=>{
    if(controller.signal.aborted)return;
    heatMap(study,createHeatField,controller.signal);
    mountStudies(article,players);
  },()=>{
    study.querySelector('.heat-sheet').textContent='The heat map couldn’t load. Reload the page to try again.';
    study.querySelectorAll('input,button').forEach(control=>control.disabled=true);
  });
  return ()=>{controller.abort();crop.disconnect();players.stop()};
}

// Read only a window of each frame. The roll stands on end, so its v
// coordinate runs left across the page and u runs up.
function heatMap(figure,createHeatField,signal){
  const slider=figure.querySelector('input');
  const clock=figure.querySelector('output');
  const phase=figure.querySelector('.heat-phase');
  const play=figure.querySelector('[data-play]');
  const choices=figure.querySelectorAll('[data-exposure]');
  const body=figure.querySelector('tbody');
  const cells=[];
  for(let y=-4;y<=4;y++){
    const row=body.insertRow();
    for(let x=-5;x<=5;x++){
      const el=row.insertCell();
      if(!x&&!y)el.className='heat-center';
      cells.push({el,x,y});
    }
  }

  // Fix the paper's flammability at 1 and change only the exposure.
  function trial(duration){
    const {width,height,heat,stepHeat,ignite}=createHeatField(()=>.5);
    const i=width/2,j=height/2;
    const source=[{u:(i+.5)/width,v:(j+.5)/height,w:1}];
    const indices=cells.map(({x,y})=>(j-x)*width+i-y);
    const frames=[];
    for(let n=0;n<=Number(slider.max);n++){
      if(n)stepHeat(1/60,n<=duration?source:[],n/60);
      frames.push(indices.map(k=>heat[k]));
    }
    return {frames,ignite};
  }

  const runs=new Map();
  let exposure=10,timer=0,initial=true;
  function show(n){
    if(!runs.has(exposure))runs.set(exposure,trial(exposure));
    const {frames,ignite}=runs.get(exposure);
    slider.value=n;
    slider.setAttribute('aria-valuetext','Step '+n+' of '+slider.max);
    clock.value='Step '+n;
    phase.textContent=n===0?'Before lighting':n<=exposure?'Light on':'Light off';
    frames[n].forEach((v,k)=>{
      const {el}=cells[k];
      const value=v===0?'0':v.toFixed(3);
      const state=v===0?'cold':v===1?'gone':v<ignite?'warm':'lit';
      if(el.textContent===value&&el.dataset.state===state)return;
      el.textContent=value;
      el.dataset.state=state;
      el.style.setProperty('--heat',v);
    });
  }
  function pause(){
    clearInterval(timer);
    timer=0;
    setPlaybackAction(play,'Play',slider.getAttribute('aria-label'));
  }
  function jump(n){initial=false;pause();show(n)}
  for(const button of choices)button.onclick=()=>{
    exposure=Number(button.dataset.exposure);
    for(const choice of choices)choice.setAttribute('aria-pressed',String(choice===button));
    show(Number(slider.value));
  };
  for(const b of figure.querySelectorAll('[data-jump]'))b.onclick=()=>jump(Number(b.dataset.jump));
  slider.oninput=()=>jump(Number(slider.value));
  play.onclick=()=>{
    if(timer)return pause();
    if(initial||slider.value===slider.max)show(0);
    initial=false;
    setPlaybackAction(play,'Pause',slider.getAttribute('aria-label'));
    timer=setInterval(()=>{
      show(Number(slider.value)+1);
      if(slider.value===slider.max)pause();
    },1000/15);
  };
  const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause()});
  observer.observe(figure);
  signal.addEventListener('abort',()=>{pause();observer.disconnect()});
  show(Number(slider.value));
}
