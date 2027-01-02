function river(signal){
  const labels=typeNames, routes=labels.map(label=>label.toLowerCase());
  // Keep the original collection used by the other studies intact.
  const stories=[motionStory,pondStory,skyStory,burningStory,natalieStory];
  const training=bySlug('building-graph-neural-network');
  const paper=bySlug('prototype-to-massing');
  const entries=group=>[
    ...stories.filter(story=>story.group===group),
    ...byGroup(group).filter(work=>work!==training)
  ];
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
    if(piece.slug==='natalie')related.add(natalieStory);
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
    // Keep the original article link without changing return links from the Index.
    if(parts[0]==='tangents'&&parts[1]===natalieStory.slug){
      parts=[routes[natalieStory.group],natalieStory.slug];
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
    const back=`<button class="back" data-page="return" aria-label="Back to ${section}">${arrow} ${section}</button>`;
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
    assignControlContours(page);
    const ovals=observeFreehandOvals(page);
    labelArticleFigures(page);
    page.insertAdjacentHTML('beforeend',`
      <div class="article-end">
        <button data-page="return">${arrow} Back to ${section}</button>
        <button data-page="home">Visit the river ${arrow}</button>
      </div>`);
    return ()=>{ovals?.disconnect();stop?.()};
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
    const unified=group<0&&!grid;
    const chapters=group<0?typeOrder:[group];
    const covers=['canti-lever-house','prototype-to-massing','the-paved-world',motionStory.slug];
    const count=chapters.reduce((n,i)=>n+entries(i).length,0);
    const singleRow=grid&&count<=3;
    const caption=w=>w.caption||riverCaptions[w.slug];
    function row(w,index){
      const month=grid?indexMonths[w.slug]:timelineMonth(w);
      const date=month?shortMonths[month-1]+' '+w.year:String(w.year);
      const period=!grid&&projectPeriod(w);
      if(unified){
        const section=w.archive?'Archive':labels[w.group];
        const category=`${section[0]}<span>${section.slice(1)}</span>`;
        const target=w.archive?`href="${w.url}"`:`href="#river/index/${w.slug}" data-page="${w.id}"`;
        const link=w.archive?`<span class="index-label">${category}</span>`:
          `<button class="index-label" data-page="group${w.group}" aria-label="Open ${section}">${category}</button>`;
        return `<div class="index-entry" data-section="${section}">
          <a class="index-work" ${target} aria-label="${w.name}, ${section}, ${period||date}${w.archive?', '+w.archive:''}">
            <time datetime="${workDateISO(w,month)}"><span>${date}</span></time>
            ${period?`<span class="river-period">${projectPeriod(w,true)}</span>`:''}
            <span class="river-title">${w.name}</span></a>&#8288;${link}
        </div>`;
      }
      return `<button data-page="${w.id}"
          ${grid?'':`aria-label="${w.name}, ${period||date}"`}>${grid?riverThumbnail(w,index):''}
        <time datetime="${workDateISO(w,month)}">${date}</time>
        <span class="river-title">${w.name}</span>${period?`<span class="river-period">${projectPeriod(w,true)}</span>`:''}
        ${singleRow?`<em>${caption(w)}</em>`:''}
      </button>`;
    }
    function chapter(i,ordered){
      const axis=grid?null:timelineAxis(ordered);
      const layout=grid?(singleRow?' class="single-row"':''):
        ` style="--rows:${ordered.length};--slots:${axis.slots}"`;
      return `<section${layout}>
        ${group<0&&grid?`<h3><button data-page="group${i}">${labels[i]} ${arrow}</button></h3>`:''}
        ${ordered.map(row).join('')}
        ${axis?.html||''}
      </section>`;
    }
    const indexItems=unified?[...chapters.flatMap(entries),...archiveWorks].sort(timelineOrder):null;
    const contents=unified?chapter(null,indexItems):
      chapters.map(i=>chapter(i,entries(i).sort(grid?newestFirst:timelineOrder))).join('')+(group<0?architectureArchive():'');
    const next=typeOrder[(typeOrder.indexOf(group)+1)%typeOrder.length];
    leaf.insertAdjacentHTML('beforeend',`<div class="river-spread${grid?' river-grid':''}">
      <div class="river-heading">
        <h2><span>${labels[group]||'Index'}</span><sup>${count}</sup></h2>
        ${riverViewSwitch(grid?'grid':'list',showChart)}
        ${grid&&!singleRow?'<p class="river-note"></p>':''}
      </div>
      ${grid?'':'<button class="river-plate" tabindex="-1"><canvas aria-hidden="true"></canvas><span></span></button>'}
      <div class="river-entries${group<0?' full-index':''}${grid?'':' river-timeline'}">${contents}</div>
      <button class="river-next" data-page="${group<0?'home':'group'+next}">${group<0?'Home':labels[next]} ${arrow}</button>
    </div>`);
    const plate=leaf.querySelector('.river-plate');
    const note=leaf.querySelector('.river-note');
    spread=plate?riverPrint(plate.querySelector('canvas'),banks,onPrint):null;
    const rows=[...leaf.querySelectorAll('.river-entries section > button, .index-work')];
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
    const ticks=leaf.querySelector('.river-ticks');
    let active,activeDot,activeRange;
    const axisDates=[...leaf.querySelectorAll('.axis-date')];
    function layoutDates(){
      if(!activeRange)spaceMonthLabels(axisDates,activeDot?.parentElement);
      updateVisibleDates(true);
    }
    function updateVisibleDates(resized=false){
      if(!activeDot)return;
      if(activeRange){
        fitTimelineRange(activeRange,activeDot,active);
        return;
      }
      const {top,bottom}=activeDot.getBoundingClientRect();
      const row=active.getBoundingClientRect();
      const center=(row.top+row.bottom)/2;
      const outside=(bottom<0||top>innerHeight)&&center>0&&center<innerHeight;
      if(!resized&&active.classList.contains('show-date')===outside)return;
      active.classList.toggle('show-date',outside);
      // The offscreen date uses the same margin as the calendar.
      const local=outside&&active.querySelector('time').getBoundingClientRect();
      const covered=axisDates.map(date=>{
        if(!local)return false;
        const bounds=date.getBoundingClientRect();
        return bounds.top<local.bottom&&bounds.bottom>local.top;
      });
      axisDates.forEach((date,i)=>date.classList.toggle('covered',covered[i]));
    }
    function highlight(row){
      if(active===row)return;
      clearHighlight(false);
      active=row;
      const index=rows.indexOf(row);
      const work=unified?indexItems[index]:entry(row.dataset.page);
      if(!work.archive)preview(row);
      else plate.classList.add('archive-preview');
      const section=row.closest('section');
      activeDot=section.querySelector(`[data-dot="${index}"]`);
      activeRange=section.querySelector(`[data-range="${work.id}"]`);
      row.classList.add('timeline-active');
      if(activeRange){
        fitTimelineRange(activeRange,activeDot,active);
        section.classList.add('show-period');
        activeRange.classList.add('timeline-active');
      }else{
        activeDot?.classList.add('timeline-active');
        section.querySelector(`[data-year="${work.year}"]`)?.classList.add('timeline-active');
        layoutDates();
      }
    }
    function clearHighlight(restoreDates=true){
      if(!active)return;
      const section=active.closest('section');
      section.classList.remove('show-period');
      for(const el of section.querySelectorAll('.timeline-active'))el.classList.remove('timeline-active');
      if(active.classList.contains('show-date')){
        active.classList.remove('show-date');
        for(const date of axisDates)date.classList.remove('covered');
      }
      plate.classList.remove('archive-preview');
      active=activeDot=activeRange=null;
      if(restoreDates)layoutDates();
    }
    if(ticks){
      const observer=new ResizeObserver(layoutDates);
      observer.observe(ticks);
      const scroll=()=>updateVisibleDates();
      window.addEventListener('scroll',scroll,{passive:true});
      window.addEventListener('resize',layoutDates);
      window.visualViewport?.addEventListener('resize',layoutDates);
      window.visualViewport?.addEventListener('scroll',scroll);
      stopStory=()=>{
        observer.disconnect();
        window.removeEventListener('scroll',scroll);
        window.removeEventListener('resize',layoutDates);
        window.visualViewport?.removeEventListener('resize',layoutDates);
        window.visualViewport?.removeEventListener('scroll',scroll);
      };
    }
    const select=grid?preview:highlight;
    for(const row of rows){
      // A new page can appear under a stationary mouse.
      const hit=unified?row.parentElement:row;
      hit.onpointermove=e=>{if(e.pointerType!=='touch')select(row)};
      // Changing the mobile caption during a tap can move the link before pointer release.
      hit.addEventListener('focusin',e=>{
        if(!unified||e.target.matches(':focus-visible'))select(row);
      });
      if(grid)continue;
      const leave=()=>{if(row===active)clearHighlight()};
      hit.onpointerleave=leave;
      hit.addEventListener('focusout',leave);
      // A touch on the date margin previews the date. The title still opens in one tap.
      row.onclick=e=>{
        if(unified&&row.dataset.page){
          if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey){e.stopPropagation();return}
          e.preventDefault();
        }
        if(e.pointerType!=='touch'||e.clientX>=row.querySelector('.river-title').getBoundingClientRect().left)return;
        e.preventDefault();
        e.stopPropagation();
        highlight(row);
      };
    }
    // Keep the featured print without moving it ahead of newer work.
    const featured=old||(group>=0&&findWork(covers[group]));
    preview(rows.find(row=>entry(row.dataset.page)===featured)||rows[0]);
  }
}

