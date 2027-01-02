function river(signal){
  const labels=typeNames, routes=labels.map(label=>label.toLowerCase());
  // Keep the original collection used by the other studies intact.
  const stories=[motionStory,pondStory,skyStory,burningStory];
  const training=bySlug('building-graph-neural-network');
  const paper=bySlug('prototype-to-massing');
  const entries=group=>group===pondStory.group?[...stories,...byGroup(group)]:byGroup(group).filter(w=>w!==training);
  const entry=id=>stories.find(s=>s.id===id)||works[id];
  const findWork=slug=>stories.find(s=>s.slug===slug)||bySlug(slug);
  const graphSelections=new Map();
  const showChart=publicSite||new URLSearchParams(location.search).get('study')==='chart';
  const chartState={};
  let graphOrigin;
  // Graph articles retain the section they were opened from, even for
  // a neighboring work that belongs to a different section.
  function graphRoute(path){
    const [first,second]=path.split('/');
    const section=first==='graph'?second:first;
    return routes.includes(section)?'graph/'+section:'graph';
  }
  function relatedWorks(piece){
    const related=new Set([...piece.related].map(w=>w===training?paper:w));
    related.delete(piece);
    return related;
  }
  function masthead(page=''){
    if(page.startsWith('about-'))page='about';
    if(page===graphRoute(page))page='graph';
    const name='Yiliang Shao';
    const link=(key,title)=>`<button data-page="${key}" ${page===key?'aria-current="page"':''}>${title}</button>`;
    return `<div class="river-mast">
      ${page?`<button class="river-name" data-page="home" aria-label="Yiliang Shao, home">${name}</button>`:`<h1 class="river-name">${name}</h1>`}
      <span aria-hidden="true"></span>${link('index','Index')}${showChart?'':link('graph','Graph')}${link('about','About')}
    </div>`;
  }
  function introduction(){
    const work=(slug,text)=>`<a href="#river/${routes[findWork(slug).group]}/${slug}">${text}</a>`;
    return `<section class="river-profile" aria-labelledby="profile-title" hidden>
      <div class="river-intro">
        <h2 id="profile-title" tabindex="-1">I write software<br><em>for architects.</em></h2>
        <p>I’m Yiliang Shao, a senior computational design specialist at Skidmore, Owings &amp; Merrill in Chicago. I created ${work('natalie','Natalie')}, our in-house design platform, and lead its development.</p>
        <p>Much of my research starts with a drawing. How few ${work('floor-types','distinct floor plans')} do you need for 814 apartments? Can a neural network learn ${work('prototype-to-massing','where a façade detail belongs')} by looking at the bays next door?</p>
        <p>I also ${work('the-paved-world','write about AI')} and occasionally spend far too long on ${work('swimming','a few fish')}.</p>
      </div>
      <div class="river-contact">
        <a href="mailto:yiliangsh@gmail.com">yiliangsh@gmail.com ${arrow}</a>
        <a href="https://github.com/yiliangs">GitHub ${arrow}</a>
      </div>
    </section>`;
  }
  main.innerHTML=`
    <div class="river-cover">
      <canvas class="current" aria-hidden="true"></canvas>
      ${masthead()}
      ${introduction()}
      <nav aria-label="Portfolio sections">${typeOrder.map(id=>`<button data-page="group${id}"><span>${labels[id]}</span><sup aria-hidden="true">${entries(id).length}</sup></button>`).join('')}</nav>
      <p class="line">How much of a building is decided <br>by the tools we use to draw it?</p>
      <label class="river-type" title="Navigation typeface">Aa
        <select aria-label="Navigation typeface">
          <option value="serif">Centaur</option>
          <option value="sans">Segoe UI Light</option>
          <option value="condensed">Barlow Condensed</option>
          <option value="mono">Consolas</option>
        </select>
      </label>
    </div>
    <div class="river-leaf" hidden></div>`;
  const cover=main.querySelector('.river-cover');
  const canvas=cover.querySelector('canvas');
  const caption=cover.querySelector('.line');
  const profile=cover.querySelector('.river-profile');
  const intro=profile.querySelector('.river-intro');
  const compact=matchMedia('(max-width:800px), (max-aspect-ratio:4/5)');
  const river=pixelRiver(canvas);
  const typeface=cover.querySelector('select');
  typeface.onchange=()=>{main.dataset.type=typeface.value};
  typeface.onchange();
  const leaf=main.querySelector('.river-leaf');
  let current='',frame=0,stamp,seconds=3.6,focusFrom,spread,returning,turn;
  let stopStory,crossing,lastSize,skyPage,skyTurn;
  let initial=true;
  const gridView=()=>new URLSearchParams(location.search).get('view')==='grid';
  const chartView=()=>showChart&&new URLSearchParams(location.search).get('view')==='chart';
  queueMicrotask(()=>{initial=false});
  const onCover=()=>!current||current==='about-river';
  // Pointer samples can arrive faster than the display refreshes. Drop every
  // pellet along the path, then paint them together on the next frame.
  let dirty=false;
  function paint(){dirty=false;river.paint(seconds)}
  function requestPaint(){
    dirty=true;
    if(!frame)frame=requestAnimationFrame(advance);
  }
  function layoutKey(about,bottom){
    return [canvas.clientWidth,canvas.clientHeight,devicePixelRatio,compact.matches,about,bottom,
      caption.offsetLeft,caption.offsetTop].join('/');
  }
  function size(){
    if(!onCover())return;
    const about=current==='about-river';
    const bottom=about?intro.offsetTop+intro.offsetHeight:0;
    const layout=layoutKey(about,bottom);
    if(lastSize===layout)return;
    lastSize=layout;
    crossing?.remove();
    crossing=null;
    const reach=about?profileBanks(compact.matches,bottom,canvas.clientHeight):null;
    const corner=about?null:{left:caption.offsetLeft,top:caption.offsetTop};
    river.resize(devicePixelRatio,reach,seconds,corner);
    paint();
  }
  function changeReach(about,animate){
    const source=river.banks();
    if(animate){
      source.canvas=crossingCanvas(source);
      source.canvas.getContext('2d').drawImage(crossing||canvas,0,0);
    }
    cover.classList.toggle('at-profile',about);
    profile.hidden=!about;
    cover.querySelector('.river-mast').outerHTML=masthead(about?'about':'');
    size();
    const target=river.banks();
    if(!animate)return;
    // Only the shared viewport needs a transition. A short phone can
    // have several extra rows of water below the fold on About.
    const height=Math.min(source.canvas.height,canvas.height);
    source.rows=Math.ceil(height/source.step);
    const overlay=crossingCanvas(source);
    overlay.height=height;
    overlay.style.height=height*canvas.clientHeight/canvas.height+'px';
    crossing=overlay;
    overlay.getContext('2d').drawImage(source.canvas,0,0);
    canvas.after(overlay);
    shiftBanks(overlay,source,target,()=>{
      overlay.remove();
      if(crossing===overlay)crossing=null;
    });
  }
  function advance(now){
    frame=0;
    if(!onCover()||document.hidden||signal.aborted)return;
    if(reduced.matches){
      if(dirty)paint();
      return;
    }
    if(!lastSize){size();stamp=now}
    const interval=press||river.remaining?15:32;
    if(dirty||stamp==null||now-stamp>=interval){
      seconds+=stamp==null?0:Math.min(now-stamp,80)/1000;
      stamp=now;
      paint();
    }
    frame=requestAnimationFrame(advance);
  }
  function playback(){
    cancelAnimationFrame(frame);
    frame=0;
    stamp=null;
    if(onCover()&&!returning&&(!reduced.matches||dirty)&&!document.hidden)frame=requestAnimationFrame(advance);
  }
  function locate(e){
    const r=canvas.getBoundingClientRect();
    return [e.clientX-r.left,e.clientY-r.top];
  }
  let press=null;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const [x,y]=locate(e);
    if(!river.inWater(x,y))return;
    press={id:e.pointerId,x,y};
    canvas.setPointerCapture(e.pointerId);
    if(river.feed(x,y))requestPaint();
  };
  // A fast flick can still start browser momentum and swallow the next
  // tap even when the document is exactly one screen tall.
  canvas.addEventListener('touchmove',e=>{
    if(press&&!current&&e.touches.length===1&&e.cancelable)e.preventDefault();
  },{passive:false,signal});
  canvas.onpointermove=e=>{
    if(!e.isPrimary)return;
    const [x,y]=locate(e);
    if(e.pointerType==='mouse')canvas.style.cursor=river.inWater(x,y)?'crosshair':'default';
    if(!press||press.id!==e.pointerId)return;
    const dx=x-press.x,dy=y-press.y;
    const distance=Math.hypot(dx,dy);
    const spacing=river.spacing;
    if(distance<spacing)return;
    const count=Math.floor(distance/spacing);
    const sx=dx*spacing/distance,sy=dy*spacing/distance;
    let changed=false;
    for(let j=0;j<count;j++){
      press.x+=sx;
      press.y+=sy;
      if(river.feed(press.x,press.y))changed=true;
    }
    if(changed)requestPaint();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(press?.id===e.pointerId)press=null;
  };
  const observer=new ResizeObserver(size);
  observer.observe(canvas);
  observer.observe(caption);
  observer.observe(intro);
  compact.addEventListener('change',size,{signal});
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame);
    observer.disconnect();
    spread?.destroy();
    returning?.remove();
    crossing?.remove();
    skyTurn?.remove();
    turn?.remove();
    stopStory?.();
  });
  document.addEventListener('visibilitychange',playback,{signal});
  // Graph to Grid can change both the query and the hash. Back and
  // Forward then fire popstate without a hashchange.
  window.addEventListener('popstate',render,{signal});
  reduced.addEventListener('change',playback,{signal});
  // A deep link can open directly on a story. The observer will measure
  // the hidden cover, but its drawing can wait until the first trip home.
  playback();

  function navigate(key){
    if(key==='about'&&current.startsWith('about-'))return;
    let next;
    if(key==='home')next='';
    else if(key==='return'){
      if(current===graphRoute(current))next=graphOrigin?.route||current.split('/')[1]||'index';
      else next=current.split('/').slice(0,-1).join('/');
    }
    else if(key.startsWith('group'))next=routes[Number(key.slice(5))];
    else if(key==='graph')next=graphRoute(current);
    else if(key==='index'||key==='about')next=key;
    else {
      const w=entry(key);
      next=(current==='index'||current===graphRoute(current)?current:routes[w.group])+'/'+w.slug;
    }
    location.hash='river'+(next?'/'+next:'');
    visit(next?next.split('/'):[]);
  }

  // Read the visible label before changing routes. Its current bounds include
  // any unfinished movement when Back or Forward interrupts the trip.
  function sectionOrigin(next){
    if(initial||reduced.matches||!cover.animate||(current&&next))return;
    const group=routes.indexOf(current||next);
    if(group<0)return;
    const button=cover.querySelector(`nav [data-page="group${group}"]`);
    const source=current?leaf:cover;
    const title=current?leaf.querySelector('.river-heading h2'):button;
    const box=title.getBoundingClientRect();
    if(box.bottom<=0||box.top>=innerHeight)return;
    const count=title.querySelector('sup');
    return {
      button,box,
      tilt:getComputedStyle(title.querySelector('span')).transform,
      countBox:count.getBoundingClientRect(),
      countOpacity:getComputedStyle(count).opacity,
      index:source.querySelector('.river-mast [data-page="index"]').getBoundingClientRect()
    };
  }

  function moveSection(from){
    const home=!current;
    const destination=home?cover:leaf;
    const title=home?from.button:leaf.querySelector('.river-heading h2');
    const count=title.querySelector('sup');
    const mast=destination.querySelector('.river-mast');
    const index=mast.querySelector('[data-page="index"]').getBoundingClientRect();
    const box=title.getBoundingClientRect();
    const numeral=count.getBoundingClientRect();
    const x=from.box.left-box.left,y=from.box.top-box.top;
    const scale=from.box.height/box.height;
    const duration=340+Math.min(150,Math.abs(y)*.65);
    // On phones the print covers the menu. Let the bank recede before
    // moving into it, crediting time already covered on a quick reversal.
    const delay=returning&&compact.matches?
      Math.max(0,bankDuration*.44-parseFloat(cover.style.getPropertyValue('--return-elapsed'))):0;
    const timing={id:'river-title',duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.72,.22,1)'};
    const fade={id:'river-title',duration:200,delay:delay+duration*.52,fill:'backwards'};
    const move=(dx,dy,s=1)=>`translate(${dx}px,${dy}px) scale(${s})`;
    title.animate([{transform:move(x,y,scale)},{transform:'none'}],timing);
    title.querySelector('span').animate([{offset:0,transform:from.tilt}],timing);

    // The upright count has its own size and offset within the moving title.
    const dx=(from.countBox.left-from.box.left)/scale-(numeral.left-box.left);
    const dy=(from.countBox.top-from.box.top)/scale-(numeral.top-box.top);
    const ratio=from.countBox.height/(scale*numeral.height);
    count.animate([{offset:0,opacity:from.countOpacity,transform:move(dx,dy,ratio)}],timing);
    mast.animate([{transform:move(from.index.left-index.left,from.index.top-index.top)},{transform:'none'}],{...timing,delay:0});

    if(home){
      for(const other of title.parentElement.children){
        if(other!==title)other.animate([{opacity:0},{opacity:1}],fade);
      }
    }else{
      for(const part of leaf.querySelectorAll('.river-views,.river-note,.chart-caption,.chart-field,.chart-key')){
        part.animate([{opacity:0},{opacity:1}],fade);
      }
      const rows=leaf.querySelector('.river-grid .river-entries');
      if(rows)rows.style.animationDelay=fade.delay+'ms';
    }
  }

  function visit(parts){
    if(workSlug(parts.at(-1))!==parts.at(-1)){
      parts=[...parts.slice(0,-1),workSlug(parts.at(-1))];
      history.replaceState(history.state,'','#river/'+parts.join('/'));
    }
    if(showChart&&parts[0]==='graph'){
      parts=routes.includes(parts[1])?parts.slice(1):['index',...parts.slice(1)];
      history.replaceState(history.state,'','#river/'+parts.join('/'));
    }
    if(parts[1]===training.slug){
      parts=[parts[0]==='index'?'index':routes[paper.group],paper.slug];
      history.replaceState(history.state,'','#river/'+parts.join('/'));
    }
    const next=parts.join('/');
    if(current===next)return;
    const group=routes.indexOf(parts[0]);
    if(next&&group<0&&!['index','graph','about','about-river','about-prints','about-words','about-drawing'].includes(parts[0]))return;
    const graphGroup=parts[0]==='graph'?routes.indexOf(parts[1]):-1;
    const slug=parts[graphGroup<0?1:2];
    const piece=slug&&findWork(slug);
    const old=findWork(current.split('/').at(-1));
    const origin=sectionOrigin(next);
    if(!current&&cover.getAnimations){
      for(const animation of cover.getAnimations({subtree:true})){
        if(animation.id==='river-title')animation.cancel();
      }
    }
    // Keep the landing page across graph filters and article visits.
    // List/Grid already travels with the URL's view parameter.
    if(parts[0]==='graph'&&current.split('/')[0]!=='graph'){
      const row=next===graphRoute(current)&&leaf.querySelector('.river-entries .selected');
      graphOrigin=row?{
        route:current,work:entry(row.dataset.page),scroll:window.scrollY,grid:gridView(),
        fromMast:!!document.activeElement?.closest('.river-mast')
      }:null;
      if(row)graphSelections.clear();
    }
    const restore=current===graphRoute(current)&&next===graphOrigin?.route&&gridView()===graphOrigin.grid;
    if(!current&&!initial&&!lastSize)size();
    const skyTrip=!initial&&!reduced.matches&&
      ((!current&&next==='about')||(current==='about'&&!next));
    if(!skyTrip){
      skyTurn?.remove();
      skyTurn=null;
      stopStory?.();
      stopStory=skyPage=null;
    }
    const closing=old&&!reduced.matches&&(!next||next===current.split('/')[0]);
    const article=closing&&leaf.querySelector('article');
    const articleBox=article&&!next&&article.getBoundingClientRect();
    const preview=piece&&!reduced.matches&&spread?.snapshot();
    const progress=turn?.progress();
    turn?.remove();
    turn=null;
    const opening=!initial&&!current&&!reduced.matches;
    if(!current)focusFrom=document.activeElement;
    const wasAbout=current==='about-river';
    returning?.remove();
    returning=null;
    window.scrollTo(0,0);
    if(!next&&spread&&!reduced.matches&&lastSize===layoutKey(false,0)){
      returning=spread.reverse(river.banks(),()=>{
        returning.remove();
        returning=null;
        playback();
      });
      if(origin)returning?.classList.add('with-title');
    }
    spread?.destroy();
    spread=null;
    const media=leaf.querySelector('video');
    if(media&&!media.paused)media.pause();
    current=next;
    main.classList.toggle('reading',!onCover());
    main.classList.toggle('profiling',current==='about-river');
    cover.inert=!onCover();
    leaf.hidden=onCover()&&!skyTrip&&!articleBox;
    leaf.inert=onCover();
    if(wasAbout!==(current==='about-river')){
      changeReach(!wasAbout,!reduced.matches&&(wasAbout?!next:opening));
    }
    if(onCover())size();
    playback();
    if(skyTrip){
      const up=current==='about';
      if(!skyPage){
        leaf.innerHTML=masthead('about');
        openSky();
      }
      if(!skyTurn)skyTurn=riverToSky(main,river.banks(),skyPage.cloudMap(),up,()=>{
        skyTurn=null;
        if(!current){
          stopStory();
          stopStory=skyPage=null;
          leaf.hidden=true;
          leaf.replaceChildren();
        }
      });
      skyTurn.play(up);
      document.title=up?'About / Yiliang Shao':homeTitle;
      if(up){
        const heading=leaf.querySelector('h2');
        heading.tabIndex=-1;
        heading.focus({preventScroll:true});
      }else cover.querySelector('[data-page="about"]').focus({preventScroll:true});
      return;
    }
    if(onCover()){
      leaf.replaceChildren();
      if(articleBox){
        // Keep the text on its original lines when the article scrollbar goes away.
        article.style.width=articleBox.width+'px';
        article.style.marginLeft=articleBox.left+'px';
        article.style.marginTop=articleBox.top+'px';
        turn=projectTurn(leaf,article);
        turn.start({canvas,edges:river.banks()});
      }
      if(current==='about-river'){
        document.title='About / Yiliang Shao';
        intro.querySelector('h2').focus({preventScroll:true});
      }else{
        document.title=homeTitle;
        const back=focusFrom?.isConnected?focusFrom:cover.querySelector('[data-page="about"]');
        back?.focus({preventScroll:true});
        if(origin)moveSection(origin);
      }
      return;
    }
    const section=parts[0]==='graph'?'Graph':labels[group]||'Index';
    const heading=graphGroup>=0?labels[graphGroup]+' / Graph':section;
    if(!piece)document.title=(current.startsWith('about')?'About':heading)+' / Yiliang Shao';
    leaf.innerHTML=masthead(current);
    if(piece){
      stopStory=openArticle(piece,section);
      if(preview){
        turn=projectTurn(leaf,null,progress);
        turn.start(preview);
      }
    }else if(current===graphRoute(current)){
      const focus=graphSelections.has(current)?graphSelections.get(current):old;
      stopStory=mountRiverGraph(leaf,typeOrder.flatMap(entries),relatedWorks,graphGroup,focus,
        selection=>graphSelections.set(next,selection));
      bindViews(graphGroup);
    }else if(current==='about-drawing'){
      stopStory=mountDrawingProfile(leaf,arrow);
    }else if(current==='about'){
      openSky();
    }else if(current==='about-words'||current==='about-prints'){
      stopStory=mountAboutStudy(leaf,current,arrow);
    }else{
      // Only the list has a full-page print for the river to turn into.
      const list=!gridView()&&!chartView();
      if(article&&list)turn=projectTurn(leaf,article,progress);
      openSpread(group,restore?graphOrigin.work:old,opening&&list?river.banks():null,turn?.start);
      if(origin)moveSection(origin);
      if(restore){
        const trigger=graphOrigin.fromMast?'.river-mast [data-page="graph"]':'.graph-link';
        leaf.querySelector(trigger).focus({preventScroll:true});
        window.scrollTo(0,graphOrigin.scroll);
        return;
      }
    }
    const target=(old&&!piece&&leaf.querySelector(
      `.river-entries [data-page="${old.id}"], .graph-node[data-slug="${old.slug}"] .graph-work`
    ))||leaf.querySelector('h2');
    if(target.tagName==='H2')target.tabIndex=-1;
    target.focus();
  }
  function openArticle(piece,section){
    const page=document.createElement('article');
    const tangent=piece.group===pondStory.group;
    const work=piece.related?{...piece,related:relatedWorks(piece)}:piece;
    const story=tangentStories[piece.slug];
    const label=tangent&&piece.kind!=='Film'?'Process notes':articleKind(piece);
    const back=`<button class="back" data-page="return">${arrow} ${section}</button>`;
    page.className=tangent?'tangent':'project';
    page.setAttribute('aria-labelledby','title');
    page.innerHTML=`
      <div class="river-credit">${back}${pondSeries(piece)}<i>${label}</i></div>
      ${articleHeading(piece,tangent)}`;
    document.title=page.querySelector('h2').textContent+' / Yiliang Shao';
    leaf.append(page);
    let stop;
    if(story?.mount){
      stop=story.mount(page,work);
    }else{
      const lead=piece.caption||riverCaptions[piece.slug];
      if(tangent&&lead)page.insertAdjacentHTML('beforeend',`<p class="article-lead">${lead}</p>`);
      page.insertAdjacentHTML('beforeend',workBody(work));
      if(piece===paper)addTrainingStudy(page);
    }
    page.insertAdjacentHTML('beforeend',`
      <div class="article-end">
        <button data-page="return">${arrow} Back to ${section}</button>
        <button data-page="home">Visit the river ${arrow}</button>
      </div>`);
    return stop;
  }
  function addTrainingStudy(page){
    page.querySelector('p').insertAdjacentHTML('afterend',`
      <section class="training-study">
        <h3>How the building becomes a graph</h3>
        <p>Start with a horizontal cut halfway up a floor. A Rhino script splits the outline at each change in direction and turns each segment into a node. Edges connect neighboring segments along the floor and across stories. The nearest text dot supplies the label for each panel.</p>
        <details>
          <summary>Watch the Rhino labeling process</summary>
          <video controls playsinline preload="none" src="${asset(training,training.video)}" aria-label="${training.alt}"></video>
        </details>
        <p>I paired each façade prototype with a building massing, then made four variations of each pair. That took the dataset from 1,301 to 6,505 pairs, with 971,736 labeled nodes. A shared graph attention network reads both sides of each pair, using the surrounding panels to tell similar bays apart.</p>
        <figure>
          <img src="${asset(paper,'fig-08.jpg')}" width="1600" height="744" loading="lazy" alt="A grid of building pairs and an enlarged view of the outlined area.">
          <figcaption>All 6,505 pairs and a closer look at the prototypes in yellow beside their gray massings. Figure 8 from the paper.</figcaption>
        </figure>
        <p>Rotating a tower gives me another training example, but it’s still the same tower. The random split behind the paper’s 96.5% result could put the original in training and a rotated copy in validation. In a follow-up, I kept each original and its four variations together across five folds. That let me test the network on designs it had never seen.</p>
      </section>`);
    const recording=page.querySelector('.training-study details');
    recording.ontoggle=()=>{if(!recording.open)recording.querySelector('video').pause()};
  }
  function openSky(){
    skyPage=mountSky(leaf,arrow);
    stopStory=skyPage.stop;
  }
  function keys(e){
    if(current&&e.key==='Escape')navigate('return');
  }
  return Object.assign(keys,{visit,navigate});

  function bindViews(group){
    leaf.querySelector('.river-views').onclick=e=>{
      const button=e.target.closest('[data-view]');
      if(!button||button.getAttribute('aria-pressed')==='true')return;
      const view=button.dataset.view;
      if(view==='graph'){
        navigate('graph');
      }else{
        const url=new URL(location.href);
        if(view!=='list')url.searchParams.set('view',view);
        else url.searchParams.delete('view');
        if(current===graphRoute(current)){
          // The graph filter determines which section List and Grid display.
          const route=routes[group]||'index';
          url.hash='river/'+route;
          history.pushState(history.state,'',url);
          visit([route]);
        }else{
          history.replaceState(history.state,'',url);
          const selected=leaf.querySelector('.river-entries .selected');
          const work=selected?entry(selected.dataset.page):chartState.work;
          stopStory?.();
          stopStory=null;
          turn?.remove();
          turn=null;
          spread?.destroy();
          button.closest('.river-spread').remove();
          window.scrollTo(0,0);
          openSpread(group,work);
        }
      }
      leaf.querySelector(`[data-view="${view}"]`).focus({preventScroll:true});
    };
  }

  function openSpread(group,old,banks,onPrint){
    if(chartView()){
      stopStory=mountRiverChart(leaf,typeOrder.flatMap(entries),group,old,chartState);
      bindViews(group);
      return;
    }
    const grid=gridView();
    const chapters=group<0?typeOrder:[group];
    const covers=['canti-lever-house','prototype-to-massing','the-paved-world',motionStory.slug];
    const count=chapters.reduce((n,i)=>n+entries(i).length,0);
    const singleRow=grid&&count<=3;
    const caption=w=>w.caption||riverCaptions[w.slug];
    function row(w,index,items){
      const date=group<0?indexDate(w,grid?null:items[index-1]?.year):`<time>${w.year}</time>`;
      return `<button data-page="${w.id}">${grid?riverThumbnail(w,index):''}
        ${date}<span class="river-title">${w.name}</span>${singleRow?`<em>${caption(w)}</em>`:''}
      </button>`;
    }
    function chapter(i){
      const items=entries(i);
      const first=findWork(covers[i]);
      const ordered=group<0?items.sort(newestFirst):[first,...items.filter(w=>w!==first)];
      return `<section${singleRow?' class="single-row"':''}>
        ${group<0?`<h3><button data-page="group${i}">${labels[i]} ${arrow}</button></h3>`:''}
        ${ordered.map(row).join('')}
      </section>`;
    }
    const next=typeOrder[(typeOrder.indexOf(group)+1)%typeOrder.length];
    leaf.insertAdjacentHTML('beforeend',`<div class="river-spread${grid?' river-grid':''}">
      <div class="river-heading">
        <h2><span>${labels[group]||'Index'}</span><sup>${count}</sup></h2>
        ${riverViewSwitch(grid?'grid':'list',showChart)}
        ${grid&&!singleRow?'<p class="river-note"></p>':''}
      </div>
      ${grid?'':'<button class="river-plate" tabindex="-1"><canvas aria-hidden="true"></canvas><span></span></button>'}
      <div class="river-entries${group<0?' index-dates':''}">${chapters.map(chapter).join('')}${group<0?architectureArchive():''}</div>
      <button class="river-next" data-page="${group<0?'home':'group'+next}">${group<0?'Home':labels[next]} ${arrow}</button>
    </div>`);
    const plate=leaf.querySelector('.river-plate');
    const note=leaf.querySelector('.river-note');
    spread=plate?riverPrint(plate.querySelector('canvas'),banks,onPrint):null;
    const rows=[...leaf.querySelectorAll('.river-entries section > button')];
    let selected;
    bindViews(group);
    function preview(row){
      if(row===selected)return;
      const w=entry(row.dataset.page);
      selected?.classList.remove('selected');
      selected=row;
      row.classList.add('selected');
      if(note)note.innerHTML=`<i>Fig. ${pad(rows.indexOf(row)+1)}</i>${caption(w)}`;
      if(!plate)return;
      plate.dataset.page=w.id;
      plate.setAttribute('aria-label','Open '+w.name);
      plate.querySelector('span').textContent=caption(w);
      spread.show(w);
    }
    for(const row of rows){
      // A new page can appear under a stationary mouse.
      row.onpointermove=e=>{if(e.pointerType!=='touch')preview(row)};
      row.onfocus=()=>preview(row);
    }
    preview(rows.find(row=>entry(row.dataset.page)===old)||rows[0]);
  }
}

