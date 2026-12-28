function ascii(signal){
  const labels=typeNames;
  const forms=['courtyard building','trefoil knot','open book','gear'];
  const samples=labels.map((_,i)=>byGroup(i).map(w=>w.name+' / '+w.text).join(' + ')
    .normalize('NFKD').replace(/[^!-~]/g,''));
  main.innerHTML=`
    <header><button data-page="index">All work</button>
      <div class="utilities"><button data-page="about">About</button><button class="light" aria-pressed="false">Night</button></div>
    </header>
    <div class="cover-scene">
      <h1 class="spine"><span>Yiliang Shao</span><canvas aria-hidden="true"></canvas></h1>
      <p class="discipline">Computational design<br>and writing</p>
      <nav class="sculptures" aria-label="Portfolio sections">
        ${typeOrder.map(i=>`<button class="choice" data-group="${i}">${labels[i]}</button>`).join('')}
        <button class="object"><canvas aria-hidden="true"></canvas></button>
      </nav>
    </div>
    <div class="type-page" hidden></div>`;
  const choices=[...main.querySelectorAll('.choice')];
  const object=main.querySelector('.object');
  const canvas=object.querySelector('canvas');
  const light=main.querySelector('.light');
  object.title='Drag to change sections, click to open';
  const spine=main.querySelector('.spine canvas');
  const drawName=typeSpine(spine);
  drawName(false);
  const model=typeModel(),renderer=typeRenderer(canvas,model,samples);
  const poses=model.forms.map((_,i)=>model.forms.map((_,j)=>Number(i===j)));
  const weights=new Float32Array(poses[1]);
  const base=weights.slice();
  const shape=new Float32Array(model.forms[1].length);
  let angle=0,night=false,turn=0,lastFrame=null,anim=0,transition=null;
  const period=24000;
  let selected=1,drag=null,ignoreClick=false;
  let trip=null,previous=0;
  const sections=labels.map(name=>name.toLowerCase());
  const surface=main.querySelector('.type-page');
  const home=main.querySelector('.cover-scene');
  const back=main.querySelector('header>button');
  let route='',stopPage,stopReturn;
  let returnFocus;
  function draw(){
    model.pose(shape,weights,turn);
    renderer.draw(shape,trip?.section??selected,angle,night,trip);
  }
  function resize(){
    renderer.resize(Math.min(2,devicePixelRatio));
    if(trip){
      const t=trip.t;
      trip=routeLetters(previous,trip.section);
      if(trip)trip.t=t;
    }
    draw();
  }
  function mark(i){
    selected=i;
    choices.forEach(b=>{
      const current=i===Number(b.dataset.group);
      b.classList.toggle('current',current);
      if(current)b.setAttribute('aria-current','true');
      else b.removeAttribute('aria-current');
    });
    object.setAttribute('aria-label',`Open ${labels[i]}, ${forms[i]}`);
  }
  function routeLetters(from,to){
    function letters(i){
      model.pose(shape,poses[i],turn);
      return renderer.raster(shape,i,0);
    }
    return renderer.journey(letters(from),letters(to),to);
  }
  function schedule(){
    if(!anim&&!drag&&!signal.aborted&&!route&&!document.hidden&&!reduced.matches)
      anim=requestAnimationFrame(frame);
  }
  function pause(){
    cancelAnimationFrame(anim);
    anim=0;
    lastFrame=null;
  }
  function frame(now){
    anim=0;
    if(route||document.hidden||signal.aborted)return;
    // Limit idle re-typesetting to 30 fps. Read elapsed time independently of refresh rate.
    if(canvas.style.opacity==='0'){
      lastFrame=null;
    }else if(transition){
      // The letter paths were sampled at this turn. Keep the mesh at that
      // same orientation through the final frame of the morph.
      lastFrame=now;
      transition(now);
      draw();
    }else if(lastFrame===null||now-lastFrame>=32){
      const elapsed=lastFrame===null?0:Math.min(now-lastFrame,100);
      lastFrame=now;
      turn=(turn+elapsed*2*Math.PI/period)%(2*Math.PI);
      draw();
    }
    schedule();
  }
  function motionChanged(){
    if(reduced.matches){
      pause();
      transition=null;
      trip=null;
      angle=0;
      weights.set(poses[selected]);
      draw();
    }else schedule();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?pause():schedule(),{signal});
  reduced.addEventListener('change',motionChanged,{signal});
  function morph(i){
    if(route||drag||selected===i)return;
    stopReturn?.();
    previous=selected;
    trip=reduced.matches?null:routeLetters(previous,i);
    mark(i);
    if(reduced.matches){motionChanged();return}
    base.set(weights);
    const start=performance.now(),initialAngle=angle;
    transition=now=>{
      const t=Math.max(0,Math.min(1,(now-start)/980));
      const smooth=t*t*t*(t*(t*6-15)+10);
      model.blend(weights,base,poses[selected],smooth);
      angle=initialAngle*(1-smooth)+Math.sin(t*Math.PI)*.21;
      if(trip)trip.t=t;
      if(t===1){trip=null;transition=null;angle=0}
    };
    schedule();
  }
  function enter(i){
    if(route)return;
    mark(i);
    navigate('group'+i);
  }
  light.onclick=()=>{
    stopReturn?.();
    night=main.classList.toggle('night');
    light.setAttribute('aria-pressed',night);
    light.textContent=night?'Day':'Night';
    drawName(night);
    draw();
    if(surface.querySelector('.ink-title'))mountTitle(false);
  };
  choices.forEach(button=>{
    const i=Number(button.dataset.group);
    button.onpointerenter=e=>{if(e.pointerType==='mouse'&&!dialog.open)morph(i)};
    button.onfocus=()=>morph(i);
    button.onclick=()=>enter(i);
  });
  object.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    stopReturn?.();
    pause();
    ignoreClick=false;
    drag={x:e.clientX,from:selected,pointer:e.pointerId,pair:''};
    object.setPointerCapture(e.pointerId);
  };
  object.onpointermove=e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const distance=drag.x-e.clientX;
    if(Math.abs(distance)<5&&!ignoreClick)return;
    ignoreClick=true;
    transition=null;
    const step=Math.max(85,object.clientWidth*.43);
    const position=(typeOrder.indexOf(drag.from)+distance/step%4+4)%4;
    const slot=Math.floor(position),fraction=position-slot;
    const left=typeOrder[slot],next=typeOrder[(slot+1)%4];
    mark(fraction<.5?left:next);
    if(reduced.matches)weights.set(poses[selected]);
    else {
      const [from,to,t]=distance>=0?[left,next,fraction]:[next,left,1-fraction];
      if(drag.pair!==from+':'+to){
        previous=from;
        drag.pair=from+':'+to;
        trip=routeLetters(from,to);
      }
      if(trip)trip.t=t;
      model.blend(weights,poses[left],poses[next],fraction);
    }
    angle=0;
    draw();
  };
  object.onlostpointercapture=e=>{
    if(drag?.pointer!==e.pointerId)return;
    drag=null;
    if(!ignoreClick){schedule();return}
    const progress=trip?.t??1;
    const origin=trip;
    const dest=selected===origin?.section?1:0;
    base.set(weights);
    const begin=performance.now();
    transition=now=>{
      const f=easeType((now-begin)/310);
      model.blend(weights,base,poses[selected],f);
      if(origin)origin.t=progress+(dest-progress)*f;
      if(f===1){trip=null;transition=null}
    };
    if(reduced.matches)motionChanged();
    else schedule();
  };
  object.onclick=e=>{
    if(!ignoreClick||e.detail===0)enter(selected);
    ignoreClick=false;
  };
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  signal.addEventListener('abort',()=>{
    stopPage?.();
    stopReturn?.();
    observer.disconnect();
    pause();
  });
  mark(selected);
  resize();
  schedule();
  function navigate(key){
    const section=route.split('/')[0];
    let next;
    if(key==='return')next=route.includes('/')?section:'';
    else if(key==='home')next='';
    else if(key.startsWith('group'))next=sections[Number(key.slice(5))];
    else if(key==='index'||key==='about')next=key;
    else {
      const w=works[key];
      next=(section==='index'?'index':sections[w.group])+'/'+w.slug;
    }
    location.hash='ascii'+(next?'/'+next:'');
    visit(next?next.split('/'):[]);
  }
  function mountTitle(animate){
    stopPage?.();
    stopPage=openTypePage(surface,canvas,renderer.snapshot(),selected,night,animate);
  }
  function contents(group){
    return `<section class="type-list">
      <h1><span>${labels[group]}</span><canvas class="ink-title" aria-hidden="true"></canvas></h1>
      <div class="entries">${byGroup(group).map((w,i)=>`<button data-page="${w.id}" style="--order:${i}">
        <small>${pad(i+1)}</small><span>${w.name}</span><i class="leader"></i><small>${w.year}</small>${arrow}
      </button>`).join('')}</div>
    </section>`;
  }
  function visit(parts){
    if(parts[0]==='som')parts[0]='practice';
    if(parts[0]==='tools')parts[0]='tangents';
    const next=parts.join('/');
    if(route===next)return;
    const from=route;
    const group=sections.indexOf(parts[0]);
    const item=parts[1]&&bySlug(parts[1]);
    if(next&&group<0&&!['index','about'].includes(parts[0]))return;
    pause();
    transition=null;
    stopReturn?.();
    const titleBox=surface.querySelector('.ink-title');
    const reverse=!next&&titleBox&&!reduced.matches&&!surface.querySelector('.in-flight')&&window.scrollY<20;
    const places=reverse?{
      heading:titleBox.getBoundingClientRect(),
      leaders:[...surface.querySelectorAll('.leader')].map(l=>l.getBoundingClientRect())
    }:null;
    stopPage?.();
    stopPage=null;
    if(!from)returnFocus=document.activeElement;
    const video=surface.querySelector('video');
    if(video&&!video.paused)video.pause();
    surface.replaceChildren();
    route=next;
    main.classList.toggle('reading',!!route);
    home.inert=!!route;
    surface.hidden=!route;
    window.scrollTo(0,0);
    back.dataset.page=route?'return':'index';
    if(!route){
      back.textContent='All work';
      document.title='Yiliang Shao / In Type';
      trip=null;
      weights.set(poses[selected]);
      angle=0;
      draw();
      schedule();
      if(places){
        const snapshot=renderer.snapshot();
        places.origin=canvas.getBoundingClientRect();
        const plan=typeContents(snapshot,places,selected);
        if(plan){
          canvas.style.opacity=0;
          stopReturn=flyType(plan,snapshot,night,main,true,()=>{canvas.style.opacity=''});
        }
      }
      const target=home.contains(returnFocus)?returnFocus:object;
      target.focus({preventScroll:true});
      return;
    }
    if(group>=0)mark(group);
    back.innerHTML=`${arrow} ${item?(labels[group]||'All work'):'Yiliang Shao'}`;
    const title=item?.name||labels[group]||(route==='index'?'All work':'About');
    document.title=title+' / Yiliang Shao';
    if(item)surface.innerHTML=`<article class="feature">${workMarkup(item,labels)}</article>`;
    else if(group>=0){
      surface.innerHTML=contents(group);
      mountTitle(!from&&!reduced.matches);
    }else surface.innerHTML=`<article class="directory">${route==='about'?profileMarkup():listMarkup('index',labels,typeOrder)}</article>`;
    const prior=bySlug(from.split('/')[1]);
    const restored=prior&&!item&&surface.querySelector(`[data-page="${prior.id}"]`);
    if(restored)restored.focus();
    else {
      const heading=surface.querySelector('h1,h2');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
    }
  }
  function keys(e){
    if(route){
      if(e.key==='Escape')navigate('return');
      return;
    }
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      object.focus({preventScroll:true});
      morph(typeOrder[(typeOrder.indexOf(selected)+(e.key==='ArrowLeft'?3:1))%4]);
    }
  }
  return Object.assign(keys,{visit,navigate});
}

