// Stakes and Computation are editorial estimates.
// They describe the work on display, never the author's time or effort.
// Horizontal: consequences of a wrong result. Vertical: role of computation.
const chartPlacements={
  'additive-effect':[3,3],
  'rhino-agent-harness':[7,7],
  stackmix:[9,9],
  bitflip:[1,3],
  flywheel:[6,6],
  'canti-lever-house':[5,2],
  'timber-stm':[6,7],
  notra:[5,4],
  floralis:[8,3],
  'glass-bridge':[10,6],
  'dove-wave':[5,8],
  'prototype-to-massing':[7,10],
  'ai-layout':[9,9],
  'residential-program-responsive-facade-layout':[9,6],
  'synchronisation-to-the-rhino-ecosystem':[8,5],
  'linkage-to-rhino-blocks':[7,4],
  natalie:[10,8],
  'natalie-ui':[5,5],
  'unit-demising-calculation':[9,8],
  'unit-stack-calculation':[10,9],
  'floor-types':[8,9],
  'room-layout-solver':[9,10],
  floorcheck:[7,8],
  resibench:[6,9],
  'rhino-worktree-launcher':[6,5],
  'long-mission-orchestrator':[5,7],
  'knowledge-ratchet':[4,4],
  'agent-usage-stat':[3,5],
  'the-paved-world':[4,0],
  'the-eyeball-line':[3,0],
  'everything-was-a-cache':[2,0],
  'website-renovation-signpost':[2,7],
  'burning-type':[1,9],
  'koi-pond':[0,7],
  swimming:[0,9],
  'river-sky':[1,8]
};