// Earlier design credits lead to the original records, outside the current work count.
const archiveWorks=[
  {
    name:'Interlace, UPS Hub in West SoHo',year:2021,month:5, // Penn Year End Show opened May 15.
    archive:'Section and model with Xiaohan Wang · Penn Year End Show',
    url:'https://www.design.upenn.edu/yes2021/msd-aad-ups-hub-west-soho-new-york-city'
  },
  {
    name:'Hangzhou Choven Century City Experimental School',year:2018,month:8, // Completion per Archiposition.
    archive:'Design team · MONOARCHI · ArchDaily',
    url:'https://www.archdaily.com/919816/hangzhou-choven-century-city-experimental-school-monoarchi'
  }
];
function architectureArchive(){
  return `<aside class="architecture-archive" aria-label="Architecture archive">
    <h3>Architecture archive <i>2018–2021</i></h3>
    ${archiveWorks.map(w=>`<a href="${w.url}" aria-label="${w.name}, ${w.year}, ${w.archive}">
      <time>${w.year}</time><span>${w.name}</span>${arrow}
    </a>`).join('')}
  </aside>`;
}

function riverViewSwitch(active,chart=false){
  return `<div class="river-views" role="group" aria-label="View">
    <button data-view="list" aria-pressed="${active==='list'}">List</button>
    <button data-view="grid" aria-pressed="${active==='grid'}">Grid</button>
    ${chart?`<button data-view="chart" aria-pressed="${active==='chart'}">Chart</button>`:
      `<button data-view="graph" aria-pressed="${active==='graph'}" class="graph-link">Graph</button>`}
  </div>`;
}