// The Centaur outline is sampled on a 43-column grid. Its coverage selects a
// letter, never the opacity of the printed mark.
function typeSpine(canvas){
  const cells=atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAG+du8vU2NTOwKqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJbb////////////////////7rlnAAAAAAAAAAAAAAAAAAAAAAAAAABg3v///////+jLs5+Og3+Ci6C30ff///+fAAAAAAAAAAAAAAAAAAAAAADF/////9GFAAAAAAAAAAAAAAAAAAAAAIPi//+BAAAAAAAAAAAAAAAAAADu////nQAAAAAAAAAAAAAAAAAAAAAAAAAAAH7//4sAAAAAAAAAAAAAAADA///nAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAff//AAAAAAAAAAAAAAAA////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//54AAAAAAAAAAAAAAPn/4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACl//+qAAAAAAAAAAAAAACi//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACl////WAAAAAAAAAAAAAAAAMj/9EgAAAAAAAAAAAAAAAAAAAAAAAAAAHTv////uAAAAAAAAAAAAAAAAAAAkf//1HsAAAAAAAAAAAAAAAAAAAB5yf//////mAAAAAAAAAAAAAAAAAAAAAAAt/////HOs5qHgYCElKrC3/////////+pAAAAAAAAAAAAAAAAAAAAAAAAAAAAbsv////////////////////3wmkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB3pcDP1tva08awj2AAAAAAAAAA7O0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgbTi///yAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVY+72/n/////////9wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFmTveP///////////TUsJGJ//8AAAAAAAAAAAAAAAAAAAAAAABzo8no/////////////9d4AAAAAAAAAFJ2AAAAAAAAAAAAAAAAl8vk/f/////////+3byTWAAA7v+XAAAAAAAAAAAAAAAAAAAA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5gAAAAAAAAAAAAAAAABK///tdAAAAAAAAAAAAAAAAAAAAAAAAAB67P///0MAAAAAAAAAAAAAAAAAAADk////tVwAAAAAAAAAAAAAAAAAg8//////5QAAAAAAAAAAAAAAAAAAAAAAAIjv//////vizLqwq7LA0un////////ufwAAAAAAAAAAAAAAAAAAAAAAAAAAAEGn5P//////////////////3aVGAAAAAAAAAAAAAAAAAAAAAAAAaAAAAAAAAAAAAGmOoKyzs6yeg1UAAAAAAAAAAAAAAAAAAAAAAAAAAAAAq//aAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKX////////69vLw8O7s6ujn5ePi4uLj5Obn5+ns7/OGAAAAAAAAAAAAAAC9///YtaScmZSSkI6Ojo6Oj5GSlJad5///////7a9YAAAAAAAAAAAAAAAAyv+IAAAAAAAAAAAAAAAAAAAAAFLO//////upAAAAAAAAAAAAAAAAAAAAAABcAAAAAAAAAAAAAAAAAAAAY93/////2GQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACN8//////ASAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALT//////6AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABe1P/////ieAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJv0/////81QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsv//////swAAAAAAAAAAAAAAAAAAAABqkAAAAAAAAAAAAAAAAAAAAHve//////+0AAAAAAAAAAAAAAAAAAAAAAAA//8AAAAAAAAAAAAAAABMyf///////8GGg4B9endzcG1pZmNiYmJicISt////AAAAAAAAAAAAAAAAj////////////////////////////////////////wAAAAAAAAAAAAAAAJv//4cAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABh//8AAAAAAAAAAAAAAAB6zXgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANL3AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABoqeT/9gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAdKHG6P////////MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAG2kze7///////////DVz///AAAAAAAAAAAAAAAAAAAAAAAAAEuJsdPy///////////4v5tpAAAAAACQuwAAAAAAAAAAAAAAAFaLq8vp///////////w0ap6APD/mgAAAAAAAAAAAAAAAAAAAAAAAAAAAACn3/b///////GtcwAAAAAAAADn/5MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB5rdn+///tx55nAAAA6v+RAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABWlcPl////6v//ugAAAAAAAAAAhcgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaZ7H6////+rKo3QAcv//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGOgy/L/////+gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHDJ//8AAAAAAAAAAAAAAAB90ogAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMr6AAAAAAAAAAAAAAAAo//pAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAAAAAAAAAAAAAAAIP///////v39PHw7u3s7Ozt7e7v7/Dw8PHz+P////8AAAAAAAAAAAAAAABz////////////////////////////////////////AAAAAAAAAAAAAAAAjP//lG1fVExCAAAAAAAAAAAAAAAAAABBSlpzlNH//wAAAAAAAAAAAAAAAK3/ugAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA9f8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADR9ffkzr+dAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABz/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEr///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAw///AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIf//wAAAAAAAAAAAAAAAE3LiwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB+//8AAAAAAAAAAAAAAABm//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAp///AAAAAAAAAAAAAAAAXv////////////////38+vn5+Pb19fX19fb7/////wAAAAAAAAAAAAAAAG7///////////////////////////////////////8AAAAAAAAAAAAAAAB5/98AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAdv//AAAAAAAAAAAAAAAAAHxAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABjdwAAAAAAAAAAAAAAAK7/zQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8f8AAAAAAAAAAAAAAACQ///OtqmfmJSQjo6Ojo6Ojo6Ojo6Ojo6Pk5qlxv//AAAAAAAAAAAAAAAAdP///////////////////////////////////////wAAAAAAAAAAAAAAAID//+7Uy8XBvLm4trSysK2usLGztbe5vMDI1+3///8AAAAAAAAAAAAAAACh/9QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//AAAAAAAAAAAAAAAAc//RAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACiyAAAAAAAAAAAAAAAAAD//44AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////bZRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//ydT4///GfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADxuAAAAAB2vfL/7rNlAAAAAAAAAAAAAAAAAAAAnf9IAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIjQ///jpoeIiYqLjI2PkZOZqv//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASLH//////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAFm19//////pw8LCw8TFxsfHy9Df//8AAAAAAAAAAAAAAABAz5gAAACBzv//////zYYAAAAAAAAAAAAAAAAAAJf/eAAAAAAAAAAAAAAAYP//vfD/////9rhXAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////KoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABP////swAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbP/1AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAChYQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  const scale=Math.max(2,Math.min(4,Math.ceil(devicePixelRatio*canvas.clientHeight/640)));
  const font='6.1671px Consolas,"Courier New",monospace';
  const width=3.6733;
  const ramp=nameRamp(font,width);
  const coverage=Uint8Array.from(cells,value=>value.charCodeAt(0));
  const strokes=coverage.filter(n=>n>0);
  const low=Math.min(...strokes),high=Math.max(...strokes);
  const glyphs=Array.from(coverage,(n,i)=>{
    if(!n)return '';
    // Include nearby coverage so the heavy stems and fine serifs use distinct ranks.
    const adjacent=((coverage[i-43]||0)+(coverage[i+43]||0)+(coverage[i-1]||0)+(coverage[i+1]||0))/4;
    const tone=Math.max(0,(.75*n+.25*adjacent-low)/(high-low));
    return ramp[Math.round(tone*(ramp.length-1))];
  });
  canvas.width=144*scale;
  canvas.height=640*scale;
  const g=canvas.getContext('2d');
  g.scale(scale,scale);
  g.font=font;
  return night=>{
    g.clearRect(0,0,144,640);
    g.fillStyle=night?'#626c69':'#939087';
    glyphs.forEach((letter,i)=>{
      if(letter)g.fillText(letter,(i%43)*3.37,(Math.floor(i/43)+.84)*4.88,width);
    });
  };
}

function nameRamp(font,width){
  // Measure actual ink in a common cell at high resolution, including descenders.
  const sample=document.createElement('canvas');
  sample.width=64;
  sample.height=96;
  const pen=sample.getContext('2d',{willReadFrequently:true});
  pen.scale(8,8);
  pen.font=font;
  const marks=Array.from(new Set('YiliangShao'),letter=>{
    pen.clearRect(0,0,8,12);
    pen.fillText(letter,2,8,width);
    const pixels=pen.getImageData(0,0,sample.width,sample.height).data;
    let ink=0;
    for(let i=3;i<pixels.length;i+=4)ink+=pixels[i];
    return {letter,ink};
  }).sort((a,b)=>a.ink-b.ink);

  return marks.map(mark=>mark.letter);
}
