// The short line occupies the same corner as the question on the cover.
const riverCaptions={
  'website-renovation-signpost':'A holding page that redraws itself while you wait.',
  'agent-usage-stat':'How to draw a working day when several agents share the same hour.',
  'rhino-worktree-launcher':'Running two builds of the same plug-in side by side in Rhino.',
  'knowledge-ratchet':'Claude Memento and Knowledge Ratchet. What if the same bug comes back under a different name?',
  'long-mission-orchestrator':'What can an overnight coding agent learn from the edits I make over breakfast?',
  'prototype-to-massing':'Which part of a tower should inherit a particular façade detail?',
  'floor-types':'How few floor plans can fit 814 apartments into 55 stories?',
  'timber-stm':'Following the path of a load through a timber frame.',
  'notra':'A coffee table as a test for a timber space frame.',
  'floorcheck':'Two rooms can be connected even if one is too narrow to use.',
  'resibench':'What happens when a coding agent draws an apartment plan?',
  'the-paved-world':'How much of an agent’s intelligence belongs to the road beneath it?',
  'everything-was-a-cache':'What podcast feeds and software interfaces had in common.',
  'the-eyeball-line':'Why does the price of AI change when we stop watching?',
  'canti-lever-house':'What would it take to make the glass podium of Lever House float?',
  'natalie':'A common set of design tools for architects at SOM.',
  'ai-layout':'Taking a façade from a single sample to an entire building.',
  'synchronisation-to-the-rhino-ecosystem':'Keeping the detail in step as the massing changes.',
  'linkage-to-rhino-blocks':'How a façade keeps track of its parts.',
  'residential-program-responsive-facade-layout':'Letting each room shape the façade outside it.',
  'unit-stack-calculation':'Turning a mix of apartments into a stack of floors.',
  'unit-demising-calculation':'Can every apartment reach both the corridor and the façade?',
  'room-layout-solver':'Fitting rooms and the paths between them inside a fixed outline.'
};

const bankDuration=980;

// Print the banks once at thumbnail scale. A paper stencil keeps the
// original image legible without a running canvas for every entry.
function riverThumbnail(work,index){
  const width=54,height=34;
  const edges={width,height,step:1,dx:index*17,dy:0,horizontal:true};
  // Stagger the wobble from opposite corners. Extend the outermost
  // paper cells by one step so moving inward never opens a seam.
  const banks=[[],[]];
  for(let x=0;x<width;x++){
    for(let y=0;y<height;y++){
      // Let the corners break up, leaving a quiet edge at the centre.
      if(y>8&&y<height-8)continue;
      const {upper,lower}=printBanks(edges,x,y);
      const u=x/width;
      if(upper+5*u-1>=0&&lower+5*(1-u)-1>=0)continue;
      const bottom=y>height/2;
      const bank=banks[bottom?1:0];
      const strip=Math.floor((bottom?width-1-x:x)/2);
      const outer=y===0||y===height-1;
      bank[strip]=(bank[strip]||'')+`M${x} ${y===0?-1:y}h1v${outer?2:1}h-1Z`;
    }
  }
  const paper=banks.map((bank,i)=>`<g style="--step:${(i?1:-1)*100/height}%">${bank.map((d,n)=>
    `<path style="--strip:${n}" d="${d}"/>`).join('')}</g>`).join('');
  return riverThumbnailArt(work,`<svg class="river-paper" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" shape-rendering="crispEdges" fill="var(--bg)">${paper}</svg>`);
}

function riverThumbnailArt(work,stencil=''){
  const art=work.image?`<img loading="lazy" src="${asset(work,riverFigures[work.slug]?.preview)}" alt="">`:planIllustration(work.slug);
  return `<span class="river-thumb" data-work="${work.slug}" aria-hidden="true">${art}${stencil}</span>`;
}