// Project dates from the CV. The index still sorts by the individual work or release.
const projectStarts={natalie:2023,floralis:2022,'glass-bridge':2018};
function projectPeriod(work,compact=false){
  if(work.slug==='agent-usage-stat')return compact?'May–Sep':'May–September 2026';
  const start=projectStarts[work.slug];
  return start?`${start}–${work.slug==='natalie'?'present':work.year}`:'';
}

// List milestones supplement year-level credits without changing article or chart dates.
const timelineMilestones={
  'rhino-agent-harness':11, // First documented in the CV on November 23, 2026.
  stackmix:8, // Shared NatSolve engine, StackMix #46, August 25, 2026.
  'knowledge-ratchet':8, // First build and debugging records, August 2026.
  bitflip:1, // Completion month in the Tirana festival record.
  floralis:7 // MaterialDistrict feature, July 8, 2025.
};
const shortMonths=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function timelineMonth(work){
  return work.month||indexMonths[work.slug]||timelineMilestones[work.slug];
}
function monthNumber(work){
  return work.year*12+timelineMonth(work)-1;
}
function timelineOrder(a,b){
  return monthNumber(b)-monthNumber(a)||newestFirst(a,b);
}

// After two quarters without an entry, replace the empty months with a break.
// This affects the overview only. A focused project still uses its full dates.
function timelineCalendar(months){
  const calendar=[];
  for(const month of months.keys()){
    const previous=calendar.at(-1);
    if(previous!==undefined&&previous-month<=6){
      for(let m=previous-1;m>month;m--)calendar.push(m);
    }
    calendar.push(month);
  }
  return calendar;
}