function articleKind(piece){
  if(piece.pi)return 'Architecture';
  if(piece.slug==='floorcheck')return 'Preprint';
  if(piece.slug==='resibench')return 'Benchmark';
  if(piece.kind==='Essay')return 'Substack';
  return piece.kind;
}

// Italics mark emphasis. The available width determines where a title wraps.
const tangentStories={
  bitflip:{title:'<em>BITFLIP</em>'},
  flywheel:{title:'<em>Flywheel</em>'},
  swimming:{title:'The koi that <em>missed lunch</em>',mount:mountMotionStory},
  'koi-pond':{title:'Growing a koi <em>from a riverbank</em>',mount:mountPondStory},
  'river-sky':{title:'The river that <em>became a cloud</em>',mount:mountSkyStory},
  'burning-type':{title:'The fine print <em>caught fire</em>',mount:mountBurningStory},
  'website-renovation-signpost':{title:'The bright end <em>of the line</em>',mount:mountSignpost},
  'long-mission-orchestrator':{title:'Long Mission <em>Orchestrator</em>'},
  'agent-usage-stat':{title:'How to draw <em>a working day</em>',mount:mountUsageStory},
  'knowledge-ratchet':{title:'I Already Paid <em>for This Bug</em>',mount:mountRatchetStory,by:'Claude Memento &amp; Knowledge Ratchet'},
  'rhino-worktree-launcher':{title:'One plug-in, <em>two Rhinos</em>',mount:mountLauncherStory,by:'Rhino Worktree Launcher · Yiliang Shao'}
};