// The two papers without cover images. One examines the width of an
// individual room, the other compares layouts inside a common outline.
function planIllustration(slug){
  if(slug!=='floorcheck'&&slug!=='resibench')return '';
  const room=`<path fill="#bd5d39" d="M154 33h54v114h-54z"/>
    <g fill="none" stroke="#282921" stroke-width="3">
      <path d="M49 33h159v114H49zM49 91h41m15 0h17v56m32-114v81m0 16v17M99 33v35h55"/>
      <path stroke-width="1" d="M154 130h16a16 16 0 0 0-16-16M90 91v15a15 15 0 0 0 15-15"/>
    </g>
    <path stroke="#fffaf0" fill="none" stroke-width="1.6" d="M161 88h40m-6-6 6 6-6 6m-28 0-6-6 6-6"/>`;
  const plans=[24,42,56].map((x,i)=>`<g transform="translate(${18+i*92} 44)">
    <path fill="${['#5c8880','#d79b54','#c76847'][i]}" d="M0 0h${x}v38H0z"/>
    <path fill="none" stroke="#efe9d9" stroke-width="2" d="M0 0h80v92H0zM${x} 0v38H0M${x} 38h9m9 0H80M39 92V60H0M39 60h10m10 0h21"/>
  </g>`).join('');
  return `<svg viewBox="0 0 300 180" style="background:${slug==='floorcheck'?'#e3ddce':'#292c2a'}">
    ${slug==='floorcheck'?`<g transform="translate(21 0)">${room}</g>`:plans}
  </svg>`;
}

// The list clips pictures to a sloping bank. Fit diagrams and interfaces
// inside it, using the original margin as the surrounding field. Optional
// source rectangles isolate the subject from adjacent panels and toolbars.
const riverFigures={
  'burning-type':{crop:[510,464,900,1220]},
  'knowledge-ratchet':{},
  'rhino-worktree-launcher':{paper:'#f4f5f7'},
  'agent-usage-stat':{preview:'dial.svg',paper:'#152726',round:true,large:true},
  'long-mission-orchestrator':{inset:2},
  'flywheel':{crop:[0,211,956,796],inset:12},
  'floor-types':{crop:[140,98,866,1210],large:true},
  'canti-lever-house':{preview:'fig-10.jpg'},
  'natalie':{},
  'unit-demising-calculation':{crop:[22,22,1338,852],paper:'#0a0a0a'},
  'unit-stack-calculation':{crop:[430,0,740,862],paper:'#9ca1a9'},
  'room-layout-solver':{crop:[435,0,730,938],paper:'#9ca1a9'},
  'residential-program-responsive-facade-layout':{crop:[532,174,620,482],paper:'#fff'},
  'ai-layout':{crop:[536,220,932,590],paper:'#9ca3a9'}
};

function printFigure(plate,image,figure,edges,tiles,columns){
  const {width:w,height:h,horizontal,step}=edges;
  const {crop=[0,0,image.width,image.height],paper,inset=0,large,round}=figure;
  if(paper){
    plate.fillStyle=paper;
    plate.fillRect(0,0,w,h);
  }else{
    plate.drawImage(image,inset,inset,1,1,0,0,w,h);
  }
  const [sx,sy,sw,sh]=crop;
  // On wide plates the tower can sit farther left, where the lower bank
  // leaves room for the legend. Keep the round dial centred over the bank.
  const shift=large&&!round&&w>=h;
  const cx=w*(horizontal?.5:shift?.62:.66),cy=h*(horizontal?.5:.32);
  const span=horizontal?.86:large?.68:.54;
  const rise=horizontal?(large?.86:.74):(large?.60:.50);
  let scale=Math.min(w*span/sw,h*rise/sh);
  // Fit inside the permanent cells, with half a tile to spare. The dial
  // can use the empty corners of its square without losing hour labels.
  for(let i=0;i<tiles.length;i++){
    if(tiles[i]===1)continue;
    const dx=Math.abs(cx+edges.dx-(i%columns+.5)*step)-step;
    const dy=Math.abs(cy+edges.dy-(Math.floor(i/columns)+.5)*step)-step;
    const limit=round?Math.hypot(Math.max(0,dx)/sw,Math.max(0,dy)/sh):Math.max(dx/sw,dy/sh);
    scale=Math.min(scale,2*limit);
  }
  const width=sw*scale,height=sh*scale;
  plate.drawImage(image,sx,sy,sw,sh,cx-width/2,cy-height/2,width,height);
}

