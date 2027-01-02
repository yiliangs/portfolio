// Each note reads in either direction. The links themselves come from the
// article footers, with the separately published River essays included below.
const riverNotes=[
  ['natalie','natalie-ui','Natalie’s command bar opens Unit Stack, then becomes the navigation for its two panels.','Interface design'],
  ['stackmix','natalie','The apartment solver behind Natalie also runs in a browser, where a design team can test a different mix during a meeting.','Browser and plug-in'],
  ['rhino-agent-harness','rhino-worktree-launcher','The harness lets an agent work on a Rhino model. The launcher lets an agent test the tools that run inside Rhino.','Agents in Rhino'],
  ['stackmix','unit-stack-calculation','StackMix lets the team try a change in apartment mix in a browser. The stacking tool solves the same problem inside Rhino.','One solver, two hosts'],
  ['rhino-agent-harness','flywheel','Flywheel puts recurring tasks into Grasshopper components. The harness lets a designer keep a definition an agent made for one particular job.','Reusable definitions'],
  ['additive-effect','dove-wave','One proposal builds a tower out of discarded material. The other starts with a stockpile of short boards and finds a canopy that fits.','Designing with waste'],
  ['bitflip','knowledge-ratchet','The film asks what remains when a digital record starts to decay. Memento asks what an agent can recover from a few clues.','Digital memory'],
  ['natalie','ai-layout','AI Layout is the part of Natalie that reads a sample façade and fits its pattern to a whole building.','Matches façade bays'],
  ['natalie','synchronisation-to-the-rhino-ecosystem','Replace a massing in Rhino and Natalie redraws its façade. Even Undo has to move the two together.','Follows model edits'],
  ['natalie','linkage-to-rhino-blocks','A façade in Natalie is a set of Rhino blocks. Change a block definition and the software has to find its variants.','Tracks block families'],
  ['natalie','residential-program-responsive-facade-layout','In Natalie, a bedroom and a living room can call for different windows. The room plan tells the façade where to switch.','Reads the room plan'],
  ['natalie','unit-stack-calculation','Natalie’s stacking tool takes a target mix of apartments and works out which floors to repeat up the tower.','Repeats floor plans'],
  ['natalie','unit-demising-calculation','Natalie draws the walls between apartments, then checks that each front door can reach the corridor.','Sets unit boundaries'],
  ['natalie','room-layout-solver','Once an apartment has an outline, Natalie’s room solver fits the rooms and hallways inside it.','Fits rooms and halls'],
  ['natalie','rhino-worktree-launcher','Which build of a plug-in like Natalie did Rhino actually load? The launcher checks before a test begins.','Checks the build'],
  ['ai-layout','prototype-to-massing','The paper explains how the network matches bays by their neighbors. AI Layout uses those matches to place the façade.','Matching algorithm'],
  ['ai-layout','residential-program-responsive-facade-layout','Two ways to choose a façade panel. One looks for a matching bay on a prototype. The other looks at the room behind the glass.','Panel assignment'],
  ['synchronisation-to-the-rhino-ecosystem','linkage-to-rhino-blocks','A façade can change at either end. One tool watches the massing in Rhino, the other watches the parts it’s made of.','Model updates'],
  ['residential-program-responsive-facade-layout','unit-demising-calculation','Where a dividing wall meets the outside of the building, one apartment ends and a new stretch of façade begins.','Shared boundary'],
  ['unit-stack-calculation','unit-demising-calculation','Stacking decides how many apartments belong on a floor. Drawing the walls reveals whether they can all reach the corridor.','From mix to plan'],
  ['unit-stack-calculation','floor-types','The stacking tool looks for floors to repeat. The paper asks how to prove that fewer floor types won’t work.','Minimum floor types'],
  ['unit-demising-calculation','room-layout-solver','The outline of an apartment is the answer to one problem and the starting point for the next.','Unit outline'],
  ['room-layout-solver','floorcheck','The solver can put a bedroom next to a bathroom. Floorcheck asks whether the bedroom is wide enough to use.','Room proportions'],
  ['floorcheck','resibench','Floorcheck inspects the shape of a room. ResiBench reconstructs rooms from walls and doors to judge an entire floor.','Plan evaluation'],
  ['resibench','the-paved-world','How much of an agent’s success comes from its surroundings? In ResiBench, spelling out the rules raised the pass count from 27 floors to 67 out of 90.','Explicit rules'],
  ['timber-stm','canti-lever-house','Where can a load go when the columns disappear? The study traces forces through timber. The Lever House proposal takes them across the plaza in a truss.','Timber load paths'],
  ['timber-stm','notra','Two lines in a timber diagram meet at a point. On the Notra table, that point takes a strip of plywood and a series of precise cuts.','Timber joints'],
  ['timber-stm','glass-bridge','The timber study separates ties from struts. The bridge takes a different route through the same force diagrams, finding an arch that keeps the glass in compression.','Graphic statics'],
  ['notra','dove-wave','Notra bends a strip of plywood by cutting slots into it. Dove Wave builds a curve by stacking short, straight lengths of black locust.','Curves in wood'],
  ['dove-wave','floralis','On Dove Wave the stock lengths determine where the cuts fall. On Floralis the angle between neighboring panels sets the cut at each edge.','Cutting timber'],
  ['long-mission-orchestrator','knowledge-ratchet','What should an agent remember? The orchestrator records where a job stopped. The ratchet keeps the lesson for the next job.','Agent memory'],
  ['long-mission-orchestrator','rhino-worktree-launcher','An unattended test needs evidence that it ran against the right code. The launcher can tell an agent which build Rhino loaded.','Test verification'],
  ['long-mission-orchestrator','the-paved-world','The essay asks what makes a task navigable for an agent. The orchestrator gives each step a test for when it’s done.','Task design'],
  ['knowledge-ratchet','agent-usage-stat','Two records of work with agents. One keeps solutions worth repeating. The other counts the time and tokens spent along the way.','Two kinds of records'],
  ['rhino-worktree-launcher','agent-usage-stat','One desktop tool shows which branches are running in Rhino. The other shows where the hours went across coding sessions.','Branches and sessions'],
  ['the-paved-world','everything-was-a-cache','What happens to an interface when an agent takes over? A project dashboard can disappear while the records underneath become essential.','Agent interfaces'],
  ['the-eyeball-line','the-paved-world','One essay asks what lets an agent work while we’re away. The other asks why the price changes when we leave.','Unattended work'],
  ['the-eyeball-line','agent-usage-stat','The essay follows the price of unattended work. The session log puts a duration and a token count to that work.','Cost of inference'],
  ['swimming','koi-pond','The koi moved from the pond to the river. The first essay follows how they turn, the second how to draw the curve in pixels.','Koi movement'],
  ['swimming','river-sky','A pellet sets the koi in motion. On the About page, a passing cursor scatters a flock of birds.','Cursor response'],
  ['koi-pond','river-sky','The riverbank and the edge of a cloud share a grid. Watch the squares change hands on the way to About.','Shared grid'],
  ['burning-type','website-renovation-signpost','On the signpost, a chemical reaction decides which character to print in each cell. On the parchment, the brightness of each letter decides how much heat reaches the cells beneath it.','Type and simulation'],
  ['website-renovation-signpost','koi-pond','The holding page drew a chemical reaction in twelve characters. The homepage draws a river in squares. How do you draw a blur with either one?','Drawing a field']
];