function pondSeries(piece){
  const parts=[[motionStory,'I · Swimming'],[pondStory,'II · Pixelation'],[skyStory,'III · Sky']];
  if(!parts.some(([story])=>story===piece))return '';
  return `<nav class="pond-series" aria-label="Pond essays">${parts.map(([story,label])=>
    story===piece?`<i aria-current="page">${label}</i>`:`<a href="#river/tangents/${story.slug}">${label}</a>`
  ).join('')}</nav>`;
}

function articleHeading(piece,tangent){
  const title=tangentStories[piece.slug]?.title||piece.name;
  return `<div class="article-heading">
    <h2 id="title">${title}</h2>
    ${articleCredit(piece,tangent)}
  </div>`;
}

function articleCredit(piece,tangent){
  if(piece.slug==='agent-usage-stat'){
    return `<div class="by">${piece.name}<i>Developed May–September 2026</i></div>`;
  }
  const {slug,year,day}=piece;
  const month=indexMonths[slug];
  const date=month?new Date(indexTimestamp(piece)).toLocaleDateString('en-US',{
    timeZone:'UTC',month:'long',year:'numeric',day:day?'numeric':undefined
  }):year;
  const iso=month?`${year}-${pad(month)}${day?'-'+pad(day):''}`:year;
  const time=`<time datetime="${iso}">${date}</time>`;
  if(!tangent){
    const by=piece.by.replace(' · '+date,'');
    return `<div class="by">${by}</div>${time}`;
  }
  const story=tangentStories[slug];
  const by=story?.mount?story.by:piece.by;
  return by?`<div class="by">${by}${time}</div>`:time;
}