function timelineAxis(items){
  const months=new Map();
  items.forEach((work,index)=>{
    if(!timelineMonth(work))return;
    const m=monthNumber(work);
    if(!months.has(m))months.set(m,[]);
    months.get(m).push(index);
  });
  if(!months.size)return {slots:0,html:''};
  const calendar=timelineCalendar(months);
  const intervals=calendar.length-1;
  const position=i=>intervals?100*i/intervals:50;
  const ticks=[],ranges=[];
  let slots=0;
  for(const [i,m] of calendar.entries()){
    const previous=calendar[i-1];
    if(i&&previous-m>1){
      ticks.push(`<span class="river-break" style="top:${position(i-.5)}%"></span>`);
    }
    const group=months.get(m)||[];
    const quarter=m%3===0||!intervals;
    const year=Math.floor(m/12);
    const yearStart=!i||Math.floor(previous/12)!==year;
    const style=`style="top:${position(i)}%"`;
    if(group.length||quarter||yearStart){
      // Reserve space for the widest month. Every row starts just right of the axis.
      slots=Math.max(slots,group.length);
      const dots=group.map((index,slot)=>{
        const work=items[index];
        if(projectPeriod(work))ranges.push(timelineRange(work,position(i),slot));
        return `<span class="river-dot" data-dot="${index}" data-section="${typeNames[work.group]||'Archive'}"></span>`;
      });
      const yearLabel=yearStart?`<span class="year-name" data-year="${year}">${year}</span>`:'';
      ticks.push(`<span class="river-month${quarter?' quarter':''}" data-month="${m}" ${style}>
        <span class="axis-date">${yearLabel}<span class="month-name${quarter?'':' crowded'}">${shortMonths[m%12]}</span></span>${dots.join('')}
      </span>`);
    }
    if(!group.length){
      ticks.push(`<i${yearStart?' class="year-tick"':''} ${style}></i>`);
    }
  }
  const html=`<div class="river-axis" aria-hidden="true">
    <div class="river-ticks">${ticks.join('')}</div>
    ${ranges.join('')}
  </div>`;
  return {slots,html};
}

