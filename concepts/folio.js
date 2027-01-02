const selections = [
  {
    name: 'From Prototype to Massing', kind: 'Machine learning', year: 2026,
    slug: 'prototype-to-massing', image: 'fig-01.jpg',
    pdf: 'Shao_From-Prototype-to-Massing_ACADIA-2026_camera-ready.pdf',
    alt: 'Architectural models and graphs of their façades',
    by: 'Yiliang Shao · ACADIA 2026',
    text: 'Which part of a tower should inherit a particular façade detail? Two bays can look identical and have different neighbors. I trained a graph neural network to use that context. On held-out synthetic pairs, its first match from sample to building was correct 96.5% of the time, compared with 76.5% for direct geometric matching.'
  },
  {
    name: 'How Many Floor Types?', kind: 'Optimization', year: 2026,
    slug: 'floor-types', image: 'fig-07.png',
    pdf: 'Shao_Deciding-How-Many-Floor-Types_IJAC-2026_manuscript.pdf',
    alt: 'A color-coded stacking diagram of a residential tower',
    by: 'Yiliang Shao · Accepted by IJAC',
    text: 'A 55-story tower calls for a particular mix of 814 apartments. Could a builder deliver it with just three distinct floor plans? An exact feasibility test rules out three. A working arrangement with four establishes the minimum.'
  },
  {
    name: 'Canti-Lever House', kind: 'Architecture', year: 2025,
    slug: 'canti-lever-house', image: 'hero.jpg',
    alt: 'A continuous plaza beneath the glass podium of the proposed Canti-Lever House',
    by: 'Luke Edwards, Bin Liu, Pablo Ruiz and Yiliang Shao · SOM Fall Design Challenge',
    text: 'The glass podium of Lever House appears to float until you walk beneath it and meet the columns. Our proposal takes that first impression literally. A timber truss carries the podium over an open plaza. Upstairs, the same truss gives the room its shape.',
    more: ['fig-01.jpg', 'fig-10.jpg', 'fig-13.jpg']
  },
  {
    name: 'Natalie', kind: 'Software', year: 2026,
    slug: 'natalie', image: 'hero.png',
    alt: 'Natalie’s command bar in Rhino',
    by: 'Yiliang Shao · Creator and lead developer · SOM',
    text: 'At SOM, architects were drawing the same building as a massing, a unit plan and a façade. I built Natalie to carry design decisions between those representations inside Rhino. One set of tools transfers façade details across scales. Another stacks apartments into a tower and lays out rooms inside each unit.',
    more: ['../linkage-to-rhino-blocks/hero.jpg', '../unit-stack-calculation/hero.png']
  },
  {
    name: 'Notra', kind: 'Fabrication', year: 2025,
    slug: 'notra', image: 'fig-01.jpg',
    pdf: 'Liu-Shao-Zhang-Lu_Notra_ACADIA-2025_camera-ready.pdf',
    alt: 'Curved plywood joints in the timber frame of the Notra table',
    by: 'Yulun Liu, Yiliang Shao, Yicheng Zhang and Yao Lu · ACADIA 2025',
    text: 'We built a coffee table to test a timber space frame. Varying the spacing and depth of cuts in flat plywood let us bend the strips into curved joints. The joint geometry lives in the cutting pattern.'
  },
  {
    name: 'The Paved World', kind: 'Essay', year: 2026,
    slug: 'the-paved-world', image: 'hero.jpg',
    alt: 'Two mechanical figures walking on paved ground and across a marsh',
    by: 'Yiliang Shao · June 2026',
    text: '“An agent’s usefulness is a property of the terrain it stands on, not the size of its mind. We have been measuring the traveler and ignoring the road.”',
    url: 'https://yiliangs.substack.com/p/the-paved-world'
  },
  {
    name: 'Graphic Statics in Timber', kind: 'Structures', year: 2023,
    slug: 'timber-stm', image: 'hero.jpg', alt: 'Detail of a timber structural model',
    pdf: 'Gao-Shao-Akbarzadeh_Graphic-Statics-Strut-and-Tie-Timber_Buildings-2023.pdf',
    by: 'Yuanben Gao, Yiliang Shao and Masoud Akbarzadeh · Buildings',
    text: 'The path a load takes through a structure can guide its design. We used graphic statics and topology optimization to separate compression members from tension ties and search for a timber frame that minimizes the load path.'
  },
  {
    name: 'The Eyeball Line', kind: 'Essay', year: 2026,
    slug: 'the-eyeball-line', image: 'hero.jpg',
    alt: 'A beam of light picks out one person among rows of machines',
    by: 'Yiliang Shao · June 2026',
    text: 'Why does the price of AI change when a human stops watching? This essay follows the difference between the inference we watch and the work we leave running.',
    url: 'https://yiliangs.substack.com/p/the-eyeball-line'
  },
  {
    name: 'Dividing a floor into apartments', kind: 'Natalie', year: 2026,
    slug: 'unit-demising-calculation', image: 'hero.png', alt: 'Unit boundaries and entrances around the core in Natalie',
    by: 'Yiliang Shao · Design and development · SOM',
    text: 'A list of apartments can fit the area of a floor and still leave a unit without a front door. The tool I built for Natalie cuts the space between the corridor and the façade into apartments, checks each entrance and its frontage, then ranks the layouts that work.',
    video: 'hero.mp4'
  },
  {
    name: 'Room Layout Solver', kind: 'Natalie',
    slug: 'room-layout-solver', image: 'hero.png', alt: 'A residential unit subdivided into rooms in Natalie',
    by: 'Yiliang Shao · Design and development · SOM',
    text: 'A bedroom might need to touch its bathroom, while a hallway can connect it to the living room. My solver divides an apartment into rooms, routes the hallways and checks the finished plan against both kinds of relationships.',
    video: 'hero.mp4'
  },
  {
    name:'Everything Was a Cache', kind:'Essay', year:2026,
    slug:'everything-was-a-cache', image:'hero.jpg', alt:'A reader surrounded by shelves of parcels',
    by:'Yiliang Shao · June 2026',
    text:'“Two things fell out of my life this year, and it took me months to notice they fell for the same reason.”',
    url:'https://yiliangs.substack.com/p/everything-was-a-cache'
  }
];

