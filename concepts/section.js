function section(signal) {
  const scales = ['unit-stack-calculation','unit-demising-calculation','room-layout-solver'].map(slug=>bySlug(slug).id);
  const pictures=['','prototype-to-massing/fig-03.jpg','timber-stm/fig-11.jpg','the-paved-world/hero.jpg','natalie/hero.png'];
  main.innerHTML = `
    <header>
      <div class="stamp"><svg viewBox="0 0 44 44" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
        <path d="m3 13 19-10 19 10-19 10z" fill="currentColor"/><path d="m3 19 19 10 19-10M3 25l19 10 19-10M3 31l19 10 19-10"/></svg>
        <span class="mono">Selected work<br>2023 to 2026</span></div>${nav}
    </header>
    <div class="intro">
      <h1>Yiliang<br>Shao<span>.</span></h1>
      <p>Computational designer, <br>researcher and writer <br>in Chicago.</p>
      <button data-page="index">All work ${arrow}</button>
    </div>
    <div class="model">
      <canvas aria-label="A tower, an enlargement of one floor, and a further enlargement of one apartment. Drag to rotate."></canvas>
      <div class="topicArt"></div>
      <div class="levels">${subjects.map(([name,subtitle],i)=>`
        <button data-page="topic${i}"><span>${name} ${arrow}</span><small>${subtitle}</small></button>`).join('')}
      </div>
    </div>
    <footer>
      <div class="mono"><i></i>Chicago, IL <time></time></div>
      <button class="rotate mono" title="Reset rotation" aria-label="Reset model rotation">
        <svg viewBox="0 0 40 20" width="38" fill="none" stroke="currentColor"><path d="M24 15C44 14 44 4 20 4S-4 15 17 15l-5-4m5 4-5 4"/></svg>Drag to rotate
      </button>
      <span class="mono"><span class="caption">Housing &nbsp; / &nbsp; Three scales</span></span>
    </footer>`;
  const canvas = main.querySelector('canvas');
  // The color at each pixel identifies the visible floor after rotation and lifting.
  const hitMap = document.createElement('canvas');
  hitMap.width = 600;
  hitMap.height = 860;
  const mask = hitMap.getContext('2d', {willReadFrequently:true});
  const buttons = [...main.querySelectorAll('.levels button')];
  const lifts = [0,0,0];
  const time = main.querySelector('time');
  const fmt = new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',hour:'2-digit',minute:'2-digit',hour12:false});
  function updateClock() {time.textContent = fmt.format(Date.now())}
  updateClock();
  const timer = setInterval(updateClock,10000);
  const initial = .59;
  let selected, frame, drag, angle = initial;
  function paint() {
    frame = null;
    let moving = false;
    lifts.forEach((n,i)=>{
      const target = i===selected ? 5 : 0;
      if (Math.abs(target-n)<.25 || reduced.matches) lifts[i] = target;
      else {
        moving = true;
        lifts[i] += .22*(target-n);
      }
    });
    drawTower(canvas,mask,angle,selected,lifts);
    if(moving) invalidate();
  }
  function invalidate() { frame ??= requestAnimationFrame(paint) }
  function select(i) {
    if (selected===i) return;
    selected = i;

    invalidate();
  }
  select(1);
  const art=main.querySelector('.topicArt');
  const caption=main.querySelector('.caption');
  const rotate=main.querySelector('.rotate');
  const labels=['Housing / Three scales','From Prototype to Massing','Graphic Statics in Timber','The Paved World','Natalie'];
  function preview(i) {
    buttons.forEach((b,j)=>b.classList.toggle('selected',j===i));
    canvas.hidden=rotate.hidden=i!==0;
    art.innerHTML=i?`<img alt="${labels[i]}" src="../assets/${pictures[i]}">`:'';
    caption.textContent=labels[i];
  }
  preview(0);
  buttons.forEach((b,i)=>{
    b.onpointerenter=e=>{if(e.pointerType==='mouse')preview(i)};
    b.onfocus=()=>preview(i);
  });
  rotate.onclick = ()=>{angle = initial; invalidate()};
  const observer = new ResizeObserver(invalidate);
  observer.observe(canvas);
  signal.addEventListener('abort',()=>{
    clearInterval(timer);
    cancelAnimationFrame(frame);
    observer.disconnect();
  });
  function hit(e) {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX-r.left)*600/r.width;
    const y = (e.clientY-r.top)*860/r.height;
    const [red,,,alpha] = mask.getImageData(x,y,1,1).data;
    if (alpha>100) return Math.round(red/40)-1;
  }
  canvas.onpointerdown = e => {
    drag = {x:e.clientX, angle, moved:false};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    if (drag) {
      const dx = e.clientX-drag.x;
      if(Math.abs(dx)>4) drag.moved = true;
      angle = drag.angle + dx*.009;
      invalidate();
    } else if(e.pointerType==='mouse') {
      const i = hit(e);
      if(i!==undefined) select(i);
    }
  };
  canvas.onpointercancel = ()=>{drag = null};
  canvas.onpointerup = e => {
    const i = hit(e);
    if (drag && !drag.moved && i!==undefined) {
      select(i);
      show(scales[i]);
    }
    drag = null;
  };
  return e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      angle += e.key==='ArrowLeft'?-.12:.12;
      invalidate();
    }
    if (e.key==='ArrowUp'||e.key==='ArrowDown') {
      e.preventDefault();
      const i=buttons.indexOf(main.querySelector('.levels .selected'));
      buttons[(i+(e.key==='ArrowUp'?4:1))%5].focus();
    }
  };
}