function mountRiverChart(leaf,items,group,old,state){
  const local=w=>group<0||w.group===group;
  const works=items.filter(local);
  const names=new Map(Object.values(graphWorks));
  for(const [slug,name] of Object.entries({
    'canti-lever-house':'Lever House','prototype-to-massing':'Prototype','timber-stm':'Statics',
    'residential-program-responsive-facade-layout':'Façade','unit-demising-calculation':'Demising',
    'rhino-worktree-launcher':'Launcher','knowledge-ratchet':'Agent memory',
    'everything-was-a-cache':'Cache','the-paved-world':'Paved World','the-eyeball-line':'Eyeball Line'
  }))names.set(slug,name);
  const compactNames={
    'canti-lever-house':'Lever','unit-stack-calculation':'Stack',
    'linkage-to-rhino-blocks':'Blocks','synchronisation-to-the-rhino-ecosystem':'Sync',
    'room-layout-solver':'Rooms','floor-types':'Floors','long-mission-orchestrator':'Mission',
    'agent-usage-stat':'Usage','the-paved-world':'Paved','the-eyeball-line':'Eyeball','burning-type':'Type'
  };
  const dates=items.map(indexTimestamp);
  const first=Math.min(...dates),last=Math.max(...dates);
  const month=(time,day)=>new Date(time).toLocaleDateString('en-US',{
    timeZone:'UTC',month:'short',year:'numeric',day:day?'numeric':undefined
  });
  const workDate=w=>indexMonths[w.slug]?month(indexTimestamp(w),w.day):String(w.year);
  const links=new Map(items.map(w=>[w,riverNotes.filter(([a,b])=>a===w.slug||b===w.slug).length]));
  const maximum=4*Math.ceil(Math.max(...links.values())/4);
  const dateTicks=[[0,month(first)],[1,month(last)]];
  for(let year=new Date(first).getUTCFullYear()+1;Date.UTC(year,0)<last;year++){
    const offset=(Date.UTC(year,0)-first)/(last-first);
    if(offset>.2&&offset<.8)dateTicks.splice(-1,0,[offset,String(year)]);
  }
  const scales={
    stakes:{name:'Stakes',ticks:[[0,'At play'],[1,'Design decisions']],at:w=>chartPlacements[w.slug][0]/10},
    computation:{name:'Computation',ticks:[[0,'Prose'],[1,'Algorithms']],at:w=>chartPlacements[w.slug][1]/10},
    date:{name:'Date',ticks:dateTicks,at:w=>(indexTimestamp(w)-first)/(last-first)},
    links:{name:'Connections',ticks:Array.from({length:5},(_,i)=>[i/4,String(i*maximum/4)]),at:w=>links.get(w)/maximum},
    section:{name:'Section',ticks:typeNames.map((name,i)=>[i/3,name]),at:w=>w.group/3}
  };
  const initial=works.find(w=>w.slug===(['natalie','floor-types','the-paved-world','swimming'][group]||'swimming'));
  state.x??='stakes';
  state.y??='computation';
  state.work=old||[state.work,initial].find(w=>w&&local(w));
  const axes=['x','y'];
  const controls=axes.map(axis=>{
    const title=axis==='x'?'Horizontal axis':'Vertical axis';
    return `<button class="chart-axis axis-${axis}" aria-haspopup="listbox" aria-expanded="false"
        aria-controls="chart-menu-${axis}" aria-label="${title}">
        <span></span><svg viewBox="0 0 12 7" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor"/></svg>
      </button>
      <div class="chart-menu menu-${axis}" role="listbox" aria-label="${title}" id="chart-menu-${axis}" hidden>
        ${Object.entries(scales).map(([key,scale])=>
          `<button role="option" tabindex="-1" data-metric="${key}">${scale.name}</button>`).join('')}
      </div>`;
  }).join('');
  const sheet=document.createElement('div');
  sheet.className='river-spread river-chart';
  sheet.innerHTML=`
    <nav class="graph-sections" aria-label="Chart sections">${['All',...typeNames].map((title,i)=>
      `<a href="#river/${i?title.toLowerCase():'index'}" ${group===i-1?'aria-current="page"':''}>${title}</a>`).join('')}</nav>
    <div class="river-heading"><h2><span>${typeNames[group]||'Index'}</span><sup>${works.length}</sup></h2>${riverViewSwitch('chart',true)}</div>
    <div class="chart-caption" aria-live="polite"></div>
    <div class="chart-field">
      <div class="chart-plot" role="group" aria-label="Works">
        ${controls}
        <div class="chart-scale-y" aria-hidden="true"></div>
        <div class="chart-indicator indicator-y" aria-hidden="true"></div>
        <div class="chart-scroll">
          <div class="chart-surface">
            <div class="chart-scale-x" aria-hidden="true"></div>
            <div class="chart-indicator indicator-x" aria-hidden="true"></div>
          </div>
        </div>
      </div>
    </div>
    <details class="chart-key"><summary>How the axes work</summary>
      <p>Stakes and Computation are editorial estimates. What depends on the result? How much of the work happens in code?</p>
      <p>Date tracks when the work was made. Connections counts direct links across the portfolio.</p>
      <p>Pictures move apart where they overlap. Red ticks mark the selected work’s exact values. Pale thumbnails belong to other sections.</p>
    </details>${group<0?architectureArchive():''}`;
  leaf.append(sheet);
  const plot=sheet.querySelector('.chart-plot');
  const scroller=plot.querySelector('.chart-scroll');
  const caption=sheet.querySelector('.chart-caption');
  const surface=plot.querySelector('.chart-surface');
  const indicatorX=plot.querySelector('.indicator-x');
  const indicatorY=plot.querySelector('.indicator-y');
  scroller.onscroll=showEdges;
  function showEdges(){
    const remaining=scroller.scrollWidth-scroller.clientWidth-scroller.scrollLeft;
    scroller.classList.toggle('more-left',scroller.scrollLeft>1);
    scroller.classList.toggle('more-right',remaining>1);
  }
  const points=items.map(w=>{
    const button=document.createElement('button');
    button.className='chart-mark'+(local(w)?'':' outside');
    button.dataset.slug=w.slug;
    button.title=w.name;
    button.innerHTML=`${riverThumbnailArt(w)}<span class="chart-label">${names.get(w.slug)}</span>`;
    button.onclick=()=>choose(w);
    button.onfocus=()=>{if(button.matches(':focus-visible'))choose(w)};
    surface.append(button);
    button.setAttribute('aria-label',`${w.name}, ${workDate(w)}, ${links.get(w)} connections`);
    return {w,button,label:button.querySelector('.chart-label')};
  });
  let visibleWidth=0;
  const menus=axes.map(key=>chartAxisMenu(plot,key,value=>{
    if(value===state[key])return;
    const other=key==='x'?'y':'x';
    if(value===state[other])state[other]=state[key];
    state[key]=value;
    layout(true);
  }));
  function choose(w){
    state.work=w;
    for(const point of points)point.button.setAttribute('aria-pressed',point.w===w);
    annotate();
  }
  function describe(w){
    const description=w.caption||riverCaptions[w.slug];
    const count=links.get(w);
    const context=[typeNames[w.group],workDate(w)];
    if([state.x,state.y].includes('links'))context.push(count+(count===1?' link':' links'));
    caption.innerHTML=`
      ${riverVignette(w.slug)}
      <div><div class="chart-credit">${context.join(' &nbsp;·&nbsp; ')}</div>
      <a class="chart-read" href="#river/${group<0?'index':typeNames[group].toLowerCase()}/${w.slug}">${w.name} ${arrow}</a>
      <p>${description}</p></div>`;
  }
  function layout(metricChanged=false){
    const width=surface.clientWidth,height=surface.clientHeight;
    if(!width||!height)return;
    const compact=width<470||height<360;
    const size=Math.round(Math.min(100,Math.max(36,width*.069),Math.max(34,height*.106)));
    plot.style.setProperty('--thumb',size+'px');
    for(const {label,w} of points){
      const text=(compact&&compactNames[w.slug])||names.get(w.slug);
      if(label.textContent!==text)label.textContent=text;
    }
    const gap=compact?6:8;
    const dx=Math.max(...points.map(p=>p.button.offsetWidth))+gap;
    const dy=points[0].button.offsetHeight+gap;
    const top=size/3+gap/2;
    const xAt=value=>dx/2+value*(width-dx);
    const yAt=value=>top+(1-value)*(height-dy);
    for(const [i,key] of axes.entries()){
      const scale=scales[state[key]];
      const rules=plot.querySelector('.chart-scale-'+key);
      rules.replaceChildren();
      menus[i].update(state[key],scale.name);
      for(const [value,text] of scale.ticks){
        const position=key==='x'?`left:${xAt(value)}px`:`top:${yAt(value)}px`;
        rules.insertAdjacentHTML('beforeend',`<span class="chart-tick tick-${key}" style="${position}">${text}</span>`);
      }
    }
    for(const p of points){
      p.trueX=xAt(scales[state.x].at(p.w));
      p.trueY=yAt(scales[state.y].at(p.w));
    }
    spreadThumbnails(points,dx,dy,xAt(0),xAt(1),yAt(1),yAt(0));
    for(const p of points){
      p.button.style.transform=`translate(${p.x}px,${p.y-size/3}px) translateX(-50%)`;
    }
    // Mobile browser chrome can change the height during a swipe.
    if(metricChanged||visibleWidth!==scroller.clientWidth){
      visibleWidth=scroller.clientWidth;
      const selected=points.find(p=>p.w===state.work);
      const offset=selected.x-scroller.scrollLeft;
      if(offset<dx/2||offset>visibleWidth-dx/2)scroller.scrollLeft=selected.x-visibleWidth/2;
    }
    showEdges();
    annotate();
  }
  function annotate(){
    const active=points.find(p=>p.w===state.work);
    describe(active.w);
    if(active.trueX===undefined)return;
    indicatorX.style.left=active.trueX+'px';
    indicatorY.style.top=active.trueY+'px';
  }
  choose(state.work);
  layout();
  const observer=new ResizeObserver(()=>layout());
  observer.observe(surface);
  observer.observe(scroller);
  return ()=>{
    observer.disconnect();
    for(const menu of menus)menu.destroy();
  };
}