// Date the work itself. A later release or portal entry can postdate it.
const indexMonths={
  flywheel:12,'additive-effect':4,
  swimming:9, 'koi-pond':12, 'river-sky':12, 'burning-type':9,
  'long-mission-orchestrator':7, // v1.0.1
  'website-renovation-signpost':1,
  'rhino-worktree-launcher':8, // v1.0
  'agent-usage-stat':8, // Pattern view, August 31, 2026 (ea15c8d)
  'prototype-to-massing':10, // arXiv:2610.14098
  'floor-types':8, // the August manuscript
  'timber-stm':11, notra:11,
  'dove-wave':12, 'glass-bridge':12, // Proposal and Corning exhibition opening
  floorcheck:11, resibench:12,
  'the-paved-world':6, 'everything-was-a-cache':6, 'the-eyeball-line':6,
  'canti-lever-house':11, natalie:7, // v1.3.4
  'ai-layout':10, 'synchronisation-to-the-rhino-ecosystem':2,
  'linkage-to-rhino-blocks':7, 'residential-program-responsive-facade-layout':1,
  'unit-stack-calculation':4, 'unit-demising-calculation':7, 'room-layout-solver':4
};
function indexTimestamp({year,slug,day}){
  return Date.UTC(year,(indexMonths[slug]||1)-1,day||1);
}
function newestFirst(a,b){
  return indexTimestamp(b)-indexTimestamp(a);
}
function indexDate({slug,year,day},previousYear){
  const month=indexMonths[slug];
  if(!month)return `<time>${year}</time>`;
  const label=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][month-1];
  const date=label+' '+year;
  const iso=`${year}-${pad(month)}${day?'-'+pad(day):''}`;
  return `<time datetime="${iso}" aria-label="${date}">${year===previousYear?label:date}</time>`;
}