// The same work keeps its drawing and label across plates. Positions are
// percentages of the printed area, in wide and narrow reading order.
const graphWorks={
  additive:['additive-effect','Additive Effect'],
  harness:['rhino-agent-harness','AI Harness'],
  mix:['stackmix','StackMix'],
  bitflip:['bitflip','BITFLIP'],
  wheel:['flywheel','Flywheel'],
  house:['canti-lever-house','Canti-Lever House'],
  truss:['timber-stm','Graphic Statics'],
  table:['notra','Notra'],
  wave:['dove-wave','Dove Wave'],
  shelter:['floralis','Floralis'],
  bridge:['glass-bridge','Vitrum Leve'],
  paper:['prototype-to-massing','Prototype to Massing'],
  ai:['ai-layout','AI Layout'],
  facade:['residential-program-responsive-facade-layout','Room to façade'],
  sync:['synchronisation-to-the-rhino-ecosystem','Rhino Sync'],
  blocks:['linkage-to-rhino-blocks','Rhino Blocks'],
  natalie:['natalie','Natalie'],
  bar:['natalie-ui','Natalie UI'],
  units:['unit-demising-calculation','Dividing a floor'],
  stack:['unit-stack-calculation','Unit Stack'],
  types:['floor-types','Floor Types'],
  rooms:['room-layout-solver','Room Layout'],
  check:['floorcheck','Floorcheck'],
  bench:['resibench','ResiBench'],
  launcher:['rhino-worktree-launcher','Rhino Launcher'],
  mission:['long-mission-orchestrator','Long Mission'],
  ratchet:['knowledge-ratchet','I Already Paid for This Bug'],
  usage:['agent-usage-stat','Agent Usage'],
  paved:['the-paved-world','The Paved World'],
  price:['the-eyeball-line','The Eyeball Line'],
  cache:['everything-was-a-cache','Everything Was a Cache'],
  sign:['website-renovation-signpost','Signpost'],
  fire:['burning-type','Burning Type'],
  pond:['koi-pond','Pixelation'],
  swim:['swimming','Swimming'],
  sky:['river-sky','Sky']
};
const graphPlates={
  Practice:{
    bar:[52,32,44,49],
    wheel:[6,9,24,31],harness:[20,17,45,4],mix:[89,48,79,93],
    truss:[6,57,20,4], house:[16,36,22,17],
    sync:[33,41,19,40], blocks:[31,80,21,54],
    natalie:[49,48,44,32], launcher:[6,86,17,78],
    paper:[37,7,70,4], ai:[53,20,54,16], facade:[73,13,82,26],
    units:[74,42,75,42], stack:[79,68,75,60], types:[94,88,79,78],
    rooms:[55,76,47,68], check:[43,93,38,90]
  },
  Research:{
    additive:[8,93,47,91],
    ai:[32,6,21,4],paper:[43,30,24,20],
    types:[71,23,74,28],stack:[93,8,79,10],
    house:[8,43,18,35],truss:[27,55,34,47],table:[10,71,16,61],
    bridge:[46,52,48,34],wave:[28,88,32,75],shelter:[47,78,16,91],
    rooms:[94,46,83,45],check:[69,51,71,59],bench:[65,77,72,75],paved:[89,90,66,91]
  },
  Essays:{
    bench:[32,7,20,6],mission:[84,10,79,10],paved:[46,39,43,33],
    price:[71,63,68,56],cache:[21,79,23,73],usage:[92,90,77,90]
  },
  Tangents:{
    bar:[78,12,82,55],
    bitflip:[29,95,20,93],wheel:[69,94,50,43],harness:[94,57,78,26],
    sign:[6,59,37,7],fire:[18,85,17,21],pond:[25,47,51,23],swim:[38,14,79,9],sky:[37,79,74,36],
    paved:[62,7,19,45],mission:[55,42,32,58],ratchet:[52,77,22,78],
    usage:[75,72,70,77],launcher:[79,32,69,60],natalie:[96,7,84,44],price:[93,92,81,93]
  },
  All:{
    bar:[50,49,42,41],
    additive:[9,12,51,97],harness:[93,34,18,12],mix:[93,77,54,24],
    bitflip:[28,94,17,90],wheel:[66,5,51,5],
    house:[6,35,17,78],truss:[20,33,50,84],table:[30,20,81,78],
    bridge:[16,46,47,65],wave:[29,6,81,58],shelter:[40,6,52,57],
    paper:[53,5,22,2],ai:[53,19,21,11],facade:[77,9,70,5],
    sync:[41,21,16,22],blocks:[37,39,18,34],natalie:[50,35,45,20],
    units:[73,29,78,17],stack:[83,44,75,31],types:[94,18,83,41],
    rooms:[60,50,47,32],check:[85,60,55,43],bench:[69,69,78,52],
    launcher:[36,55,23,44],mission:[49,65,41,52],ratchet:[32,76,17,58],usage:[18,61,24,67],
    paved:[67,86,70,65],price:[43,94,46,74],cache:[90,89,82,72],
    sign:[6,54,15,87],fire:[26,48,18,96],pond:[8,74,48,92],swim:[5,91,82,88],sky:[18,94,78,97]
  }
};