// Place the subject of each photograph in the open part of the bank.
const riverFocalPoints={
  'the-paved-world':.72,
  'everything-was-a-cache':.42,
  'the-eyeball-line':.33
};

function riverPrint(canvas,banks,onPrint){
  const ctx=canvas.getContext('2d');
  const source=document.createElement('canvas');
  const plate=source.getContext('2d');
  let frame,work,image,disposed=false,printed=false;
  let cells=[],step,tiles,columns;
  let fringe=[],hoverFrame,hovered=false;
  let crossing,edges,progress;
  if(banks){
    crossing=crossingCanvas(banks);
    crossing.getContext('2d').drawImage(banks.canvas,0,0);
    canvas.after(crossing);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);

  function show(w){
    work=w;
    image=null;
    if(!w.image){compose();return}
    const img=new Image();
    img.onload=()=>{
      if(disposed||work!==w)return;
      image=img;
      compose();
    };
    img.onerror=()=>{if(!disposed&&work===w)compose()};
    img.src=asset(w,riverFigures[w.slug]?.preview);
  }
  function destroy(){
    disposed=true;
    cancelAnimationFrame(frame);
    cancelAnimationFrame(hoverFrame);
    finishCrossing();
    observer.disconnect();
  }
  function snapshot(){
    if(!printed)return null;
    // The moving banks start at the visible print, including a partly
    // completed hover change or a mobile page scrolled down the list.
    const rect=canvas.getBoundingClientRect();
    const scale=Math.min(2,devicePixelRatio);
    return {canvas,edges:{...edges,oy:Math.round(rect.top*scale)}};
  }
  function finishCrossing(){
    crossing?.remove();
    crossing=banks=progress=null;
  }
  function reverse(home,done){
    // Carry the actual print (including a partially drawn preview) back
    // to the cover. Leave the section's links and layout behind.
    const from=crossing?progress?.():1;
    if(!printed||!from)return null;
    const rect=canvas.getBoundingClientRect();
    const layer=document.createElement('div');
    layer.className='river-return';
    home.canvas.parentElement.style.setProperty('--return-elapsed',((1-from)*bankDuration)+'ms');
    layer.inert=true;
    const overlay=crossingCanvas(home);
    if(crossing)overlay.getContext('2d').drawImage(crossing,0,0);
    Object.assign(canvas.style,{left:rect.left+'px',top:rect.top+'px',
      width:rect.width+'px',height:rect.height+'px'});
    layer.append(canvas,overlay);
    home.canvas.after(layer);
    shiftBanks(overlay,home,edges,done,from);
    return layer;
  }
  // Transparent paper around the illustration is not part of its link.
  function onPaper(event){
    if(!edges)return true;
    const x=Math.floor((event.offsetX*canvas.width/canvas.clientWidth+edges.dx)/step);
    const y=Math.floor((event.offsetY*canvas.height/canvas.clientHeight+edges.dy)/step);
    return !tiles?.[y*columns+x];
  }
  canvas.onpointermove=e=>{
    const inside=!onPaper(e);
    canvas.style.cursor=inside?'pointer':'default';
    if(e.pointerType!=='touch')hoverBank(inside);
  };
  canvas.onpointerleave=()=>hoverBank(false);
  canvas.onclick=e=>{if(onPaper(e))e.stopPropagation()};
  // Only the two rows of cells just beyond the print move. Update
  // the hit map at the same instant that each square appears or clears.
  function hoverBank(inside){
    if(inside===hovered||!printed||crossing)return;
    if(inside&&reduced.matches)return;
    hovered=inside;
    cancelAnimationFrame(hoverFrame);
    const start=performance.now();
    function sweep(now){
      const t=reduced.matches?1:(now-start)/380;
      for(const {x,y,key,at} of fringe){
        if((inside?at:1-at)>t||Boolean(tiles[key])===inside)continue;
        if(inside)ctx.drawImage(source,x,y,step,step,x,y,step,step);
        else ctx.clearRect(x,y,step,step);
        // Hover-only cells are clickable but cannot support a permanent figure.
        tiles[key]=inside?2:0;
      }
      if(t<1)hoverFrame=requestAnimationFrame(sweep);
    }
    hoverFrame=requestAnimationFrame(sweep);
  }
  function resize(){
    const {width,height,left,top}=canvas.getBoundingClientRect();
    const scale=Math.min(2,devicePixelRatio);
    if(edges&&crossing)finishCrossing();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(hoverFrame);
    hovered=false;
    fringe=[];
    canvas.width=source.width=Math.round(width*scale);
    canvas.height=source.height=Math.round(height*scale);
    step=banks?.step||Math.round(Math.max(5,Math.min(innerWidth/98,innerHeight/64))*scale);
    printed=false;
    cells=[];
    const horizontal=width>=innerWidth*.95;
    // Snap the print to the viewport grid, including partial cells at
    // its top and left, so the last moving frame and the still agree.
    const ox=Math.round(left*scale),oy=Math.round((top+(horizontal?scrollY:0))*scale);
    const dx=ox%step,dy=oy%step;
    edges={ox,oy,dx,dy,width:canvas.width,height:canvas.height,horizontal,step};
    columns=Math.ceil((canvas.width+dx)/step);
    tiles=new Uint8Array(columns*Math.ceil((canvas.height+dy)/step));
    for(let y=-dy,j=0;y<canvas.height;y+=step,j++){
      for(let x=-dx,i=0;x<canvas.width;x+=step,i++){
        const cell=printBanks(edges,x,y);
        if(cell.upper>0&&cell.lower>0){
          cells.push({x,y,order:cell.order});
          tiles[j*columns+i]=1;
        }else{
          const depth=-Math.min(cell.upper,cell.lower);
          if(depth<2)fringe.push({x,y,key:j*columns+i,at:.6*cell.order+.2*depth});
        }
      }
    }
    cells.sort((a,b)=>a.order-b.order);
    if(work&&(image||!work.image))compose();
  }
  function compose(){
    if(!cells.length)return;
    hoverBank(false);
    cancelAnimationFrame(frame);
    const {width:w,height:h}=canvas;
    const wide=w>h*1.3;
    const figure=work.image?.endsWith('.svg')?{inset:8}:riverFigures[work.slug];
    const pixelPond=work.slug==='koi-pond';
    const feeding=image&&(pixelPond||work.slug==='swimming');
    plate.fillStyle=pixelPond?'#21211e':'#21221f';
    plate.fillRect(0,0,w,h);
    if(feeding){
      // Hold the pellet in place as the reader moves between the two essays.
      const size=edges.horizontal?Math.min(w*1.15,h*1.42):Math.min(w*.97,h*1.03);
      const x=w*(edges.horizontal?.5:.59)-size*.008;
      const y=h*(edges.horizontal?.5:.43)-size*.03;
      const side=pixelPond?size*.64:size;
      plate.imageSmoothingEnabled=!pixelPond;
      plate.drawImage(image,x-side*(pixelPond?.4665:.492),y-side*(pixelPond?.4576:.47),side,side);
      plate.imageSmoothingEnabled=true;
    }else if(image&&work.slug==='website-renovation-signpost'&&h>w*.84){
      // Keep the original sign intact on tall pages, continuing its
      // repeated field above and below with strips from the same image.
      const height=Math.round(w*.84);
      const width=height*image.width/image.height;
      const x=.62*w-width/2,y=Math.round(.42*h-height/2);
      const band=Math.max(1,Math.floor(height/3));
      plate.drawImage(image,x,y,width,height);
      for(let dy=y-band;dy>-band;dy-=band)
        plate.drawImage(image,0,0,image.width,image.height/3,x,dy,width,band);
      for(let dy=y+height;dy<h;dy+=band)
        plate.drawImage(image,0,image.height*2/3,image.width,image.height/3,x,dy,width,band);
    }else if(image&&work.slug==='canti-lever-house'){
      // Anchor the podium, 54% down the section, near mid-height on tall
      // screens. Lift it on wide screens to clear the lower bank.
      const width=edges.horizontal?w:Math.max(w*1.38,h*1.57);
      const height=width*image.height/image.width;
      const podiumY=Math.max(.38,Math.min(.46,.58-.2*w/h));
      const x=edges.horizontal?0:Math.max(w*.52-width*.584,w*.95-width*.836);
      const y=edges.horizontal?(h-height)*.55:h*podiumY-height*.54;
      plate.fillStyle='#000';
      plate.fillRect(0,0,w,h);
      plate.drawImage(image,x,y,width,height);
    }else if(image&&figure){
      printFigure(plate,image,figure,edges,tiles,columns);
    }else if(image&&work.slug==='additive-effect'){
      // Keep the rooftop printer in view above the skyline.
      const scale=Math.max(w*(edges.horizontal?1:1.95)/image.width,h/image.height);
      plate.drawImage(image,0,0,image.width*scale,image.height*scale);
    }else if(image){
      const scale=Math.max(w/image.width,h/image.height);
      const width=image.width*scale,height=image.height*scale;
      const center=edges.horizontal?.5:(riverFocalPoints[work.slug]??.5);
      const x=Math.min(0,w*(wide?.5:.59)-width*center);
      const y=Math.min(0,h*(wide?.5:.43)-height*.5);
      plate.drawImage(image,Math.max(w-width,x),Math.max(h-height,y),width,height);
    }else{
      // Text-only pieces use a passage from the work in place of a figure.
      const passage=work.text.split(/(?<=\.) /).slice(0,2).join(' ');
      const size=Math.min(w*.047,h*.078);
      plate.fillStyle='#f4f3ee';
      plate.font='400 '+size+'px Centaur, "Times New Roman", serif';
      const lines=[''];
      for(const word of passage.split(' ')){
        const line=(lines.at(-1)+' '+word).trim();
        if(plate.measureText(line).width>w*(wide?.8:.52))lines.push(word);
        else lines[lines.length-1]=line;
      }
      lines.forEach((line,i)=>plate.fillText(line,w*(wide?.1:.39),h*(wide?.5:.42)+(i-lines.length*.5+.8)*size*1.1));
    }
    // Replace each tile exactly once, so even a change mid-wipe can carry
    // on from the current print without a blank frame or a crossfade.
    const start=performance.now();
    const duration=reduced.matches||crossing||onPrint?0:printed?300:540;
    let cursor=0;
    function reveal(now){
      const until=duration?(now-start)/duration:1;
      while(cursor<cells.length&&cells[cursor].order<=until){
        const {x,y}=cells[cursor++];
        ctx.drawImage(source,x,y,step,step,x,y,step,step);
      }
      if(cursor<cells.length)frame=requestAnimationFrame(reveal);
    }
    if(!printed&&crossing){
      if(reduced.matches)finishCrossing();
      else progress=shiftBanks(crossing,banks,edges,finishCrossing);
    }
    printed=true;
    reveal(start);
    if(onPrint){
      onPrint(snapshot());
      onPrint=null;
    }
  }
  return {show,destroy,reverse,snapshot};
}

