// These are reading selections from papers and essays. Tools and projects stay in the full index.
const readingList=[
  [6,'Graphic<br>Statics','#c0b3fa','fig-09.jpg','Buildings','Gao, Shao & Akbarzadeh'],
  [4,'Notra','#ffd4e7','fig-04.jpg','ACADIA','Liu, Shao, Zhang & Lu'],
  [0,'Prototype<br>to Massing','#e6ff42','fig-01.jpg','ACADIA','Yiliang Shao'],
  [1,'Floor<br>Types','#ff6538','fig-07.png','IJAC · Accepted','Yiliang Shao'],
  [5,'The Paved<br>World','#f3eeda','hero.jpg','Essay · Jun 19','Yiliang Shao'],
  [10,'Everything<br>Was a Cache','#b7d7ff','hero.jpg','Essay · Jun 11','Yiliang Shao'],
  [7,'The Eyeball<br>Line','#f6b3ca','hero.jpg','Essay · Jun 10','Yiliang Shao']
];
const plates={
  0:['From Prototype to Massing', [
    ['fig-02.jpg','From a single bay to an articulated massing.'],
    ['fig-08.jpg','Training pairs at the scale of a prototype and a building.'],
    ['fig-13.jpg','What happens when the prototype leaves out a condition.']
  ]],
  1:['Deciding How Many Floor Types a Tower Needs',[
    ['fig-07.png','The 814 apartments stacked with a budget of eight templates.'],
    ['fig-05.png','Which constraint prevents a plan from fitting?'],
    ['fig-11.png','De Piek, Rotterdam. Three templates for 157 units.']
  ]],
  4:['Notra',[
    ['fig-04.jpg','A space frame at the scale of a coffee table.'],
    ['fig-03.jpg','The cutting pattern fits on one sheet of plywood.'],
    ['fig-06.jpg','Cutting, bending and assembly.']
  ]],
  6:['Graphic Statics in Timber',[
    ['hero.jpg','A timber structure shaped by its load path.'],
    ['fig-08.jpg','Eight stair studies using a single structural unit.'],
    ['fig-10.jpg','The same design method applied to a ten-level structure.']
  ]]
};
const passages={
  5:'Give an agent a night and a web app, and you wake to something close to magic. It read the ticket, wrote the code, ran the tests, watched them go red, repaired itself, ran them again, opened the pull request. Nobody touched it. It looks like the future arrived while you slept.',
  7:'Run two Claude Code sessions tonight. In the first, you sit at the terminal, watch the agent work, interrupt it, steer it. In the second, you kick off the identical job headlessly and go to bed. Same model, same task, same tokens burned.',
  10:'Two things fell out of my life this year, and it took me months to notice they fell for the same reason.'
};
function openBook(id,fromIndex){
  const w=works[id];
  const [title,figures]=plates[id]||[w.name,[[w.image,'Cover illustration']]];
  const [, ,stock,,venue]=readingList.find(issue=>issue[0]===id);
  dialog.className='reader';
  dialog.style.setProperty('--paper',stock);
  dialog.innerHTML=`<div class="tools"><button data-page="${fromIndex?'back':'close'}">${fromIndex?'← Back':'Close'} &nbsp;</button></div>
    <div class="spread">
      <section>
        <small>${venue} &nbsp; / &nbsp; ${w.year}</small>
        <h2 id="title">${title}</h2>
        <div class="by">${w.by.split(' · ')[0]}</div>
        <p>${passages[id]||w.text}</p>
        <a href="${w.url||asset(w,w.pdf)}">${w.url?'Continue reading':'Full paper (PDF)'} ${arrow}</a>
        ${related(w)}
      </section>
      <figure>
        <img>
        <figcaption aria-live="polite"></figcaption>
        <div class="turn">${figures.length>1?`<button aria-label="Previous figure">${arrow}</button><small></small><button aria-label="Next figure">${arrow}</button>`:''}</div>
      </figure>
    </div>`;
  let current=0;
  const draw=()=>{
    const [file,caption]=figures[current];
    const img=dialog.querySelector('img');
    img.src=asset(w,file);
    img.alt=caption;
    dialog.querySelector('figcaption').textContent=caption;
    if(figures.length>1) dialog.querySelector('.turn small').textContent='Plate '+(current+1)+' / '+figures.length;
  };
  dialog.querySelectorAll('.turn button').forEach((b,i)=>b.onclick=()=>{
    current=(current+(i?1:-1)+figures.length)%figures.length;
    draw();
  });
  draw();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('.tools button').focus();
}