function mountRiverGraph(leaf,items,relatedWorks,group,saved,remember){
  const section=typeNames[group]||'All';
  const local=w=>group<0||w.group===group;
  const byName=new Map(items.map(w=>[w.slug,w]));
  const links=new Map(items.map(w=>[w,new Map()]));
  const edges=[];
  // Captions annotate the article links. The interactive essays also
  // have series links and editorial cross-references to Signpost.
  const related=new Map(items.filter(w=>w.related).map(w=>[w,relatedWorks(w)]));
  for(const [a,b,text,subject] of riverNotes){
    const left=byName.get(a),right=byName.get(b);
    if(!local(left)&&!local(right))continue;
    if(left.related&&right.related&&!related.get(left).has(right))continue;
    const edge={left,right,text,subject};
    links.get(left).set(right,edge);
    links.get(right).set(left,edge);
    edges.push(edge);
  }
  const sheet=document.createElement('div');
  sheet.className='river-graph';
  const tabs=['All',...typeNames].map((name,i)=>{
    const href='#river/graph'+(i?'/'+name.toLowerCase():'');
    return `<a href="${href}" ${group===i-1?'aria-current="page"':''}>${name}</a>`;
  });
  sheet.innerHTML=`
    <nav class="graph-sections" aria-label="Graph sections">${tabs.join('')}</nav>
    <div class="graph-plate" data-section="${section}">
      <div class="graph-head">
        <div class="river-heading">
          <h2>${group<0?'Graph':section}<sup>${items.filter(local).length}</sup></h2>
          ${riverViewSwitch('graph')}
        </div>
        <p class="graph-hint">Select a work to see its connections.</p>
      </div>
      <div class="graph-map" role="group" aria-label="Works and their connections">
        <svg class="graph-lines" aria-hidden="true" preserveAspectRatio="none"></svg>
      </div>
    </div>
    <aside class="graph-note" hidden aria-label="About this connection">
      <button class="graph-dismiss" aria-label="Close explanation">×</button>
      <div></div><p></p>
    </aside>`;
  leaf.append(sheet);
  const map=sheet.querySelector('.graph-map');
  const lines=map.querySelector('.graph-lines');
  const note=sheet.querySelector('.graph-note');
  const narrow=matchMedia('(max-width:800px)');
  const nodes=new Map();
  let selected,detail;
  const route='#river/graph'+(group<0?'':'/'+section.toLowerCase());

  for(const [key,coords] of Object.entries(graphPlates[section])){
    const [slug,name]=graphWorks[key],work=byName.get(slug);
    const node=document.createElement('div');
    node.className='graph-node'+(local(work)?'':' outside');
    node.dataset.slug=slug;
    const [x,y,u,v]=coords;
    node.style.cssText=`--x:${x}%;--y:${y}%;--u:${u}%;--v:${v}%`;
    node.innerHTML=`<button class="graph-work" aria-label="Show connections for ${work.name}, ${typeNames[work.group]}">
      <span class="graph-art">${riverVignette(slug)}</span>
      <span class="graph-title">${name}</span>
    </button>
    <em>${local(work)?'':typeNames[work.group]}</em>
    <button class="graph-relation" hidden></button>`;
    node.querySelector('.graph-relation').onclick=()=>explain(links.get(selected).get(work));
    nodes.set(work,node);
    map.append(node);
  }
  const strokes='<path class="graph-lead"/><path class="graph-echo"/>';
  const spine=document.createElementNS('http://www.w3.org/2000/svg','g');
  spine.setAttribute('class','graph-spine');
  spine.innerHTML=strokes;
  lines.append(spine);
  for(const edge of edges){
    const line=document.createElementNS('http://www.w3.org/2000/svg','g');
    line.setAttribute('class','graph-edge'+(local(edge.left)&&local(edge.right)?'':' outside'));
    line.innerHTML='<path class="graph-hit"/>'+strokes;
    line.onclick=()=>explain(edge);
    edge.line=line;
    lines.append(line);
  }
  const stopMotion=graphMotion(map,nodes,links,work=>select(work===selected?null:work),draw);

  function select(work){
    dismiss();
    const previous=nodes.get(selected);
    previous?.querySelector('.graph-hatch')?.remove();
    previous?.querySelector('.graph-open')?.remove();
    selected=work;
    if(work){
      const button=nodes.get(work).querySelector('.graph-work');
      button.querySelector('.graph-art').insertAdjacentHTML('afterbegin',pencilHatch(work.slug));
      button.insertAdjacentHTML('afterend',
        `<a class="graph-open" href="${route}/${work.slug}" aria-label="Open ${work.name}">Open ${arrow}</a>`);
    }
    remember(work);
    const adjacent=links.get(work);
    sheet.classList.toggle('has-selection',!!work);
    map.classList.toggle('single-link',adjacent?.size===1);
    for(const [w,node] of nodes){
      const link=adjacent?.get(w);
      const button=node.querySelector('.graph-work');
      const caption=node.querySelector('.graph-relation');
      button.setAttribute('aria-pressed',w===work);
      node.classList.toggle('selected',w===work);
      node.classList.toggle('neighbor',!!link);
      caption.hidden=!link;
      caption.textContent=link?.subject||'';
      node.querySelector('em').hidden=w===work||!!link||local(w);
    }
    for(const {left,right,line} of edges){
      const incident=work===left||work===right;
      line.classList.toggle('incident',incident);
      if(incident)lines.append(line);
    }
    draw();
    if(narrow.matches&&work)window.scrollTo(0,0);
  }
  function draw(){
    const width=map.clientWidth,height=map.clientHeight;
    lines.setAttribute('viewBox',`0 0 ${width} ${height}`);
    const compact=narrow.matches&&selected;
    const points=new Map();
    const origin=map.getBoundingClientRect();
    for(const [work,node] of nodes){
      const icon=node.querySelector('.graph-figure').getBoundingClientRect();
      if(!icon.width)continue;
      points.set(work,[icon.x+icon.width/2-origin.x,icon.y+icon.height/2-origin.y]);
    }
    const top=compact?nodes.get(selected).getBoundingClientRect().bottom-origin.y+6:0;
    // All phone branches share one stem. Draw it once so the line
    // weight doesn't depend on the number of neighbors.
    spine.style.display=compact?'':'none';
    if(compact&&points.has(selected)){
      const [sx]=points.get(selected);
      const branches=[top];
      for(const [work,point] of points)if(work!==selected)branches.push(point[1]);
      pencilTrace(spine,13,sx,Math.min(...branches),sx,Math.max(...branches),0);
    }
    for(const [index,edge] of edges.entries()){
      const {left,right,line}=edge;
      if(!points.has(left)||!points.has(right))continue;
      const [x,y]=points.get(left),[u,v]=points.get(right);
      const geometry=[x,y,u,v,top,compact&&left===selected].join('/');
      if(edge.geometry===geometry)continue;
      edge.geometry=geometry;
      const hit=line.firstElementChild;
      const seed=(index+1)*127;
      if(compact){
        const [sx,sy,tx]=left===selected?[x,v,u]:[u,y,x];
        hit.setAttribute('d',`M${sx} ${top} V${sy} H${tx}`);
        pencilTrace(line,seed,sx,sy,tx,sy,0);
      }else{
        const bend=.065;
        const cx=(x+u)/2+(v-y)*bend,cy=(y+v)/2-(u-x)*bend;
        hit.setAttribute('d',`M${x} ${y} Q${cx} ${cy} ${u} ${v}`);
        pencilTrace(line,seed,x,y,u,v,bend);
      }
    }
  }
  function dismiss(){
    if(!detail)return;
    detail.line.classList.remove('traced');
    detail=null;
    note.hidden=true;
    nodes.get(selected).querySelector('.graph-work').focus({preventScroll:true});
  }
  function explain(edge){
    if(detail===edge){dismiss();return}
    if(selected!==edge.left&&selected!==edge.right){
      select(local(edge.left)?edge.left:edge.right);
    }
    dismiss();
    detail=edge;
    edge.line.classList.add('traced');
    note.querySelector('div').innerHTML=[edge.left,edge.right].map(w=>`<button data-page="${w.id}">${w.name} ${arrow}</button>`).join('');
    note.querySelector('p').textContent=edge.text;
    note.hidden=false;
    note.querySelector('button').focus({preventScroll:true});
  }
  note.querySelector('button').onclick=dismiss;
  sheet.onclick=e=>{if(e.target===map||e.target===lines||e.target===sheet)select(null)};
  sheet.onkeydown=e=>{
    if(e.key!=='Escape'||(!detail&&!selected))return;
    e.stopPropagation();
    if(detail)dismiss();
    else select(null);
  };
  select(nodes.has(saved)?saved:null);
  const observer=new ResizeObserver(draw);
  observer.observe(map);
  for(const node of nodes.values())observer.observe(node);
  return ()=>{observer.disconnect();stopMotion()};
}

