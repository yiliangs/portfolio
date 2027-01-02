// Synthetic fixtures from yiliangs/claude-memento@2c7ce3e, examples/graph.
// Preserve the example index's newest-first order.
const mementoLessons={
  logout:{title:'Stale account label',keywords:["workspace","logout"],
    wall:'The old display name survived logout until navigation.',fix:'Clear the client profile when the active workspace changes.'},
  workers:{title:'Idle workers',keywords:["job queue","prefetch"],
    wall:'The queue stalled while several workers had spare capacity.',fix:'Lower the prefetch limit to distribute pending tasks.'},
  webhook:{title:'Repeated notification',keywords:["webhook","redelivery","email"],
    wall:'A redelivered event triggered a second email.',fix:'Persist the delivery ID before dispatching the notification.'},
  billing:{title:'Repeated debit',keywords:["payment","network timeout","retry"],
    wall:'A network timeout caused a payment retry after the first charge succeeded.',fix:'Deduplicate the payment by its original operation ID.'},
  export:{title:'Duplicate export',keywords:["export","job queue","double click"],
    wall:'A double click submitted the same job twice.',fix:'Reuse one request ID for every submission of the same job.'},
  tiles:{title:'Tiles retained on disk',keywords:["eviction","disk quota"],
    wall:'The disk filled with old tiles during a long sequence.',fix:'Expire old tiles by age and enforce a disk quota.'},
  memory:{title:'GPU memory spikes',keywords:["render cache","eviction","gpu memory"],
    wall:'High resolution tiles pushed memory above the device limit.',fix:'Evict old frames when the render cache reaches its byte limit.'},
  solver:{title:'Outdated solver result',keywords:["tolerance","geometry","memoization"],
    wall:'A tolerance change returned an earlier solution for identical geometry.',fix:'Add tolerance to the memoization signature and compare two runs.'},
  avatar:{title:'Wrong avatar',keywords:["workspace","thumbnail","account switch"],
    wall:'After an account switch, the thumbnail belonged to the last workspace.',fix:'Include the workspace ID in the thumbnail lookup. Two accounts shared a filename.'},
  preview:{title:'Stale preview',keywords:["seed","render cache","preview"],
    wall:'Changing the seed kept showing the previous frame.',fix:'Include the seed in the render cache key. A hard refresh left the server entry untouched.'}
};