// Keep a regular quarterly cadence, briefly making room for the selected month.
function spaceMonthLabels(dates,activeMonth){
  if(!dates.length)return;
  const labels=dates.map(date=>date.querySelector('.month-name'));
  const gap=labels[0].offsetHeight+1;
  const activeY=activeMonth?.offsetTop??Infinity;
  const positions=dates.map(date=>date.parentElement.offsetTop);
  labels.forEach((label,i)=>{
    const month=dates[i].parentElement;
    const visible=month===activeMonth||(month.classList.contains('quarter')&&Math.abs(positions[i]-activeY)>=gap);
    label.classList.toggle('crowded',!visible);
  });
}

// Fit the whole project into the visible part of the axis without scrolling the list.
function fitTimelineRange(range,dot,row){
  const axis=range.parentElement.getBoundingClientRect();
  const viewport=window.visualViewport;
  const viewTop=viewport?.offsetTop||0;
  const viewBottom=viewTop+(viewport?.height||innerHeight);
  const inset=Math.max(24,range.firstElementChild.offsetHeight+8);
  const top=Math.max(axis.top,viewTop+inset);
  const bottom=Math.min(axis.bottom,viewBottom-inset);
  const available=bottom-top;
  const compact=available<2*inset;
  range.classList.toggle('compact',compact);
  row.classList.toggle('show-date',!compact);
  if(compact)return;

  const point=dot.getBoundingClientRect();
  const origin=point.top+point.height/2;
  const box=row.getBoundingClientRect();
  const center=(box.top+box.bottom)/2;
  // When the original dot is outside the view, start the split beside the title.
  const from=origin>=top&&origin<=bottom?origin:Math.max(top,Math.min(center,bottom));
  range.style.top=(top-axis.top)+'px';
  range.style.bottom=(axis.bottom-bottom)+'px';
  range.style.setProperty('--origin',(from-top)+'px');
  const step=available/(range.children.length-1);
  range.classList.toggle('endpoints-only',step<inset);
}