// The subject headings and group assignments are editorial proposals for these studies.
const groups=['SOM','Research','Essays','Tools & projects'];
const subjects=[
  ['Housing','From unit mix to room layout','unit-stack-calculation unit-demising-calculation room-layout-solver floor-types floorcheck resibench residential-program-responsive-facade-layout'],
  ['Façade systems','From prototype to building','ai-layout prototype-to-massing building-graph-neural-network linkage-to-rhino-blocks residential-program-responsive-facade-layout synchronisation-to-the-rhino-ecosystem'],
  ['Structures','From load path to fabrication','canti-lever-house timber-stm notra floralis glass-bridge dove-wave'],
  ['AI & work','Agents, software and attention','the-paved-world everything-was-a-cache the-eyeball-line long-mission-orchestrator knowledge-ratchet agent-usage-stat resibench'],
  ['Design software','Building tools for practice','natalie rhino-worktree-launcher synchronisation-to-the-rhino-ecosystem linkage-to-rhino-blocks website-renovation-signpost']
];
const order=[...new Set([...selections,...collection.items].map(w=>w.slug))];
const works=order.map((slug,id)=>{
  const base=collection.items.find(w=>w.slug===slug);
  const group=['Platform','Natalie'].includes(base.kind)||slug==='canti-lever-house'?0:
    ['Research','R&D'].includes(base.kind)?1:base.kind==='Essay'?2:3;
  const topics=subjects.flatMap((row,i)=>row[2].split(' ').includes(slug)?[i]:[]);
  const w={...base,...selections.find(w=>w.slug===slug),id,group,topics,related:new Set()};
  if(slug==='natalie') w.video='hero.mp4';
  if(slug==='website-renovation-signpost'){
    delete w.url;
    w.by='Yiliang Shao';
    w.text='While rebuilding my site, I used a Gray-Scott reaction-diffusion simulation as the holding page. A dozen characters translate the changing field into type, with a fixed sign at its center.';
  }
  return w;
});
const workSlug=slug=>slug==='claude-memento'?'knowledge-ratchet':slug;
const bySlug=slug=>works.find(w=>w.slug===workSlug(slug));
function link(a,b){
  bySlug(a).related.add(bySlug(b));
  bySlug(b).related.add(bySlug(a));
}
for(const [a,list] of Object.entries(collection.links))for(const b of list) link(a,b);
for(const w of works)if(w.link)link(w.slug,w.link);
for(const [a,b] of [
 ['rhino-agent-harness','rhino-worktree-launcher'],['stackmix','natalie'],
 ['notra','timber-stm'],['floorcheck','resibench'],['floorcheck','room-layout-solver'],
 ['the-paved-world','long-mission-orchestrator'],['the-eyeball-line','agent-usage-stat'],
 ['everything-was-a-cache','the-paved-world'],['the-paved-world','resibench'],
 ['the-eyeball-line','the-paved-world']
])link(a,b);
const byGroup=i=>collection.items.map(w=>bySlug(w.slug)).filter(w=>w.group===i);
const byTopic=i=>subjects[i][2].split(' ').map(bySlug);
const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const pad = n => String(n).padStart(2, '0');
const asset = (w, file = w.image) => '../assets/' + w.slug + '/' + file;
const arrow = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12h17m-8-8 8 8-8 8"/></svg>';
const groupNav=groups.map((name,i)=>`<button data-page="group${i}">${name}</button>`).join('');
const nav = `<nav>${groupNav}<button data-page="about">About</button></nav>`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const publicSite = document.body.dataset.portfolio==='river';
const homeTitle = 'Yiliang Shao';
const routes = publicSite ? {river} : { section, connections, editions, ascii, river };
let controller;
let onKey;
let page;