// Editorial expansions of the synthetic lessons for the article. Keep these
// separate from the index fields used by mementoPaths. The preview example
// also draws on examples/preview.jsonl and examples/assessment.json.
const mementoReports={
  preview:{
    observation:'Changing the seed left the preview unchanged. Even a hard reload brought back the frame from the previous seed.',
    diagnosis:'The server used the same cache key for both seeds. The browser did request the image again, but the lookup ignored the seed and returned the picture already on file.',
    fix:'Include the seed in the render cache key. Use that same key when saving the frame and when looking it up.',
    verification:'The two-seed regression test returned distinct frames after the change.',
    check:'Hold the scene constant. Render seed 17, then 93, then 17 again. The first two requests should use different keys. The last should reuse the first frame.',
    revisit:'The sampler is still an open question. Change only the sampler and check whether that changes the expected image.'
  },
  memory:{
    observation:'High-resolution tiles pushed GPU memory above the device limit. The useful measurement is how much memory remains occupied between frames.',
    diagnosis:'A cache that retains old frames can crowd out the next tile. Counting frames hides the problem because a single high-resolution frame can take up as much space as several smaller ones.',
    verification:'Render a sequence longer than the cache can hold. Watch the bytes retained by the cache as old frames leave it.',
    check:'Mix small and large frames. Once adding a frame would exceed the budget, check that eviction frees enough space before the allocation.',
    revisit:'If one tile alone exceeds the available memory, even an empty cache cannot accommodate it. Check the tile size separately.'
  },
  avatar:{
    observation:'After an account switch, the profile picture still belonged to the previous workspace. Two accounts had uploaded images with the same filename.',
    diagnosis:'The thumbnail service identified the image by filename alone. A lookup for avatar.png in the second workspace could therefore return the first workspace’s picture.',
    fix:'Include the workspace ID in the thumbnail lookup. Save each thumbnail under its workspace and filename so the two images can coexist.',
    verification:'Give two workspaces visibly different images with the same name. Switch between them and check the actual image after each switch.',
    check:'Open East, then West, then East again without clearing the cache. Expect the East image, the West image and the original East image in that order.',
    revisit:'If the wrong picture persists with distinct keys, inspect the workspace ID sent by the page before changing the cache again.'
  },
  solver:{
    observation:'Tightening the tolerance returned the old solution. The geometry stayed fixed between runs.',
    diagnosis:'The solver keyed its lookup by shape alone. It could reuse a result accepted under a looser limit without testing the tighter one.',
    verification:'Compare a cached run at the tighter tolerance against a fresh solve at that tolerance. Check the residual as well as the returned geometry.',
    check:'Use a case where the first result misses its target by 0.5 mm. It passes a 1 mm limit and fails a 0.1 mm limit. The tighter request must trigger a new check.',
    revisit:'Two correct solves can produce identical geometry. Inspect the keys and the error limit before treating equal output as a cache hit.'
  },
  logout:{
    observation:'The previous display name remained on screen after logout. Navigating to a different page finally cleared it.',
    diagnosis:'The interface held on to the previous profile across a change of workspace. Navigation happened to refresh that state later, leaving the old label visible in the meantime.',
    verification:'Sign out while staying on the current page. Check that the old name disappears before the next profile finishes loading.',
    check:'Delay the next profile response. Switch from account A to B and inspect the label during the delay as well as after the response.',
    revisit:'If a late response restores the old name, check which account owns the response before applying it.'
  },
  tiles:{
    observation:'Old tiles accumulated on disk over a long sequence. The storage problem appeared as the sequence grew, even after the renderer moved on to newer frames.',
    diagnosis:'Cached tiles outlived the work that needed them. Age alone cannot bound disk usage when new tiles arrive faster than old ones expire.',
    verification:'Run beyond the configured storage limit. Check both total bytes on disk and the age of the oldest retained tiles.',
    check:'First age a few tiles past the expiry time. Then write enough fresh tiles to exceed the quota. Confirm that each limit works independently.',
    revisit:'Check that an evicted tile can be regenerated. Keep source data and irreplaceable outputs outside this cleanup policy.'
  },
  workers:{
    observation:'Several workers had time to spare while jobs waited. The queue looked stalled even though the system had capacity.',
    diagnosis:'A busy worker can reserve more tasks than it can start. Those jobs then wait behind its current task while idle workers have nothing available to claim.',
    verification:'Run the same mix of long and short jobs before and after the change. Compare waiting times and the number of tasks each worker reserves.',
    check:'Start one long job followed by several short ones. Check that a free worker can take the short jobs while the first worker is still busy.',
    revisit:'An empty queue with no reserved tasks points elsewhere. Check whether the producer submitted the work.'
  },
  export:{
    observation:'A double click submitted the same export twice. From the user’s perspective there was one request for a file.',
    diagnosis:'If each click creates a fresh request ID, the queue sees two independent jobs. The worker has no way to tell the second submission repeats the first.',
    verification:'Submit the same request twice and check the queue and output directory. Then start a separate export and confirm it still runs.',
    check:'In a test queue, send the same ID twice before the first job completes. Expect one job. Submit the same settings under a new ID and expect a second job.',
    revisit:'Disabling the button can hide a double click. It leaves retries from a different client untested.'
  },
  billing:{
    observation:'The first charge succeeded, but a timeout prevented the client from seeing the response. The client retried the payment.',
    diagnosis:'The client cannot infer the outcome from a timeout. If the retry gets a new identity, the payment service can interpret it as another purchase.',
    verification:'In a simulator, drop the response after the first operation succeeds. Retry with the original ID and check that the ledger contains one debit.',
    check:'Use a mock ledger. Preserve the completed operation, discard its reply and repeat the request. The retry should retrieve the original outcome.',
    revisit:'Two intentional purchases may have identical amounts. The operation ID must distinguish them.'
  },
  webhook:{
    observation:'A repeated delivery of the same event triggered a second email. Both deliveries represented one notification.',
    diagnosis:'A delivery can arrive again when the sender misses an acknowledgment. Without a durable record of the delivery ID, the handler can repeat the side effect.',
    verification:'Replay the event against a fake mail sink. Check that it contains one notification, including after a handler restart.',
    check:'Give the test handler two copies of the same delivery ID, then a distinct ID. Expect two notifications in the sink, one for each unique event.',
    revisit:'Also test interruption between recording and dispatch. A duplicate check alone cannot recover a notification that was never sent.'
  }
};