// Repeat the same hand movement on redraw. A spring should move the
// drawing without making the graphite crawl along the paper.
function pencilRandom(seed){
  return ()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
}

function pencilTrace(line,seed,x,y,u,v,bend){
  const dx=u-x,dy=v-y;
  const length=Math.hypot(dx,dy);
  const steps=Math.max(1,Math.ceil(length/2));
  const random=pencilRandom(seed);
  const phase=random()*2*Math.PI;
  const normalX=-dy/(length||1),normalY=dx/(length||1);
  let lead=`M${x} ${y}`,echo=lead;
  // One long gesture, a lighter second pass, and short skips in the lead.
  for(let n=1;n<steps;n++){
    const t=n/steps,pressure=4*t*(1-t);
    const arc=2*t*(1-t)*bend;
    const a=x+t*dx+dy*arc,b=y+t*dy-dx*arc;
    const drift=pressure*(1.1*Math.sin(10*t+phase)+.44*Math.sin(28*t+phase));
    const first=drift+.63*(random()-.5);
    const second=.65*drift+1.65*pressure*Math.sin(t*14-phase)+.96*(random()-.5);
    lead+=`L${(a+normalX*first).toFixed(2)} ${(b+normalY*first).toFixed(2)}`;
    echo+=`L${(a+normalX*second).toFixed(2)} ${(b+normalY*second).toFixed(2)}`;
  }
  const end=`L${u} ${v}`;
  line.querySelector('.graph-lead').setAttribute('d',lead+end);
  line.querySelector('.graph-echo').setAttribute('d',echo+end);
}