function crossingCanvas(banks){
  const overlay=document.createElement('canvas');
  overlay.className='river-crossing';
  overlay.setAttribute('aria-hidden','true');
  overlay.width=banks.canvas.width;
  overlay.height=banks.canvas.height;
  return overlay;
}

// The next channel is the page itself. Its banks travel past the viewport,
// exposing the live article through the space where the print used to be.
function projectTurn(leaf,previousArticle,from){
  const layer=document.createElement('div');
  layer.className='river-turn';
  layer.inert=true;
  const reverse=!!previousArticle;
  if(reverse)layer.append(previousArticle);
  else leaf.querySelector('article').classList.add('through-banks');
  leaf.append(layer);
  let frame,t=from??(reverse?1:0),home=false;
  function remove(){
    cancelAnimationFrame(frame);
    layer.remove();
    layer.replaceChildren();
    if(home)leaf.hidden=true;
  }
  function start({canvas,edges}){
    if(!layer.isConnected)return;
    home=!!edges.upperBank;
    if(home)layer.classList.add('to-river');
    const scale=Math.min(2,devicePixelRatio);
    const mask=document.createElement('canvas');
    layer.append(mask);
    const w=mask.width=Math.round(layer.clientWidth*scale);
    const h=mask.height=Math.round(layer.clientHeight*scale);
    const {step,ox=0,horizontal}=edges;
    // Below a long mobile list the print may have scrolled completely
    // away. Start the lower bank at the top of the viewport in that case.
    const oy=home?0:Math.max(edges.oy,-edges.height);
    const mast=(home?canvas.parentElement:leaf).querySelector('.river-mast').getBoundingClientRect();
    const g=mask.getContext('2d');
    // Only a print needs a copy. At home the live river is underneath.
    let art;
    if(!home){
      art=document.createElement('canvas');
      art.width=canvas.width;
      art.height=canvas.height;
      art.getContext('2d').drawImage(canvas,0,0);
    }
    const extent=bank=>bank.reduce((run,d)=>Math.max(run,-d),1);
    const upperRun=home?extent(edges.upperBank):Math.max(1,(horizontal?oy+edges.height*.1:ox+edges.width*.36)/step+6);
    const lowerRun=home?extent(edges.lowerBank):Math.max(1,(h-oy-edges.height*(horizontal?.88:.58))/step+6);
    const cells=[];
    for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
      const k=cells.length;
      const cell=home?{upper:edges.upperBank[k],lower:edges.lowerBank[k]}:printBanks(edges,x-ox,y-oy);
      const wet=cell.upper>0&&cell.lower>0;
      const inside=!home&&wet&&x+step>ox&&y+step>oy&&x<ox+edges.width&&y<oy+edges.height;
      const seed=Math.sin(x*1.73+y*4.81)*43758.545;
      const noise=seed-Math.floor(seed)-.5;
      const upper=-cell.upper/upperRun,lower=-cell.lower/lowerRun;
      const run=upper>lower?upperRun:lowerRun;
      const sweep=Math.min(1,Math.max(upper,lower)+noise*1.6/run);
      // Carry the same two fronts past the banks into the river, keeping
      // the channel dark until the article has been fully covered.
      const edge=home?.375+.51*Math.max(-.48,sweep):.075+.81*Math.max(0,sweep);
      const enter=home&&wet?-1:edge;
      const headroom=Math.max(x-mast.right*scale,y-mast.bottom*scale);
      const width=Math.max(0,Math.min(1,headroom/(6*step)-.5));
      const leave=edge+width*Math.min(.1,4/run);
      const dissolve=inside?.035+.18*(1-cell.order):0;
      cells.push({x,y,inside,enter,leave,dissolve,state:-1});
    }
    const begin=performance.now(),origin=t;
    function draw(now){
      if(!layer.isConnected)return;
      const elapsed=Math.max(0,now-begin)/bankDuration;
      t=origin+(reverse?-elapsed:elapsed);
      if(t<0||t>1||reduced.matches||Math.round(layer.clientWidth*scale)!==w||
          Math.round(layer.clientHeight*scale)!==h){remove();return}
      const travel=t*t*(3-2*t);
      if(reverse)layer.style.opacity=Math.min(1,t/.21);
      for(const c of cells){
        const state=c.inside?Math.min(1,Math.max(0,(travel-c.dissolve)/.13)):
          travel<c.enter?0:travel<c.leave?1:2;
        if(state===c.state)continue;
        c.state=state;
        const {x,y}=c;
        if(c.inside){
          // A paper tile separates the two crops. The two images never
          // paint through one another, even midway through the switch.
          if(state<.5){
            g.fillStyle='#f4f3ee';
            g.fillRect(x,y,step,step);
            g.globalAlpha=1-2*state;
            g.drawImage(art,x-ox,y-oy,step,step,x,y,step,step);
            g.globalAlpha=1;
          }else{
            g.clearRect(x,y,step,step);
            g.fillStyle='#f4f3ee';
            g.globalAlpha=2-2*state;
            g.fillRect(x,y,step,step);
            g.globalAlpha=1;
          }
        }else if(state===2)g.clearRect(x,y,step,step);
        else {
          g.fillStyle=state===1?'#21211e':'#f4f3ee';
          g.fillRect(x,y,step,step);
        }
      }
      frame=requestAnimationFrame(draw);
    }
    draw(begin);
  }
  return {start,remove,progress:()=>layer.isConnected?t:undefined};
}

