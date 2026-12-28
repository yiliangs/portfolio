function connections(signal) {
  const items=groups.flatMap((_,i)=>byGroup(i));
  const shortNames={
    'synchronisation-to-the-rhino-ecosystem':'Rhino model synchronization',
    'residential-program-responsive-facade-layout':'Program-responsive façades',
    'unit-demising-calculation':'Unit demising',
    'website-renovation-signpost':'Website renovation',
    'building-graph-neural-network':'Building the façade network'
  };
  main.innerHTML=`
    <header><button data-page="about">Yiliang Shao</button><span>Computational design &amp; writing</span><button data-page="about">About ${arrow}</button></header>
    <div class="legend mono"><span>By practice</span><span>${items.length} works</span><span>By subject</span></div>
    <div class="cross">
      <svg class="threads" aria-hidden="true"></svg>
      <div class="practices">${groups.map((name,i)=>`<button data-page="group${i}" style="--color:var(--g${i})">${name}<sup>${byGroup(i).length}</sup></button>`).join('')}</div>
      <div class="titles">${items.map(w=>`<button style="--color:var(--g${w.group})" data-page="${w.id}"><span>${shortNames[w.slug]||w.name}</span><small>${w.year}</small></button>`).join('')}</div>
      <div class="terms">${subjects.map(([title],i)=>`<button data-page="topic${i}">${title}</button>`).join('')}</div>
    </div>`;
  const cross=main.querySelector('.cross');
  const svg=cross.querySelector('svg');
  const types=[...cross.querySelectorAll('.practices button')];
  const terms=[...cross.querySelectorAll('.terms button')];
  const titles=[...cross.querySelectorAll('.titles button')];
  function draw(){
    const origin=cross.getBoundingClientRect();
    function edge(el,right){
      const r=el.getBoundingClientRect();
      return [r[right?'right':'left']-origin.left+(right?8:-8),r.top-origin.top+r.height/2];
    }
    function thread(a,b,w,i,side){
      const [x,y]=edge(a,true),[u,v]=edge(b,false);
      const mid=(x+u)/2;
      return `<g data-row="${i}" style="--color:var(--g${w.group})">
        <path d="M${x} ${y} C${mid} ${y} ${mid} ${v} ${u} ${v}"/>
        <circle cx="${side?x:u}" cy="${side?y:v}" r="2.4"/></g>`;
    }
    svg.innerHTML=items.map((w,i)=>thread(types[w.group],titles[i],w,i,false)+
      w.topics.map(t=>thread(titles[i],terms[t],w,i,true)).join('')).join('');
  }
  function highlight(match){
    cross.classList.toggle('tracing',!!match);
    function focus(el,active){el.classList.toggle('bright',active)}
    const chosen=items.map(w=>!match||match(w));
    titles.forEach((el,i)=>focus(el,chosen[i]));
    types.forEach((el,g)=>focus(el,items.some((w,i)=>chosen[i]&&w.group===g)));
    terms.forEach((el,t)=>focus(el,items.some((w,i)=>chosen[i]&&w.topics.includes(t))));
    svg.querySelectorAll('g').forEach(el=>focus(el,chosen[Number(el.dataset.row)]));
  }
  function bind(el,match){
    el.onpointerenter=el.onfocus=()=>highlight(match);
    el.onpointerleave=el.onblur=()=>highlight(null);
  }
  types.forEach((el,i)=>bind(el,w=>w.group===i));
  terms.forEach((el,i)=>bind(el,w=>w.topics.includes(i)));
  titles.forEach((el,i)=>bind(el,w=>w===items[i]));
  const observer = new ResizeObserver(draw);
  observer.observe(cross);
  signal.addEventListener('abort',()=>observer.disconnect());
  draw();
}