// Separate overlapping pairs along the axis requiring the smallest shift.
// An edge can pin one picture, so let its neighbor absorb the remaining move.
function spreadThumbnails(points,dx,dy,left,right,top,bottom){
  for(const p of points){
    p.x=p.trueX;
    p.y=p.trueY;
  }
  function separate(a,b,key,distance,low,high){
    if(a[key]>b[key])[a,b]=[b,a];
    const center=(a[key]+b[key])/2;
    a[key]=Math.max(low,Math.min(high-distance,center-distance/2));
    b[key]=a[key]+distance;
  }
  for(let pass=0;pass<80;pass++){
    let moved=false;
    for(let i=0;i<points.length;i++){
      const p=points[i];
      for(let j=0;j<i;j++){
        const q=points[j];
        const x=dx-Math.abs(p.x-q.x),y=dy-Math.abs(p.y-q.y);
        if(x<.1||y<.1)continue;
        if(x<y)separate(p,q,'x',dx,left,right);
        else separate(p,q,'y',dy,top,bottom);
        moved=true;
      }
    }
    if(!moved)return;
  }
  // Dense clusters with coincident values can jam against a boundary.
  // Seed those layouts from the perimeter in, then relax toward the data.
  const margin=p=>Math.min(p.trueX-left,right-p.trueX,p.trueY-top,bottom-p.trueY);
  const ordered=points.slice().sort((a,b)=>margin(a)-margin(b)||a.trueX-b.trueX);
  const placed=[];
  for(const p of ordered){
    let best=Infinity;
    const xs=[p.trueX,left,right],ys=[p.trueY,top,bottom];
    for(const q of placed){
      xs.push(q.x-dx,q.x+dx);
      ys.push(q.y-dy,q.y+dy);
    }
    for(const x of xs){
      if(x<left-.01||x>right+.01)continue;
      for(const y of ys){
        if(y<top-.01||y>bottom+.01)continue;
        const cost=(x-p.trueX)**2+(y-p.trueY)**2;
        if(cost>=best)continue;
        if(placed.some(q=>Math.abs(q.x-x)<dx-.01&&Math.abs(q.y-y)<dy-.01))continue;
        best=cost;
        p.x=x;
        p.y=y;
      }
    }
    if(!Number.isFinite(best)){
      // If the gaps are too fragmented, give the relaxation below a
      // non-overlapping starting point ordered by vertical position.
      const cols=Math.max(1,Math.floor((right-left)/dx)+1);
      const rows=Math.ceil(points.length/cols);
      ordered.sort((a,b)=>a.trueY-b.trueY).forEach((point,i)=>{
        point.x=left+(i%cols)*(right-left)/Math.max(1,cols-1);
        point.y=top+Math.floor(i/cols)*(bottom-top)/Math.max(1,rows-1);
      });
      break;
    }
    placed.push(p);
  }
  // With coincident dates or link counts, an earlier placement can stand
  // between another work and its anchor. Exchange positions if both together
  // can travel less, then slide them back towards their own coordinates.
  for(let pass=0;pass<points.length;pass++){
    let moved=false;
    for(const p of ordered){
      for(const q of ordered){
        if((p.x-q.x)*(p.trueX-q.trueX)+(p.y-q.y)*(p.trueY-q.trueY)<-.01){
          [p.x,q.x]=[q.x,p.x];
          [p.y,q.y]=[q.y,p.y];
          moved=true;
        }
      }
      let x=p.trueX,y=p.trueY;
      for(const q of ordered){
        if(q===p||Math.abs(p.y-q.y)>=dy-.01)continue;
        x=p.x<q.x?Math.min(x,q.x-dx):Math.max(x,q.x+dx);
      }
      for(const q of ordered){
        if(q===p||Math.abs(x-q.x)>=dx-.01)continue;
        y=p.y<q.y?Math.min(y,q.y-dy):Math.max(y,q.y+dy);
      }
      if(Math.abs(x-p.x)+Math.abs(y-p.y)>.01)moved=true;
      p.x=x;
      p.y=y;
    }
    if(!moved)break;
  }
}