// The upper bank turns into the left edge of the print. The lower one
// stays below it. On a phone the two banks frame a horizontal strip.
function printBanks({step,width,height,dx,dy,horizontal},x,y){
  const {sin,cos}=Math;
  const u=x/width,v=y/height;
  const i=(x+dx)/step,j=(y+dy)/step;
  const seed=sin(i*31.19+j*78.233)*43758.545;
  const jitter=seed-Math.floor(seed)-.5;
  const scatter=1.4+2.8*(1+sin(13*(u+v)));
  const texture=.94*sin(i*.42-j*.2)+.62*sin(i*.67+j*.63)+jitter*scatter;
  const top=horizontal?y-.1*height*(1-u):(u-.36+.31*v-.03*sin(9*v)-.02*cos(18*v))*width;
  const bottom=(horizontal?1-.12*u:1.095-.9*u+.39*u*u+.022*sin(14*u))*height-y;
  return {
    upper:Math.min(top/step+texture,(horizontal?y+dy:x+dx)/step+.5),
    lower:Math.min(bottom/step+texture,(height-y)/step),
    order:Math.min(1,.44*(1-u)+.28*v+.28*(jitter+.5))
  };
}

function shiftBanks(overlay,banks,edges,done,reverseFrom=null){
  const {canvas,cols,rows,step,upperBank,lowerBank}=banks;
  const g=overlay.getContext('2d');
  g.imageSmoothingEnabled=false;
  const grid=document.createElement('canvas');
  grid.width=cols;
  grid.height=rows;
  const ink=grid.getContext('2d');
  const bitmap=ink.createImageData(cols,rows);
  const pixels=bitmap.data;
  const field=[];
  const live=!!edges.upperBank;
  // When pages differ in height the grid pitch can change. Sample
  // the destination bank at the physical center of the source tile.
  const at=(n,count)=>Math.min(count-1,Math.floor((n+.5)*step/edges.step));
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const k=live?at(j,edges.rows)*edges.cols+at(i,edges.cols):0;
    const target=live?{upper:edges.upperBank[k],lower:edges.lowerBank[k]}:
      printBanks(edges,i*step-edges.ox,j*step-edges.oy);
    const seed=Math.sin(i*121.13+j*47.83)*12345.67;
    target.dither=seed-Math.floor(seed)-.5;
    field.push(target);
  }
  const ease=t=>{
    t=Math.min(1,Math.max(0,t));
    return t*t*(3-2*t);
  };
  const start=performance.now();
  let t=reverseFrom??0;
  function draw(now){
    if(!overlay.isConnected)return;
    const elapsed=Math.max(0,now-start)/bankDuration;
    t=reverseFrom===null?elapsed:reverseFrom-elapsed;
    if(t<0||t>1||reduced.matches||(!live&&(canvas.width!==overlay.width||canvas.height!==overlay.height))){
      done();
      return;
    }
    const travel=ease(t/.9);
    const spread=4*travel*(1-travel);
    const settle=ease(t/.22);
    for(let k=0;k<field.length;k++){
      const cell=field[k];
      // Offset the two zero crossings locally, never the whole image.
      // The extra scatter vanishes at both ends of the journey.
      const upper=upperBank[k]*(1-travel)+cell.upper*travel;
      const lower=lowerBank[k]*(1-travel)+cell.lower*travel;
      const wet=Math.min(upper,lower)+spread*cell.dither*5>0;
      const value=wet?33:244;
      const p=k*4;
      pixels[p]=value;
      pixels[p+1]=wet?33:243;
      pixels[p+2]=wet?30:238;
      // The live river also has relief on the banks. Reveal both surfaces.
      const reveal=live?ease((t-.71)/.29):
        wet&&cell.upper>0&&cell.lower>0?ease((t-.39-.34*cell.order)/.27):0;
      const wasWet=upperBank[k]>0&&lowerBank[k]>0;
      pixels[p+3]=255*(wet===wasWet?settle:1)*(1-reveal);
    }
    ink.putImageData(bitmap,0,0);
    g.clearRect(0,0,overlay.width,overlay.height);
    if(t<.22)g.drawImage(canvas,0,0);
    g.drawImage(grid,0,0,cols*step,rows*step);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return ()=>t;
}