function render() {
  if(publicSite && location.hash.startsWith('#/')){
    const slug=location.hash.slice(2);
    if(/^cv(?:\/(?:serif|mono))?$/.test(slug)){
      location.replace('./cv.html');
      return;
    }
    const work=bySlug(slug);
    const section={writing:'research',tooling:'practice'};
    const route=work?typeNames[work.group].toLowerCase()+'/'+work.slug:
      Object.hasOwn(section,slug)?section[slug]:'';
    history.replaceState(history.state,'','#river'+(route?'/'+route:''));
  }
  const [key,...parts]=location.hash.slice(1).split('/');
  const id=publicSite?'river':key;
  if(document.body.className===id&&onKey?.visit){
    onKey.visit(parts);
    return;
  }
  controller?.abort();
  controller = new AbortController();
  dialog.close();
  dialog.className = "";
  const route = Object.hasOwn(routes, id) ? id : 'section';
  main.className='';
  document.body.className = route;
  const study = {section:'Field Guide', connections:'Connections', editions:'Collection', ascii:'In Type'}[route];
  document.title = study ? homeTitle + ' / ' + study : homeTitle;
  onKey = routes[route](controller.signal);
  if(onKey?.visit&&parts.length)onKey.visit(parts);
}

const trail=[];
function related(w){
  if(!w.related.size)return '';
  return `<div class="related"><small>Related work</small>${[...w.related].map(item=>`<button data-page="${item.id}">${item.name} ${arrow}</button>`).join('')}</div>`;
}
function listMarkup(key,names=groups,order=groups.map((_,i)=>i)){
  const topic=key.startsWith('topic');
  const index=Number(key.slice(5));
  const title=topic?subjects[index][0]:key==='index'?'All work':names[index];
  const parts=order.map(i=>{
    const name=names[i];
    if(!topic && key!=='index' && i!==index)return '';
    const list=topic?byTopic(index).filter(w=>w.group===i):byGroup(i);
    if(!list.length)return '';
    return `<div class="rows">${topic||key==='index'?`<h3>${name}</h3>`:''}${list.map(w=>`<button data-page="${w.id}"><strong>${w.name}</strong><small>${w.year}</small></button>`).join('')}</div>`;
  }).join('');
  return `<h2 id="title">${title}</h2>${parts}`;
}
function profileMarkup(){
  return `<h2 id="title">Yiliang Shao</h2>
      <p>I’m a senior computational design specialist at Skidmore, Owings &amp; Merrill in Chicago. I created Natalie, the firm’s computational design platform, and lead its development.</p>
      <p>My research spans machine learning, residential planning and structural design. I also write essays about AI and build tools for my own work.</p>
      <div class="links"><button data-page="index">All work ${arrow}</button><a href="https://github.com/yiliangs">GitHub ${arrow}</a></div>
      <p>yiliangsh@gmail.com</p>`;
}
function workMarkup(w,names=groups){
  return `<small>${names[w.group]} &nbsp; / &nbsp; ${w.year}</small><h2 id="title">${w.name}</h2><div class="by">${w.by}</div>
      ${workBody(w)}`;
}
function workBody(w){
  const href=w.url||(w.pdf&&asset(w,w.pdf));
  const label=w.resource||(w.pdf?'Read the paper (PDF)':w.group===2?'Read the essay':'View repository');
  const media=w.video?`<video controls playsinline preload="none" poster="${asset(w)}" src="${asset(w,w.video)}" aria-label="${w.name}"></video>`:
    w.image?`<img src="${asset(w)}" alt="${w.alt||w.name}">`:'';
  const figure=f=>typeof f==='string'?`<img src="${asset(w,f)}" alt="">`:
    `<figure class="project-figure${f.compact?' compact':''}">
      ${f.heading?`<h3>${f.heading}</h3>`:''}
      <div class="project-tiles" data-layout="${f.layout||'standard'}">${f.tiles.map(([file,alt])=>
        `<button type="button" aria-label="Enlarge image. ${alt}" aria-haspopup="dialog">
          <img loading="lazy" src="${asset(w,file)}" alt="${alt}">
        </button>`).join('')}</div>
      <figcaption><small>${f.label}</small>${f.caption}</figcaption>
    </figure>`;
  return `${w.pi?`<div class="project-pi">PSL principal investigator · ${w.pi}</div>`:''}
    ${media}<p>${w.text}</p>
    ${w.contribution?`<p>${w.contribution}</p>`:''}
    ${w.more?w.more.map(figure).join(''):''}
    ${w.credit?`<div class="project-credit">${w.credit}</div>`:''}
    ${href?`<a href="${href}">${label} ${arrow}</a>`:''}
    ${related(w)}`;
}
function enlargeTile(button){
  const tiles=[...button.closest('article').querySelectorAll('.project-tiles button')];
  let index=tiles.indexOf(button);
  const viewer=document.createElement('dialog');
  viewer.className='project-viewer';
  viewer.setAttribute('aria-label','Enlarged image');
  viewer.innerHTML=`<img alt=""><button class="viewer-close">Close ×</button>
    <nav aria-label="Gallery"><button aria-label="Previous image">←</button>
      <span aria-live="polite"></span><button aria-label="Next image">→</button></nav>`;
  const image=viewer.querySelector('img');
  const [close,prev,next]=viewer.querySelectorAll('button');
  function display(step){
    index=(index+step+tiles.length)%tiles.length;
    const source=tiles[index].querySelector('img');
    image.src=source.src;
    image.alt=source.alt;
    viewer.querySelector('span').textContent=`${index+1} / ${tiles.length}`;
  }
  display(0);
  prev.onclick=()=>display(-1);
  next.onclick=()=>display(1);
  viewer.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      display(e.key==='ArrowLeft'?-1:1);
    }
  };
  close.onclick=image.onclick=()=>viewer.close();
  document.body.append(viewer);
  viewer.onclose=()=>viewer.remove();
  viewer.showModal();
}
function show(key) {
  if(!dialog.open)trail.length=0;
  if(key==='back')key=trail.pop();
  else if(dialog.open)trail.push(page);
  const back=trail.length>0;
  page=String(key);
  dialog.className='';
  if (document.body.classList.contains('editions') && readingList.some(entry=>entry[0]===Number(key))) {
    openBook(Number(key),back);
    return;
  }
  let body;
  if (page==='index'||page.startsWith('group')||page.startsWith('topic')) {
    body=listMarkup(page);
  } else body=page==='about'?profileMarkup():workMarkup(works[key]);
  dialog.innerHTML=`<div class="tools">${back?'<button data-page="back">← Back</button>':''}<button data-page="close">Close &nbsp; ×</button></div><article>${body}</article>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('button').focus();
}

dialog.addEventListener('close',()=>dialog.querySelector('video')?.pause());
// Touch browsers can dispatch a click over the dialog after the opening pointerup.
// Dismiss only gestures that start on the backdrop.
dialog.addEventListener('pointerdown', e => {
  if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left) dialog.close();
});
document.addEventListener('click', e => {
  const tile=e.target.closest('.project-tiles button');
  if(tile)return enlargeTile(tile);
  const button = e.target.closest('[data-page]');
  if (button) {
    const target = button.dataset.page;
    if (onKey?.navigate) onKey.navigate(target);
    else if (target === 'close') dialog.close();
    else show(target);
  }
});
window.addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!publicSite && ['1','2','3','4','5'].includes(e.key)) location.hash = Object.keys(routes)[Number(e.key)-1];
  else onKey?.(e);
});
window.addEventListener('hashchange', render);
render();