function editions(signal) {
  let cleanup;
  function browse(section){
    cleanup?.abort();
    cleanup=new AbortController();
    const featured=['room-layout-solver','notra','canti-lever-house','prototype-to-massing','the-paved-world','agent-usage-stat','everything-was-a-cache'];
    const titles={
      'residential-program-responsive-facade-layout':'Program-responsive façades',
      'synchronisation-to-the-rhino-ecosystem':'Rhino synchronization',
      'building-graph-neural-network':'Training the façade network'
    };
    const projects=section===-1?featured.map(bySlug):byGroup(section);
    const issues=projects.map(w=>readingList.find(row=>row[0]===w.id)||
      [w.id,titles[w.slug]||w.name,['#fff0d5','#b4fa88','#fde7ff','#f1f1ed'][w.group],
       w.slug==='canti-lever-house'?'fig-13.jpg':w.image,groups[w.group],w.video?'Watch demo':w.kind]);
  main.innerHTML = `
    <header><nav>${['Selected',...groups].map((label,i)=>`<button data-filter="${i-1}" aria-pressed="${section===i-1}">${label}</button>`).join('')}</nav><button data-page="about">About</button></header>
    <h1><span>Yiliang</span> <span>Shao</span></h1>
    <div class="shelf">
    ${issues.map(([id,title,color,photo,venue,authors],i)=>`<button class="issue v${id} ${readingList.some(book=>book[0]===id)?'print':works[id].group===3?'app':works[id].group===1?'report':'film'}" aria-label="Open ${works[id].name}" style="--stock:${color}">
      <span class="cover">
        <span class="imprint"><span>${venue}</span>${works[id].year}</span>
        <strong>${title}</strong>
        ${photo?`<img draggable="false" src="${asset(works[id],photo)}" alt="">`:`<span class="stat">${works[id].slug==='resibench'?'150<br>floors':'14,902<br>plans'}</span>`}
        <span class="binding">${authors}</span>
      </span>
    </button>`).join('')}
    </div>
    <footer>
      <button class="mix">Lay flat</button>
      <button class="browse" data-page="index">All work (${works.length})</button>
      <div class="paging"><button aria-label="Previous cover">${arrow}</button><span aria-live="polite"></span><button aria-label="Next cover">${arrow}</button></div>
    </footer>`;
  main.className='';
  main.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>browse(Number(b.dataset.filter)));
  const shelf = main.querySelector('.shelf');
  const items = [...shelf.querySelectorAll('.issue')];
  const count = main.querySelector('.paging span');
  const [prev,next] = main.querySelectorAll('.paging button');
  const n = issues.length;
  let flat = false, center = section===-1?3:0, pointer, offset = 0;
  function position() {
    items.forEach((el,i)=>{
      const side=Math.floor(n/2);
      const slot = (i-center+n+side)%n-side;
      const d = slot+offset;
      el.style.setProperty('--shift',d);
      el.style.setProperty('--rise',Math.min(2.7,Math.abs(d)**1.2));
      el.style.setProperty('--angle',(d*6+[0,-3,2,-4,0,2,-3,1][i%8])+'deg');
      el.style.zIndex = 10-Math.round(Math.abs(d)*2);
      el.style.visibility = !flat && Math.abs(d)>3.15?'hidden':'visible';
      el.tabIndex = flat || slot===0 ? 0 : -1;
    });
    count.textContent = pad(center+1)+' / '+pad(n);
    shelf.setAttribute('aria-label',works[issues[center][0]].name);
  }
  function move(step) {
    const focused = items.includes(document.activeElement);
    center = (center+step+n)%n;
    offset = 0;
    position();
    if(focused) items[center].focus({preventScroll:true});
  }
  position();
  next.onclick = ()=>move(1);
  prev.onclick = ()=>move(-1);
  main.querySelector('.mix').onclick = e=>{
    flat=!flat;
    main.classList.toggle('flat',flat);
    e.currentTarget.textContent=flat?'Fan out':'Lay flat';
    position();
  };
  items.forEach((el,i)=>{
    el.onclick = e=>{
      if(e.detail===0) show(issues[i][0]);
    };
  });
  shelf.onpointerdown = e=>{
    const target = e.target.closest('button');
    pointer = {x:e.clientX,target};
    shelf.setPointerCapture(e.pointerId);
    shelf.classList.add('dragging');
  };
  shelf.onpointermove = e=>{
    if(!pointer || flat) return;
    const dx = e.clientX-pointer.x;
    offset = Math.max(-1,Math.min(1,dx/(items[0].offsetWidth*.83)));
    position();
  };
  shelf.onpointerup = e=>{
    if(!pointer) return;
    shelf.classList.remove('dragging');
    const distance = e.clientX-pointer.x;
    if((flat||Math.abs(distance)<8) && pointer.target) {
      const index = items.indexOf(pointer.target);
      move(index-center);
      show(issues[index][0]);
    } else move(Math.abs(offset)>.16?-Math.sign(offset):0);
    pointer = null;
  };
  shelf.onpointercancel = ()=>{
    pointer = null;
    shelf.classList.remove('dragging');
    move(0);
  };
  let last = -Infinity;
  main.addEventListener('wheel',e=>{
    const delta = Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(!flat && performance.now()-last>420 && Math.abs(delta)>6 && !e.ctrlKey) {
      move(Math.sign(delta));
      last = performance.now();
    }
  }, {signal:cleanup.signal});
  onKey=e=>{
    if(flat)return;
    if(e.key==='ArrowLeft') move(-1);
    if(e.key==='ArrowRight') move(1);
  };
  }
  signal.addEventListener('abort',()=>cleanup?.abort());
  browse(-1);
  return onKey;
}