const mementoEdges=[
  ['preview','avatar','same_failure'],
  ['avatar','solver','same_failure'],
  ['avatar','logout','shared_constraint'],
  ['export','billing','same_failure'],
  ['billing','webhook','transfers_to']
];

// These three startup terms each return two direct matches. Each linked
// result has one route from those matches within two hops in this fixture.
function mementoPaths(term,mode){
  const rows=Object.entries(mementoLessons);
  const hits=rows.filter(([,lesson])=>lesson.keywords.includes(term));
  const paths=new Map(hits.map(([id])=>[id,[id]]));
  if(mode==='keywords'){
    for(const [id,lesson] of rows){
      const hit=hits.find(([,source])=>source.keywords.some(k=>lesson.keywords.includes(k)));
      if(hit&&!paths.has(id))paths.set(id,[hit[0],id]);
    }
  }
  const hops=mode==='two'?2:mode==='one'?1:0;
  for(let i=0;i<hops;i++){
    for(const [id,path] of [...paths]){
      for(const [a,b,type] of mementoEdges){
        if(id!==a&&(id!==b||type==='transfers_to'))continue;
        const other=id===a?b:a;
        if(!paths.has(other))paths.set(other,[...path,other]);
      }
    }
  }
  return paths;
}

function mementoGraphFigure(){
  return `<figure class="kr-figure mm-graph" data-interactive>
    <figcaption><i>Fig. 2</i> One keyword, two different bugs</figcaption>
    <p class="mm-task" aria-live="polite"></p>
    <div class="mm-stack">
      <div class="mm-level mm-topics">
        <div class="mm-heading"><span>01</span> Keywords <i>Where to look</i></div>
        <div role="group" aria-label="Choose a startup keyword" class="mm-terms">
          <button>render cache</button><button>job queue</button><button>eviction</button>
        </div>
      </div>
      <div class="mm-level mm-index">
        <div class="mm-heading"><span>02</span> Index<i>Compare symptoms</i><span class="mm-slot" aria-hidden="true"></span>
          <select aria-label="How to expand the index search">
            <option value="direct">Direct matches</option>
            <option value="keywords">Shared keywords</option>
            <option value="one">Follow one link</option>
            <option value="two">Follow two links</option>
          </select>
        </div>
        <div class="mm-results" role="group" aria-label="Choose an index entry to open its report"></div>
      </div>
      <div class="mm-level mm-report">
        <div class="mm-heading"><span>03</span> Report<span class="mm-slot" aria-hidden="true"></span><i class="mm-counter"></i></div>
        <div class="mm-page" aria-live="polite"></div>
      </div>
    </div>
    <p class="kr-note">These worked examples expand the demo’s short reports. Choose “Follow two links” to find related bugs.</p>
  </figure>`;
}

