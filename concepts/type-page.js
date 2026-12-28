// Regroup the live sculpture into the title and dot leaders of the contents.
// The moving layer is temporary. The finished list is ordinary selectable HTML.
function typeContents(source,places,group){
  const {cell,letters}=source;
  const {heading,leaders,origin={left:0,top:0}}=places;
  const title=typeHeadings[group];
  const pitch=Math.min(heading.height/8.5,heading.width/(title.length*6));
  const unit=Math.min(cell,pitch*.39);
  const positions=typeWord(title,heading.left+heading.width/2,heading.top+heading.height/2,pitch,unit);
  const keys=letters.filter(p=>p.alpha>.5).sort((a,b)=>a.y-b.y||a.x-b.x);
  if(!keys.length)return null;
  const byRow=positions.sort((a,b)=>a.y-b.y||a.x-b.x);
  const glyphs=byRow.map((p,i)=>({...p,char:keys[Math.floor(i*keys.length/positions.length)].char,hot:true,alpha:1}));
  const headCount=glyphs.length;
  for(const box of leaders){
    for(let left=box.left;left<box.left+box.width-unit;left+=unit*1.65){
      glyphs.push({x:left,y:box.top+box.height*.5,char:'.',hot:false,alpha:.54});
    }
  }
  const sorted=letters.slice().sort((a,b)=>a.y-b.y||a.x-b.x);
  const paths=sorted.map((p,i)=>{
    const target=Math.floor(i*glyphs.length/sorted.length);
    const finish=glyphs[target];
    const primary=i===0||Math.floor((i-1)*glyphs.length/sorted.length)!==target;
    return {p,finish,primary,delay:.14*i/sorted.length+.09*((p.id??i)%17)/17};
  });
  function movement(t){
    const moving=[];
    for(const {p,finish,primary,delay} of paths){
      const f=easeType((t-delay)/.76);
      if(f===1&&!primary)continue;
      const arc=Math.sin(Math.PI*f);
      moving.push({
        x:(p.x+origin.left)*(1-f)+finish.x*f+arc*(p.x-source.width*.5)*.44,
        y:(p.y+origin.top)*(1-f)+finish.y*f-arc*source.height*.13,
        hot:f>.31?finish.hot:p.hot,
        char:f<.63?p.char:finish.char,
        alpha:primary?p.alpha+(finish.alpha-p.alpha)*f:p.alpha*(1-f)
      });
    }
    return moving;
  }
  return {unit,movement,heading:glyphs.slice(0,headCount)};
}

function flyType(plan,snapshot,night,parent,reverse,finish){
  const pixel=Math.min(2,devicePixelRatio);
  const overlay=document.createElement('canvas');
  overlay.className='in-flight';
  overlay.setAttribute('aria-hidden','true');
  overlay.width=Math.round(innerWidth*pixel);
  overlay.height=Math.round(innerHeight*pixel);
  const g=overlay.getContext('2d');
  g.scale(pixel,pixel);
  parent.append(overlay);
  let frame;
  const start=performance.now();
  function stop(){
    cancelAnimationFrame(frame);
    if(overlay.isConnected){
      overlay.remove();
      finish();
    }
  }
  function step(now){
    const progress=Math.min(1,Math.max(0,(now-start)/(reverse?640:820)));
    const t=reverse?1-progress:progress;
    g.clearRect(0,0,innerWidth,innerHeight);
    paintLetters(g,plan.movement(t),snapshot.cell+(plan.unit-snapshot.cell)*t,night);
    if(progress<1)frame=requestAnimationFrame(step);
    else stop();
  }
  step(start);
  return stop;
}

function openTypePage(surface,canvas,snapshot,group,night,animate){
  const heading=surface.querySelector('.ink-title');
  const page=surface.querySelector('.type-list');
  const panel=heading.getContext('2d');
  const pixel=Math.min(2,devicePixelRatio);
  let stop;
  function layout(fly){
    const box=heading.getBoundingClientRect();
    const title={left:0,top:0,width:box.width,height:box.height};
    if(!box.width||!box.height)return;
    const leaders=[...surface.querySelectorAll('.leader')].map(el=>el.getBoundingClientRect());
    const plan=typeContents(snapshot,{heading:fly?box:title,leaders,origin:canvas.getBoundingClientRect()},group);
    if(!plan)return;
    heading.width=Math.round(box.width*pixel);
    heading.height=Math.round(box.height*pixel);
    panel.setTransform(pixel,0,0,pixel,0,0);
    if(fly)panel.translate(-box.left,-box.top);
    paintLetters(panel,plan.heading,plan.unit,night);
    if(!fly)return;
    page.classList.add('forming');
    stop=flyType(plan,snapshot,night,surface,false,()=>page.classList.remove('forming'));
  }
  function settle(){stop?.()}
  function redraw(){settle();layout(false)}
  layout(animate);
  window.addEventListener('resize',redraw);
  window.addEventListener('scroll',settle,{once:true});
  return ()=>{
    settle();
    window.removeEventListener('resize',redraw);
    window.removeEventListener('scroll',settle);
  };
}