// Two runs of parallel strokes and a lighter crosshatch. Each turn
// falls a little short of or beyond the outline of the patch.
function pencilHatch(slug){
  let seed=1;
  for(const letter of slug)seed=Math.imul(31,seed)+letter.charCodeAt(0);
  const random=pencilRandom(seed);
  function pass(count,slope,width,height){
    const jitter=()=>random()-.5;
    let d='';
    for(let i=0;i<=count;i++){
      const t=2*i/count-1;
      const h=height*Math.sqrt(1-t*t)*(.8+.35*random())+2;
      const y=(i%2?1:-1)*h+6*jitter();
      const x=t*width-slope*y+5*jitter();
      const cx=t*width+9*jitter(),cy=8*jitter();
      d+=i?`Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`:`M${x} ${y}`;
    }
    return `<path pathLength="1" d="${d}"/>`;
  }
  return `<svg class="graph-hatch" aria-hidden="true" viewBox="-100 -62 200 124">
    ${pass(80,.95,74,39)}${pass(55,1.33,64,34)}${pass(34,-.52,65,33)}
  </svg>`;
}

// Drag offsets never replace the authored positions. Only immediate
// neighbors yield to the pull, so the rest of the page remains still.
function graphMotion(map,nodes,links,choose,draw){
  const bodies=new Map();
  let press,frame=0,stamp=0;
  for(const [work,node] of nodes){
    const body={node,x:0,y:0,vx:0,vy:0};
    bodies.set(work,body);
    const button=node.querySelector('.graph-work');
    let moved=false;
    button.onpointerdown=e=>{
      if(press||!e.isPrimary||e.button!==0)return;
      moved=false;
      const area=map.getBoundingClientRect(),box=node.getBoundingClientRect();
      press={work,body,id:e.pointerId,x:e.clientX,y:e.clientY,startX:body.x,startY:body.y,
        left:area.left-box.left+body.x,right:area.right-box.right+body.x,
        top:area.top-box.top+body.y,bottom:area.bottom-box.bottom+body.y};
      button.setPointerCapture(e.pointerId);
    };
    button.onpointermove=e=>{
      if(press?.id!==e.pointerId)return;
      const dx=e.clientX-press.x,dy=e.clientY-press.y;
      if(!moved&&Math.hypot(dx,dy)<5)return;
      if(!moved){
        moved=true;
        press.dragging=true;
        node.classList.add('dragging');
      }
      body.x=Math.max(Math.min(0,press.left),Math.min(Math.max(0,press.right),press.startX+dx));
      body.y=Math.max(Math.min(0,press.top),Math.min(Math.max(0,press.bottom),press.startY+dy));
      body.vx=body.vy=0;
      schedule();
    };
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
      if(press?.id!==e.pointerId)return;
      press=null;
      node.classList.remove('dragging');
      if(moved)schedule();
    };
    button.onclick=e=>{
      // A captured drag still dispatches a click. Keyboard activation
      // has no pointer sequence and must continue to work after a drag.
      if(!moved||!e.detail)choose(work);
    };
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    const dt=Math.min((now-stamp)/1000,.033);
    stamp=now;
    const drag=press?.dragging?press:null;
    const pull=drag?Math.min(.1,24/Math.hypot(drag.body.x,drag.body.y)):0;
    let settling=false;
    for(const [work,body] of bodies){
      if(body!==drag?.body){
        const linked=drag&&links.get(drag.work).has(work)&&!reduced.matches;
        const x=linked?drag.body.x*pull:0,y=linked?drag.body.y*pull:0;
        // Damped Hooke spring. Short substeps keep the rebound stable
        // when the browser drops a frame or the tab has been hidden.
        for(let t=dt;t>0;t-=1/120){
          const h=Math.min(t,1/120);
          body.vx+=((x-body.x)*320-body.vx*19)*h;
          body.vy+=((y-body.y)*320-body.vy*19)*h;
          body.x+=body.vx*h;
          body.y+=body.vy*h;
        }
        if(reduced.matches||Math.hypot(x-body.x,y-body.y,body.vx/18,body.vy/18)<.12){
          body.x=x;body.y=y;body.vx=body.vy=0;
        }else settling=true;
      }
      body.node.style.translate=body.x||body.y?`${body.x}px ${body.y}px`:'';
    }
    draw();
    if(settling)schedule();
    else stamp=0;
  }
  return ()=>cancelAnimationFrame(frame);
}