function bindMementoGraph(article){
  const figure=article.querySelector('.mm-graph');
  const topics=figure.querySelectorAll('.mm-terms button');
  const mode=figure.querySelector('select');
  const index=figure.querySelector('.mm-results');
  const page=figure.querySelector('.mm-page');
  const counter=figure.querySelector('.mm-counter');
  const opened=new Set();
  const examples={
    'render cache':{prompt:'You changed the seed, but the picture stayed the same.',direct:'preview',one:'avatar',two:'solver'},
    'job queue':{prompt:'You clicked Export twice and got two copies of the same file.',direct:'export',one:'billing',two:'webhook'},
    eviction:{prompt:'A long render filled your disk with old tiles.',direct:'tiles'}
  };
  let query,paths;
  const stack=figure.querySelector('.mm-stack');
  const lines=document.createElementNS('http://www.w3.org/2000/svg','svg');
  lines.setAttribute('class','mm-links');
  lines.setAttribute('aria-hidden','true');
  stack.prepend(lines);
  const observer=new ResizeObserver(draw);
  for(const level of stack.querySelectorAll('.mm-level'))observer.observe(level);
  let lastDrawing;
  function draw(){
    const box=stack.getBoundingClientRect();
    if(!box.width)return;
    const term=figure.querySelector('.mm-terms [aria-pressed=true]');
    const selected=index.querySelector('[aria-pressed=true]');
    const point=(el,bottom)=>{
      const r=el.getBoundingClientRect();
      return [r.left+r.width/2-box.left,(bottom?r.bottom:r.top)-box.top];
    };
    // On phones the headings are above the data. Route through the space
    // between the layer name and its controls, keeping both readable.
    function headingPass(section){
      const slot=section.parentElement.querySelector('.mm-slot');
      if(!slot.offsetWidth)return null;
      const [x,y]=point(slot,false);
      return {x,y,end:point(slot,true)[1]};
    }
    const gate=headingPass(index);
    const wires=[];
    let step=0;
    function wire(d,active,last=false){
      const style=active?`class="mm-active" style="animation-delay:${step++*.18}s"`:'';
      const line=`<path ${style} d="${d}" pathLength="1" ${last?'marker-end="url(#mm-tip)"':''}/>`;
      if(active)wires.push(line);
      else wires.unshift(line);
    }
    function connect(x,y,u,v,pass){
      if(pass){
        return connect(x,y,pass.x,pass.y)+` V${pass.end} `+connect(pass.x,pass.end,u,v);
      }
      const mid=(y+v)/2;
      return `C${x} ${mid} ${u} ${mid} ${u} ${v}`;
    }
    for(const [id,path] of paths){
      const parent=path.length===1?term:index.querySelector(`[data-lesson="${path.at(-2)}"]`);
      const child=index.querySelector(`[data-lesson="${id}"]`);
      const [x,y]=point(parent,true),[u,v]=point(child,false);
      wire(`M${x} ${y} ${connect(x,y,u,v,path.length===1&&gate)}`,child.classList.contains('mm-on-path'));
    }
    if(selected){
      const [x,y]=point(selected,true),[u,v]=point(page,false);
      const bounds=index.getBoundingClientRect();
      const edge=x<u?bounds.left-box.left-8:bounds.right-box.left+8;
      // Bypass lower index rows when opening a direct match.
      const bottom=bounds.bottom-box.top;
      const pass=headingPass(page);
      // Finish the bend above the arrowhead. On phones, continue straight
      // through the heading gap instead of bending a second time at the tip.
      const endX=pass?.x??u,endY=pass?.y??v-23;
      const drop=y>=bottom-1?connect(x,y,endX,endY):
        `v10 H${edge} V${bottom+4} `+connect(edge,bottom+4,endX,endY);
      wire(`M${x} ${y} ${drop} V${v-11}`,true,true);
    }
    const drawing=wires.join('');
    if(drawing===lastDrawing)return;
    lastDrawing=drawing;
    lines.innerHTML=`<defs><marker id="mm-tip" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="8" refX="5" refY="1"><path d="M0 0H10L5 8Z" fill="#9d422b"/></marker></defs>`+drawing;
  }
  function search(term){
    query=term;
    opened.clear();
    const linked=mode.value==='two'||mode.value==='one';
    figure.querySelector('.mm-task').textContent=linked&&term!=='eviction'?
      (term==='render cache'?'Which other lookups leave out an input?':'Which other operations can happen twice by accident?'):
      examples[term].prompt+' Compare the symptoms below.';
    for(const b of topics)b.setAttribute('aria-pressed',String(b.textContent===query));
    paths=mementoPaths(term,mode.value);
    const groups=[];
    for(const [id,path] of paths){
      const depth=path.length-1;
      if(!groups[depth])groups[depth]=[];
      groups[depth].push(id);
    }
    index.innerHTML=groups.map((ids,depth)=>{
      const label=['Direct match',mode.value==='keywords'?'Shared keyword':'One link','Two links'][depth];
      return `<div class="mm-row" role="group" aria-label="${label}">
        ${ids.map(id=>{
          const lesson=mementoLessons[id];
          return `<button type="button" data-lesson="${id}" aria-pressed="false">
            <code>${id}/1</code>
            <strong>${lesson.title}</strong>
            <span>${lesson.wall}</span>
            <em>Open report ↓</em>
          </button>`;
        }).join('')}
      </div>`;
    }).join('');
    const example=examples[term];
    openReport(example[mode.value]||example.direct);
  }
  function openReport(id){
    const path=paths.get(id);
    const lesson=mementoLessons[id],report=mementoReports[id];
    opened.add(id);
    counter.textContent=`${opened.size} of ${Object.keys(mementoLessons).length} opened`;
    for(const button of index.querySelectorAll('button')){
      const active=button.dataset.lesson===id;
      button.setAttribute('aria-pressed',String(active));
      button.querySelector('em').textContent=active?'Reading now':'Open report ↓';
      button.classList.toggle('mm-on-path',path.includes(button.dataset.lesson));
    }
    page.innerHTML=`
      <div class="mm-sheet-head">Session report <span>${id}/1</span></div>
      <div class="mm-title"><h4>${lesson.title}</h4>
        <button class="mm-expand" type="button" aria-expanded="false">Read full report</button>
      </div>
      <div class="mm-path-name">${[query,...path.map(key=>mementoLessons[key].title)].join(' → ')}</div>
      <dl></dl>
      <details class="mm-check">
        <summary>Test case and limits</summary>
        <p>${report.check}</p>
        <p>${report.revisit}</p>
      </details>`;
    const expand=page.querySelector('.mm-expand');
    const sections=[
      ['Observation',report.observation],['Diagnosis',report.diagnosis],
      ['Fix',report.fix||lesson.fix],['Verification',report.verification]
    ];
    function showText(full){
      expand.setAttribute('aria-expanded',String(full));
      expand.textContent=full?'Show excerpts':'Read full report';
      page.querySelector('dl').innerHTML=sections.map(([heading,text])=>{
        const end=text.indexOf('. ');
        const entry=full||end<0?text:text.slice(0,end)+'…';
        return `<dt>${heading}</dt><dd${heading==='Fix'?' class="mm-remedy"':''}>${entry}</dd>`;
      }).join('');
    }
    expand.onclick=()=>showText(expand.getAttribute('aria-expanded')==='false');
    showText(false);
    if(path.length>1){
      const parent=path.at(-2);
      const why=mode.value==='keywords'?
        `The two reports share the keyword “${lesson.keywords.find(k=>mementoLessons[parent].keywords.includes(k))}.”`:
        mementoReasons[id];
      page.insertAdjacentHTML('beforeend',`<p>${why}</p>`);
    }
    if(id==='avatar'||id==='solver')addMementoKeyTest(page,id);
    draw();
  }
  for(const button of topics)button.onclick=()=>search(button.textContent);
  mode.onchange=()=>search(query);
  index.onclick=e=>{
    const button=e.target.closest('[data-lesson]');
    if(!button)return;
    openReport(button.dataset.lesson);
    if(page.getBoundingClientRect().top>innerHeight-180)page.scrollIntoView({block:'start'});
  };
  for(const example of article.querySelectorAll('.mm-trace')){
    example.onclick=()=>{
      const id=example.dataset.example;
      mode.value='two';
      search(id==='solver'?'render cache':'job queue');
      index.querySelector('[aria-pressed=true]').focus({preventScroll:true});
      figure.scrollIntoView({block:'start'});
    };
  }
  search('render cache');
  return ()=>observer.disconnect();
}