// On narrow screens the channel flows below the last line of copy.
// On wide screens it bends around the right edge of the introduction.
function profileBanks(compact,copyBottom,height){
  if(compact){
    const at=t=>(copyBottom+t*(height-copyBottom))/height;
    return {
      upper:[.43,.39,.41,.33,.29,.28,.24,.22,.16,.13,.12].map(at),
      lower:[1.06,1,.96,.89,.76,.68,.64,.58,.52,.53,.47].map(at),
      route:[[0,.6],[.17,.54],[.29,.28],[.43,.44],[.65,.33],[.87,.23],[1.04,.31],
        [.85,.42],[.74,.68],[.55,.55],[.34,.65],[.16,.86],[-.05,.8]].map(([x,y])=>[x,at(y)])
    };
  }
  return {
    upper:[1.32,1.23,1.16,1.11,1.06,.91,.49,.23,-.08,-.18,-.29],
    lower:[1.75,1.65,1.55,1.43,1.32,1.21,1.04,.77,.65,.56,.37],
    route:[[.48,1.1],[.56,.83],[.64,.62],[.61,.31],[.72,.32],[.8,.1],[.94,-.05],
      [.95,.19],[.82,.37],[.87,.59],[.74,.54],[.66,.78],[.59,1.03]]
  };
}