function timelineRange(work,origin,slot){
  const ongoing=work.slug==='natalie';
  const start=projectStarts[work.slug];
  const end=ongoing?Math.max(work.year+1,new Date().getFullYear()):work.year;
  const labels=start?Array.from({length:end-start+1},(_,i)=>end-i):['Sep','Aug','Jul','Jun','May'];
  if(ongoing)labels[0]='Present';
  return `<div class="river-range" data-range="${work.id}" style="--origin:${origin}%;--slot:${slot}">
    ${labels.map((label,i)=>`<span style="top:${100*i/(labels.length-1)}%">${label}</span>`).join('')}
  </div>`;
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

// Use the four approved profiles. Angles run clockwise from the top. Depth is
// a percentage of the radius, and width is the angle at half that depth.
const controlContours=[
  {depth:9, width:27,angle:52},
  {depth:14,width:18,angle:146,echo:7,other:29},
  {depth:11,width:22,angle:249,echo:7,other:83},
  {depth:13,width:14,angle:313,echo:5,other:185}
].map(controlContour);

function assignControlContours(article){
  // Draw once on opening. The button survives changes to its playback glyph.
  const buttons=article.querySelectorAll('.river-credit .back,.pond-story .article-playback');
  let previous;
  for(const button of buttons){
    const choices=controlContours.filter(shape=>shape!==previous);
    const shape=choices[Math.floor(Math.random()*choices.length)];
    button.style.setProperty('--control-contour',shape);
    previous=shape;
  }
}

function controlContour({depth,width,angle,echo=0,other=0}){
  const rad=Math.PI/180;
  const points=[];
  for(let degrees=0;degrees<360;degrees+=2){
    const t=degrees*rad;
    const inset=(a,w)=>Math.pow(.5,(1-Math.cos(t-a*rad))/(1-Math.cos(w*rad)));
    const radius=1-(depth*inset(angle,width)+echo*inset(other,24))/100;
    points.push([radius*Math.sin(t),-radius*Math.cos(t)]);
  }
  // Match the area and centroid of a 30px disc in a 32px box.
  let twiceArea=0,cx=0,cy=0;
  points.forEach(([x,y],i)=>{
    const [u,v]=points[(i+1)%points.length];
    const cross=x*v-y*u;
    twiceArea+=cross;
    cx+=(x+u)*cross;
    cy+=(y+v)*cross;
  });
  cx/=3*twiceArea;
  cy/=3*twiceArea;
  const scale=100*15/32*Math.sqrt(2*Math.PI/twiceArea);
  const percent=n=>(50+n*scale).toFixed(2)+'%';
  return 'polygon('+points.map(([x,y])=>percent(x-cx)+' '+percent(y-cy)).join(',')+')';
}

function observeFreehandOvals(article){
  const buttons=article.querySelectorAll('.nu-tools button:not([data-stage]),.nu-foot button,.mm-terms button');
  if(!buttons.length)return;
  // A fresh starting phase per visit, then a golden-angle step per button.
  // Key by button node, independent of its text or icon.
  const start=Math.random();
  const seeds=new Map();
  const observer=new ResizeObserver(entries=>{
    for(const entry of entries){
      const button=entry.target;
      const {inlineSize:width,blockSize:height}=entry.borderBoxSize[0];
      if(!width||!height)continue;
      const {outer,inner}=freehandOval(width,height,seeds.get(button));
      button.style.setProperty('--oval-outer',outer);
      button.style.setProperty('--oval-inner',inner);
      button.classList.add('freehand-oval');
    }
  });
  buttons.forEach((button,index)=>{
    seeds.set(button,(start+index*.61803398875)%1);
    observer.observe(button,{box:'border-box'});
  });
  return observer;
}

function freehandOval(width,height,seed){
  const radius=Math.min(width,height)/2-.8;
  const run=Math.abs(width-height),arc=Math.PI*radius;
  const length=2*(run+arc),cycles=Math.max(3,Math.round(length/62));
  const phase=seed*2*Math.PI,offset=(14+13*seed)*Math.PI/180;
  // Sample in arc length so longer labels get more waves at the same depth.
  const count=Math.max(120,Math.ceil(length));
  const wave=Array.from({length:count},(_,i)=>{
    const t=2*Math.PI*i/count;
    const variation=.21*Math.sin(t+phase)+.12*Math.cos(2*t+offset)+.035*Math.sin(3*t-phase);
    const envelope=.78+.13*Math.cos(2*t-phase)+.09*Math.sin(3*t+offset);
    return Math.sin(cycles*(t+variation)+phase)*envelope;
  });
  const mean=wave.reduce((sum,v)=>sum+v,0)/count;
  const peak=Math.max(...wave.map(v=>Math.abs(v-mean)));
  const outer=[],inner=[];
  // Walk the top, right cap, bottom and left cap. Offset both edges of
  // the 1px stroke along the same normal, keeping the label and hit box fixed.
  wave.forEach((value,i)=>{
    const s=(length*i/count+run/2)%length;
    let x,angle;
    if(s<run){
      x=s-run/2;angle=0;
    }else if(s<run+arc){
      x=run/2;angle=(s-run)/radius;
    }else if(s<2*run+arc){
      x=1.5*run+arc-s;angle=Math.PI;
    }else{
      x=-run/2;angle=Math.PI+(s-2*run-arc)/radius;
    }
    const r=radius-.6*(value-mean)/peak;
    const nx=Math.sin(angle),ny=-Math.cos(angle);
    function point(distance){
      let u=x+nx*distance,v=ny*distance;
      if(width<height)[u,v]=[-v,u];
      return (width/2+1+u).toFixed(2)+' '+(height/2+1+v).toFixed(2);
    }
    outer.push(point(r+.5));
    inner.push(point(r-.5));
  });
  const path=points=>'path("M'+points.join('L')+'Z")';
  return {outer:path(outer),inner:path(inner)};
}

function labelArticleFigures(article){
  // Only authored interactions qualify. Playback, zoom and links also use buttons.
  const tap=`<svg class="figure-tap" role="img" aria-label="Interactive" viewBox="0 0 30 30"
      fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M11.3 17.8V7.5a1.9 1.9 0 0 1 3.8 0v6.1-2a1.85 1.85 0 0 1 3.7 0V14v-1.2a1.85 1.85 0 0 1 3.7 0v2.4-.7a1.8 1.8 0 0 1 3.6 0v4.2c0 3.8-2 6.2-2.3 8.2H12.2L5.1 17.8c-1.3-2.2 1.1-4.2 3.1-2.6Z M6.9 3.5l1.6 1.6M4.3 9l2.4-.2M13.2 1.1v1.6M18 4.7l1.8-1.6"/></svg>`;
  article.querySelectorAll('figure').forEach((figure,index)=>{
    // Alternate views share a number. Keep authored subfigures such as 6a and 6b.
    for(const caption of figure.querySelectorAll('figcaption')){
      let number=caption.querySelector(':scope > i:first-child');
      if(!number){
        number=article.ownerDocument.createElement('i');
        number.textContent='Fig. '+(index+1);
        // Keep rich text in one flex item and preserve existing live regions.
        if(caption.childNodes.length>1){
          const text=article.ownerDocument.createElement('span');
          text.append(...caption.childNodes);
          caption.append(text);
        }
        caption.prepend(number);
      }
      number.classList.add('figure-number');
      if(figure.hasAttribute('data-interactive'))number.insertAdjacentHTML('beforeend',tap);
    }
  });
}

/* Lucide Play, Pause, Square and RotateCcw, lucide-react 1.31.0
 * Copyright (c) 2026 Lucide Icons and Contributors
 * Permission to use, copy, modify, and/or distribute this software for any
 * purpose with or without fee is hereby granted, provided that the above
 * copyright notice and this permission notice appear in all copies.
 * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
 * WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
 * MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
 * ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
 * WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
 * ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
 * OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
 *
 * Feather (Square and RotateCcw), Copyright (c) 2013-present Cole Bemis
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
const playbackIcons={
  Play:'<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
  Pause:'<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
  Stop:'<rect width="18" height="18" x="3" y="3" rx="2"/>',
  Replay:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'
};

function setPlaybackAction(button,action,subject=''){
  const label=subject?action+' '+subject:action;
  if(button.title===label&&button.classList.contains('article-playback'))return;
  button.classList.add('article-playback');
  button.title=label;
  button.setAttribute('aria-label',label);
  button.innerHTML=`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${playbackIcons[action==='Resume'?'Play':action]}</svg>`;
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
  'natalie-ui':{title:'From toolbar <em>to tower</em>',mount:mountNatalieStory},
  bitflip:{title:'<em>BITFLIP</em>'},
  flywheel:{title:'<em>Flywheel</em>'},
  swimming:{title:'The koi that <em>missed lunch</em>',mount:mountMotionStory},
  'koi-pond':{title:'Growing a koi <em>from a riverbank</em>',mount:mountPondStory},
  'river-sky':{title:'The river that <em>became a cloud</em>',mount:mountSkyStory},
  'burning-type':{title:'The fine print <em>caught fire</em>',mount:mountBurningStory},
  'website-renovation-signpost':{title:'The bright end <em>of the line</em>',mount:mountSignpost},
  'long-mission-orchestrator':{title:'Long Mission <em>Orchestrator</em>',mount:mountMissionStory,by:'Yiliang Shao'},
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
    return `<div class="by">${piece.name}<i>Developed ${projectPeriod(piece)}</i></div>`;
  }
  const date=workDateLabel(piece,'long');
  const time=`<time datetime="${workDateISO(piece)}">${date}</time>`;
  if(!tangent){
    const by=piece.by.replace(' · '+date,'');
    return `<div class="by">${by}</div>${time}`;
  }
  const story=tangentStories[piece.slug];
  const by=story?.mount?story.by:piece.by;
  return by?`<div class="by">${by}${time}</div>`:time;
}

// Date the work itself. A later release or portal entry can postdate it.
const indexMonths={
  'natalie-ui':7, // Unit Stack frame and bar transitions, July 2026
  flywheel:12,'additive-effect':4,
  swimming:9, 'koi-pond':12, 'river-sky':12, 'burning-type':9,
  'long-mission-orchestrator':6, // June harness design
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
function workDateISO({slug,year,day},month=indexMonths[slug]){
  return month?`${year}-${pad(month)}${day?'-'+pad(day):''}`:String(year);
}
function newestFirst(a,b){
  // A bare year sorts after its dated entries, including January.
  return workDateISO(b).localeCompare(workDateISO(a));
}
function workDateLabel(work,month){
  if(!indexMonths[work.slug])return String(work.year);
  return new Date(indexTimestamp(work)).toLocaleDateString('en-US',{
    timeZone:'UTC',month,year:'numeric',day:month==='long'&&work.day?'numeric':undefined
  });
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