const mementoReasons={
  avatar:'The preview ignores the seed. The avatar ignores the workspace. Both lookups drop an input that changes the answer.',
  solver:'A filename can belong to two workspaces. A shape can be solved at two tolerances. The key loses that distinction in both cases.',
  logout:'The avatar and the label both need to follow the active workspace. Only the avatar involves an incomplete key.',
  billing:'A double click and a network retry can both submit the same operation twice.',
  webhook:'The check that prevents a duplicate charge can also prevent a second email.'
};

function addMementoKeyTest(page,id){
  const [input,base,values]=id==='avatar'?
    ['workspace','avatar.png',['East','West']]:['tolerance','arch',['1 mm','0.1 mm']];
  page.insertAdjacentHTML('beforeend',`<div class="mm-key">
    <label><input type="checkbox"> Include the ${input} in the key</label>
    <div class="mm-pair"></div><div class="mm-verdict" role="status"></div>
  </div>`);
  const include=page.querySelector('input');
  function compare(){
    const keys=values.map(value=>include.checked?base+' / '+value:base);
    page.querySelector('.mm-pair').innerHTML=keys.map((key,i)=>
      `<div><span>${input} = ${values[i]}</span><code>${key}</code></div>`).join('');
    page.querySelector('.mm-verdict').textContent=keys[0]===keys[1]?
      'Same key. The second request can reuse the first answer.':
      'Different keys. Each request gets its own lookup.';
  }
  include.onchange=compare;
  compare();
}