// Printer's ornaments for the index. Each drawing picks out one feature of
// the work, from the open plaza to the cut lines in a strip of plywood.
function riverVignette(slug){
  const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
  const path=d=>`<path d="${d}"/>`;
  const ink=d=>`<path fill="currentColor" stroke="none" d="${d}"/>`;
  const paper=d=>`<path fill="var(--bg)" d="${d}"/>`;
  const fine=d=>`<path stroke-width=".8" d="${d}"/>`;
  const dot=(x,y,r=2.3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
  const circle=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const drawing=()=>{
    switch(slug){
      case 'bitflip':
        return path('M6 10H94V56H6ZM6 18H94M6 48H94M29 18V48M72 18V48')+
          repeat(10,i=>ink(`M${9+8.5*i} 12h5v4h-5ZM${9+8.5*i} 50h5v4h-5Z`))+ink('M44 23L60 33L44 43Z');
      case 'flywheel':
        return circle(50,33,28)+circle(50,33,7)+repeat(8,i=>`<path transform="rotate(${i*45} 50 33)" d="M50 26V5"/>`);
      case 'stackmix':
        return repeat(6,i=>path(`M16 ${7+9*i}h68v9H16ZM${38+i%3*7} ${7+9*i}v9`))+ink('M16 7H38V16H16ZM52 25H84V34H52ZM16 43H45V52H16Z');
      case 'rhino-agent-harness':
        return path('M7 10H46V56H7ZM13 19L21 25L13 31M24 31H35M39 38H64M57 31L64 38L57 45M70 24L82 17L94 24V42L82 49L70 42ZM70 24L82 31L94 24M82 31V49');
      case 'additive-effect':
        return path('M14 59H86M32 59V14H68V59M23 14V6H77V14Z')+repeat(8,i=>fine(`M32 ${20+i*5}q10 -4 18 0t18 0`))+ink('M41 6H49V59H41Z');
      case 'canti-lever-house':
        return path('M5 59H95M39 59V7H75V59M11 34H91V48H11Z')+
          repeat(8,i=>fine(`M${43+i*4} 8V34M${43+i*4} 48V59`))+
          ink('M11 45H91V49H11ZM39 49H54V59H39Z')+
          path('M11 45L21 34L31 45L41 34L51 45L61 34L71 45L81 34L91 45');
      case 'timber-stm':
        return path('M5 50L21 31L50 12L79 31L95 50ZM21 31L35 50L50 12L65 50L79 31ZM35 50L79 31M65 50L21 31')+
          ink('M1 57L6 50L11 57ZM89 57L94 50L99 57Z')+
          [[6,50],[21,31],[50,12],[79,31],[94,50],[35,50],[65,50]].map(([x,y])=>dot(x,y)).join('');
      case 'glass-bridge':
        return path('M2 55H98M5 55Q50 -8 95 55M12 55Q50 8 88 55')+
          repeat(11,i=>{
            const t=(i+1)/12;
            return fine(`M${5+90*t} ${55-126*t*(1-t)}L${12+76*t} ${55-94*t*(1-t)}`);
          })+ink('M3 55H14V59H3ZM86 55H97V59H86Z');
      case 'floralis':
        return path('M6 15L22 8L37 16L50 10L63 16L78 8L94 15L55 57H45ZM6 15V57H94V15M22 8L47 57M37 16L49 57M63 16L51 57M78 8L53 57')+
          fine('M15 25L29 21L40 27L50 22L60 27L71 21L85 25M24 35L36 34L44 38L50 35L56 38L64 34L76 35M34 45L43 44L50 47L57 44L66 45');
      case 'dove-wave':
        return repeat(5,i=>path(`M4 ${12+i*2}C26 ${12+i*2} 34 ${24+i*4} 50 ${24+i*4}S74 ${12+i*2} 96 ${12+i*2}`))+
          path('M27 28V55M73 28V55M8 55H92');
      case 'notra':
        return path('M10 12H90V17H10ZM17 17L28 58M83 17L72 58M21 17C28 17 29 47 39 47H61C71 47 72 17 79 17M28 58Q50 8 72 58')+
          repeat(9,i=>fine(`M${26+i} ${22+2.8*i}l-5 2M${74-i} ${22+2.8*i}l5 2`))+
          ink('M10 13H90V15H10ZM40 47L50 36L60 47Z');
      case 'prototype-to-massing':
        return path('M4 54H96M9 54V32H29V54M55 54V19H65V6H87V54M35 39H49L44 34M49 39L44 44')+
          repeat(3,i=>ink(`M12 ${35+i*6}h6v4h-6Zm9 0h5v4h-5Z`))+
          repeat(7,i=>ink(`M68 ${9+i*6}h6v4h-6Zm9 0h6v4h-6Z`))+
          repeat(5,i=>ink(`M58 ${21+i*6}h5v4h-5Z`));
      case 'ai-layout':
        return path('M12 57V10H88V57ZM37 10V57M62 10V57M12 33H88')+
          repeat(4,i=>ink(`M16 ${14+i*5}h17v2H16ZM66 ${37+i*5}h17v2H66Z`))+
          path('M24 45L50 21L75 21L50 45L24 45M50 21V45')+
          [[24,45],[50,21],[50,45],[75,21]].map(([x,y])=>dot(x,y,3.5)).join('');
      case 'residential-program-responsive-facade-layout':
        return path('M7 9H93V54H7ZM7 31H93M43 9V54M71 9V54M7 58H93')+
          ink('M8 9H12V31H8ZM39 12H43V31H39ZM70 31H74V54H70ZM43 31H71V35H43Z')+
          repeat(6,i=>fine(`M${12+5*i} 32V54M${46+4*i} 10V31M${74+3*i} 32V54`));
      case 'synchronisation-to-the-rhino-ecosystem':
        return path('M14 18H68L61 11M68 18L61 25M86 48H32L39 41M32 48L39 55')+
          paper('M7 27H25V55H7ZM75 11H93V39H75Z')+
          repeat(5,i=>fine(`M76 ${15+5*i}h16M8 ${31+5*i}h16`))+
          ink('M7 27H11V55H7ZM89 11H93V39H89Z');
      case 'linkage-to-rhino-blocks':
        return [0,1,2].map(i=>`<g transform="translate(${11+i*27} ${i===1?6:29})">`+
          path('M0 0H24V29H0ZM4 5H20V23H4Z')+ink('M0 0H24V4H0ZM4 21H20V24H4Z')+
          fine('M8 5V21M12 5V21M16 5V21')+'</g>').join('')+path('M23 29V19H38M62 19H77V29');
      case 'natalie-ui':
        return path('M18 39V10H82V39ZM18 19H82M39 19V39M52 19V39M70 19V39M9 44H91a7 7 0 0 1 0 14H9a7 7 0 0 1 0-14Z')+
          ink('M41 47H61a4 4 0 0 1 0 8H41a4 4 0 0 1 0-8Z')+[12,24,76,88].map(x=>dot(x,51,2)).join('');
      case 'natalie':
        return path('M8 15V7H16M84 7H92V15M8 51V59H16M84 59H92V51')+
          ink('M23 12H37L68 46V17L60 14V12H80V14L72 17V55H66L32 18V50L41 53V55H20V53L28 50V17L23 14Z')+
          fine('M40 12L65 39M36 26L61 55');
      case 'unit-demising-calculation':
        return path('M10 9H90V57H10ZM29 24H71V42H29ZM35 28H65V38H35Z')+
          ink('M9 8H91V11H9ZM9 55H91V58H9ZM27 10H30V25H27ZM50 10H53V25H50ZM70 10H73V25H70ZM10 34H30V37H10ZM70 30H90V33H70ZM36 42H39V56H36ZM60 42H63V56H60Z')+
          fine('M36 28L49 38L64 28M36 38L49 28L64 38');
      case 'unit-stack-calculation':
        return repeat(8,i=>paper(`M23 ${53-i*6}h54v4H23Z`)+ink(`M${i%3===0?23:52} ${53-i*6}h${i%3===0?19:25}v4h-${i%3===0?19:25}Z`))+
          fine('M16 11V57M13 11H19M13 57H19M83 11V57M80 11H86M80 29H86M80 57H86');
      case 'floor-types':
        return repeat(3,i=>paper(`M${9+29*i} 13h23v40h-23Z`)+ink(`M${10+29*i} ${20+i*9}h22v3h-22ZM${14+i*32} 14h3v${7+i*9}h-3Z`)+
          fine(`M${16+29*i} 57h9`));
      case 'room-layout-solver':
        return ink('M12 7H88V59H12ZM16 11V55H84V11ZM45 11H48V25H45ZM45 34H48V55H45ZM48 31H57V34H48ZM67 31H84V34H67ZM16 39H27V42H16ZM36 39H46V42H36Z')+
          fine('M45 25H36A9 9 0 0 0 45 34M57 31V21A10 10 0 0 1 67 31M27 42V51A9 9 0 0 0 36 42M22 8H35M64 57H79');
      case 'floorcheck':
        return path('M16 8H74V49H16ZM39 8V49M39 28H74M16 57H74M12 53L20 61M70 53L78 61')+
          ink('M16 8H21V49H16ZM36 8H40V49H36Z')+paper('M58 36L64 31L72 39L89 18L94 23L72 49Z');
      case 'resibench':
        return repeat(3,i=>paper(`M${26-i*7} ${6+i*6}h57v40h-57Z`))+
          path('M33 18V39H69M49 39V58M33 31H12M57 18V39')+ink('M12 18H17V58H12ZM33 36H69V40H33Z');
      case 'rhino-worktree-launcher':
        return path('M24 9V57M24 42C24 29 49 36 49 21V9M24 52C24 39 74 48 74 29V19')+
          [24,49,74].map((x,i)=>paper(`M${x-5} ${i===2?14:4}h10v10h-10Z`)).join('')+dot(24,56,5)+dot(49,9,3);
      case 'long-mission-orchestrator':
        return path('M6 34H94M13 34V15H45V34M55 34V54H87V34')+
          [13,37,63,87].map(x=>dot(x,34,4)).join('')+paper('M26 10H36V20H26ZM66 49H76V59H66Z')+
          ink('M83 10V28H86V18L97 14L86 10Z');
      case 'knowledge-ratchet':
        return repeat(4,i=>paper(`M${15+i*3} ${50-i*13}h54v9h-54Z`)+fine(`M${19+i*3} ${53-i*13}h39`))+
          ink('M77 6L66 19H73V43H81V19H88Z');
      case 'agent-usage-stat':
        return fine('M5 56H95M5 8V56M5 34H95M5 11H95')+ [13,18,12,9,31,23,37,28,46,35,16,21,39,30,18,10,24].map((h,i)=>ink(`M${10+5*i} 56v-${h}h3v${h}Z`)).join('');
      case 'the-paved-world':
        return path('M3 18H97M43 18L7 60M57 18L93 60M50 18V60M36 27H64M25 39H75M14 52H86')+
          ink('M25 39H50V52H14ZM50 27H65L75 39H50ZM43 18H50V27H36ZM50 52H86L93 60H50Z')+dot(74,10,6);
      case 'the-eyeball-line':
        return path('M4 33Q50 -14 96 33Q50 80 4 33Z')+circle(50,33,17)+dot(50,33,10)+
          paper('M48 25a4 4 0 1 0 .1 0Z')+repeat(9,i=>fine(`M${18+8*i} ${15+Math.abs(4-i)*2}l${i-4} -7`));
      case 'everything-was-a-cache':
        return repeat(3,i=>paper(`M${21+i*6} ${18-i*6}h52v39h-52Z`))+
          ink('M35 8H81V14H35ZM42 21H76V24H42Z')+fine('M42 29H70M42 33H73M42 37H62');
      case 'burning-type':
        return path('M10 56H90M15 48H31M66 48H85M14 41H27M73 41H89')+
          ink('M32 52C17 30 42 27 36 14Q47 18 44 29Q59 18 50 3Q74 16 62 34Q69 33 73 24Q78 40 65 52H56Q62 44 51 31Q51 39 43 42Q43 38 39 35Q34 46 42 52Z')+
          fine('M21 32Q19 24 26 19M71 17L74 11M29 13L25 6');
      case 'website-renovation-signpost':
        return path('M47 9H53V60H47ZM23 60H77')+paper('M11 12H74L89 26L74 40H11Z')+
          ink('M17 18H53V21H17ZM17 26H67V29H17ZM17 33H42V35H17Z');
      case 'swimming':
        return ink('M80 12C94 20 79 42 60 44C40 47 31 31 17 43L7 57L8 41L2 31Q15 42 24 36Q40 29 51 23Q65 8 80 12ZM47 26L32 15Q44 14 53 21ZM57 40Q50 53 38 53L45 40Z')+
          paper('M72 18a2 2 0 1 0 .1 0Z')+circle(93,7,3)+fine('M14 23Q25 21 31 26M67 51Q79 50 85 43');
      case 'koi-pond':
        return repeat(6,i=>fine(`M5 ${9+i*8}Q19 ${23+i*8} 41 ${14+i*8}T94 ${11+i*8}`))+
          ink('M8 25Q24 34 44 24T94 20V31Q66 23 43 34T8 37Z')+paper('M22 34Q32 23 45 29Q38 37 22 34L16 30L17 37Z');
      case 'river-sky':
        return path('M16 39C-1 38 5 22 21 24C19 8 44 4 50 18C62 7 79 12 78 24C96 19 99 38 85 39ZM22 44H77M31 49H68')+
          ink('M31 24Q40 21 46 28Q51 21 61 23Q50 26 46 34Q42 27 31 24ZM67 55Q72 52 77 57Q81 52 87 55Q80 56 77 62Q75 58 67 55Z');
    }
  };
  return `<svg class="graph-figure" aria-hidden="true" viewBox="0 0 100 66" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round">${drawing()}</svg>`;
}