function chartAxisMenu(plot,axis,change){
  const trigger=plot.querySelector('.axis-'+axis);
  const menu=plot.querySelector('.menu-'+axis);
  const options=[...menu.querySelectorAll('button')];
  const outside=e=>{
    if(!menu.contains(e.target)&&!trigger.contains(e.target))close(false);
  };
  function close(restore=true){
    menu.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    document.removeEventListener('pointerdown',outside);
    document.removeEventListener('focusin',outside);
    if(restore)trigger.focus({preventScroll:true});
  }
  function open(){
    trigger.setAttribute('aria-expanded','true');
    menu.hidden=false;
    menu.querySelector('[aria-selected=true]').focus({preventScroll:true});
    document.addEventListener('pointerdown',outside);
    document.addEventListener('focusin',outside);
  }
  trigger.onclick=()=>menu.hidden?open():close();
  trigger.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open()}
  };
  menu.onclick=e=>{
    const option=e.target.closest('[data-metric]');
    if(!option)return;
    close();
    change(option.dataset.metric);
  };
  menu.onkeydown=e=>{
    if(e.key==='Escape'){
      e.stopPropagation();
      close();
      return;
    }
    if(e.key==='Tab'){close();return}
    const i=options.indexOf(document.activeElement);
    const next={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:options.length-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();
    options[(next+options.length)%options.length].focus({preventScroll:true});
  };
  return {
    update(value,name){
      trigger.querySelector('span').textContent=name;
      trigger.setAttribute('aria-label',menu.getAttribute('aria-label')+', '+name);
      for(const option of options)option.setAttribute('aria-selected',option.dataset.metric===value);
    },
    destroy:()=>close(false)
  };
}
