// About. A study and a living room share ten 800 mm window bays.
function mountDrawingProfile(leaf,arrow){
  leaf.insertAdjacentHTML('beforeend',`<section class="drawing-profile" aria-labelledby="drawing-heading">
    <div class="drawing-copy">
      <h2 id="drawing-heading">I write software<br><em>for architects.</em></h2>
      <p>I’m Yiliang Shao, a senior computational design specialist at Skidmore, Owings &amp; Merrill in Chicago. I created <a href="#river/practice/natalie">Natalie</a>, our in-house design platform, and lead its development.</p>
      <p>Try giving the study one more window. You get a longer desk and lose a seat on the sofa. I made both of those decisions before you touched the wall.</p>
      <p>I study how design decisions travel from <a href="#river/research/floor-types">one floor to the next</a> and from <a href="#river/research/prototype-to-massing">a façade detail to a whole building</a>. I also <a href="#river/essays/the-paved-world">write about AI</a>.</p>
    </div>
    <figure class="drawing-sheet">
      <canvas tabindex="0" role="slider" aria-label="Window bays in the study. Drag the partition or press the arrow keys." aria-valuemin="3" aria-valuemax="7" aria-valuenow="5" aria-describedby="partition-note"></canvas>
      <figcaption id="partition-note">Drag the partition <span>one bay at a time.</span></figcaption>
    </figure>
    <div class="drawing-contact">
      <a href="mailto:yiliangsh@gmail.com">yiliangsh@gmail.com ${arrow}</a>
      <a href="https://github.com/yiliangs">GitHub ${arrow}</a>
    </div>
  </section>`);
  const canvas=leaf.querySelector('.drawing-sheet canvas');
  canvas.width=2000;
  canvas.height=1560;
  const g=canvas.getContext('2d');
  g.scale(2,2);
  const render=roomStudy(g);
  let bays=5,position=bays,raf,drag;
  function update(value){
    bays=Math.max(3,Math.min(7,Math.round(value)));
    canvas.setAttribute('aria-valuenow',bays);
    canvas.setAttribute('aria-valuetext',bays+' bays in the study, '+(10-bays)+' in the living room');
    cancelAnimationFrame(raf);
    const start=performance.now(),origin=position;
    function frame(now){
      const t=reduced.matches||origin===bays?1:Math.min(1,(now-start)/205);
      position=origin+(bays-origin)*(1-(1-t)**3);
      render(position);
      if(t<1)raf=requestAnimationFrame(frame);
    }
    frame(start);
  }
  update(bays);
  canvas.onkeydown=e=>{
    const keys={ArrowLeft:bays-1,ArrowDown:bays-1,ArrowRight:bays+1,ArrowUp:bays+1,Home:3,End:7};
    if(!Object.hasOwn(keys,e.key))return;
    e.preventDefault();
    update(keys[e.key]);
  };
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)*1000/rect.width;
    const relative=x-(344+64*position-100);
    drag={x:e.clientX,width:rect.width,start:position,moved:false,
      nudge:Math.abs(relative)<12?0:Math.sign(relative)};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    const delta=(e.clientX-drag.x)*1000/drag.width/64;
    if(Math.abs(delta)<.12&&!drag.moved)return;
    drag.moved=true;
    const value=Math.max(3,Math.min(7,drag.start+delta));
    if(value!==position){
      cancelAnimationFrame(raf);
      position=value;
      render(position);
    }
  };
  canvas.onpointerup=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    const step=drag.nudge;
    update(drag.moved?position:bays+step);
    drag=null;
  };
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{
    if(drag){drag=null;update(position)}
  };
  const observer=new ResizeObserver(()=>render(position));
  observer.observe(canvas);
  return ()=>{observer.disconnect();cancelAnimationFrame(raf)};
}

function roomStudy(g){
  const ink='#20201d',paper='#f5f4ef',light='#e4e3dd',grey='#aeaea3',red='#db533a';
  const project=([x,y,z=0])=>[344+80*x-65*y,222+32*x+41*y-78*z];
  const tones=new Map();
  // Ordered ink dots keep the shade fixed on the page while the walls move.
  function tone(level){
    if(tones.has(level))return tones.get(level);
    const tile=document.createElement('canvas');
    tile.width=tile.height=12;
    const t=tile.getContext('2d');
    t.fillStyle=paper;t.fillRect(0,0,12,12);
    t.fillStyle=ink;
    [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].forEach((n,i)=>{
      if(n<level)t.fillRect(i%4*3,Math.floor(i/4)*3,3,3);
    });
    const hatch=g.createPattern(tile,'repeat');
    tones.set(level,hatch);
    return hatch;
  }
  function path(points,fill,stroke=ink,width=1){
    g.beginPath();
    for(const pt of points)g.lineTo(...project(pt));
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
  }
  const line=(a,b,color=ink,w=1)=>path([a,b],null,color,w);
  const mat=(x,y,w,d,z,fill,stroke=ink,weight=1)=>
    path([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],fill,stroke,weight);
  const face=(x,y,z,w,h,fill,stroke=ink,weight=1)=>
    path([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],fill,stroke,weight);
  const side=(x,y,z,d,h,fill,stroke=ink,weight=1)=>
    path([[x,y,z],[x,y+d,z],[x,y+d,z+h],[x,y,z+h]],fill,stroke,weight);
  function box(x,y,z,w,d,h,top=paper,front=light,right=tone(7),edge=ink,weight=1.3){
    side(x+w,y,z,d,h,right,edge,weight);
    face(x,y+d,z,w,h,front,edge,weight);
    mat(x,y,w,d,z+h,top,edge,weight);
  }
  function disc(x,y,z,r,fill,edge=ink,width=1.3){
    const [u,v]=project([x,y,z]);
    g.beginPath();g.ellipse(u,v,r*102,r*51,0,0,Math.PI*2);
    g.fillStyle=fill;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
  }
  function post(x,y,z,h,w=2,c=ink){line([x,y,z],[x,y,z+h],c,w)}
  function book(x,y,z,n){
    for(let k=0;k<n;k++)box(x-.02*(k%2),y+.04*(k%2),z+k*.044,.28,.19,.044,k%2?grey:paper,paper,ink,ink,.85);
  }
  function shell(){
    // Floor edges and the long shadows of the window mullions.
    mat(.11,.15,8.04,4.43,-.17,tone(5),null);
    box(0,0,-.17,8,4.4,.17,paper,ink,ink,ink,2);
    for(let i=1;i<22;i++){
      const y=.2*i;
      line([0,y],[8,y],'#96968d',.66);
      for(let x=.37*(i%5);x<8;x+=1.95)line([x,y],[x,y+.2],'#b0afa4',.63);
    }
    for(let i=0;i<10;i++){
      const x=i*.8;
      path([[x,.1],[x+.045,.1],[x+.79,2.8],[x+.74,2.8]],tone(4),null);
    }
    // A deep sill, ten panes, and a continuous transom.
    box(0,-.05,0,8,.22,.39,paper,light,tone(6));
    for(let i=0;i<10;i++){
      const x=i*.8;
      face(x,0,.39,.8,2.19,paper);
      face(x,0,.39,.8,.17,tone(3),null);
      if(i%3!==0){
        for(let n=0;n<2;n++)line([x+.22+n*.08,.01,1.33],[x+.47+n*.08,.01,1.94],grey,.83);
      }
      box(x-.019,0,.39,.038,.093,2.22,ink,ink,ink);
    }
    box(7.96,-.05,0,.07,.22,2.6,ink,ink,ink);
    box(0,0,2.03,8,.095,.048,light,ink,ink);
    box(0,-.05,2.57,8,.22,.1,paper,ink,ink,ink,1.7);
    // Books at the end of the study.
    side(0,0,0,4.4,2.65,ink);
    let seed=31415;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let k=5;k>=0;k--){
      const z=.12+.41*k;
      box(0,.13,z-.04,.34,4.24,.04,light,ink,paper,ink,1);
      for(let j=0;j<5;j++){
        let y=.22+.82*j;
        const stop=y+.5+.22*random();
        while(y<stop){
          const w=.035+random()*.075,h=.205+random()*.148;
          if(random()>.18){
            side(.34,y,z,w,h,random()>.42?paper:grey,ink,.8);
            if(w>.08)side(.34,y,z+.07,w,.02,ink,null);
          }
          y+=w+.009;
        }
      }
    }
    for(let i=0;i<=5;i++)side(.35,.14+i*.84,0,.045,2.62,paper,ink);
    box(0,0,2.58,.375,4.4,.09,paper,ink,light,ink,1.5);
    box(0,4.32,0,.375,.08,2.6,paper,ink,light,ink,1.4);
  }
  function study(w){
    // A continuous worktop, with a pedestal at either end.
    mat(.52,.58,w-.45,.95,0,tone(3),null);
    for(const x of [.54,w-.56]){
      box(x,.39,0,.43,.68,.73,paper,light,tone(6));
      for(let j=1;j<=3;j++)line([x,1.08,j*.18],[x+.43,1.08,j*.18]);
    }
    box(.4,.28,.75,w-.48,.9,.074,paper,ink,ink);
    book(.51,.55,.84,4);
    const cx=(w+.08)*.5;
    box(cx-.18,.47,.83,.36,.21,.026,grey,ink,ink);
    post(cx,.55,.85,.32,5);
    box(cx-.355,.52,1.03,.71,.047,.46,ink,ink,grey);
    face(cx-.324,.57,1.066,.65,.396,tone(13),null);
    for(let j=0;j<7;j++){
      const x=cx-.27+(j%3)*.036;
      line([x,.58,1.39-.035*j],[x+.12+.09*Math.sin(j),.58,1.39-.035*j],paper,.95);
    }
    mat(cx-.22,.86,.46,.16,.83,light);
    for(let i=1;i<4;i++)line([cx-.22,.86+i*.04,.831],[cx+.24,.86+i*.04,.831],grey,.8);
    book(w-.54,.68,.83,2);
    // Chair, drafting lamp and a stack of papers.
    const cy=1.64;
    disc(cx,cy,.008,.4,tone(5),null);
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4;
      line([cx,cy,.12],[cx+.325*Math.cos(a),cy+.325*Math.sin(a),.04],ink,3);
    }
    post(cx,cy,.08,.39,5);
    box(cx-.254,cy-.23,.45,.508,.48,.085,ink,ink,ink);
    face(cx-.24,cy+.236,.51,.48,.44,tone(11),ink,2);
    for(let i of [-1,1])post(cx+i*.21,cy+.24,.46,.52,3);
    const lx=w-.32;
    disc(lx,.52,.83,.109,ink);
    line([lx,.52,.83],[lx+.07,.52,1.32],ink,3);
    line([lx+.07,.52,1.32],[lx-.23,.6,1.52],ink,3);
    box(lx-.32,.5,1.43,.23,.16,.066,ink,ink,ink);
    if(w>3.7)book(.96,.8,.83,3);
    if(w>4.6)book(w-1.02,.68,.83,5);
  }
  function partition(w){
    // The leaf ends short of the cut edge to leave a continuous passage.
    const x=w+.06;
    path([[w,.17],[w+1.12,.17],[w+1.12,3.65],[w,3.1]],tone(4),null);
    box(w-.06,.15,0,.12,2.95,2.58,'#ed765e','#9b3522',red,'#842c20',1.4);
    for(let j=0;j<45;j++){
      const y=.19+j*.065;
      post(x,y,.04,2.49,1.2,'#f79078');
    }
    for(const y of [1.14,2.12])post(x,y,0,2.58,1.4,'#992e1c');
    post(x,2.94,.8,.58,3,paper);
    // Two arrows share the direction of the dimension line.
    const a=project([x,1.59,1.4]);
    g.save();g.translate(...a);g.rotate(Math.atan2(32,80));
    g.strokeStyle=paper;g.lineWidth=3;g.beginPath();
    g.moveTo(-27,0);g.lineTo(27,0);
    for(const s of [-1,1]){g.moveTo(17*s,-9);g.lineTo(27*s,0);g.lineTo(17*s,9)}
    g.stroke();g.restore();
  }
  function plant(x,y){
    disc(x,y,0,.26,tone(8),null);
    const pot=project([x,y,.39]);
    g.fillStyle=ink;g.beginPath();g.ellipse(...pot,23,11,0,0,Math.PI*2);g.fill();
    g.fillRect(pot[0]-22,pot[1],44,28);
    disc(x,y,.03,.215,ink);
    for(let j=0;j<22;j++){
      const a=j*2.4;
      const base=project([x,y,.34]);
      const end=project([x+.41*Math.sin(a),y+.32*Math.cos(a),.74+(j%7)*.136]);
      g.beginPath();g.moveTo(...base);g.quadraticCurveTo(base[0]+Math.sin(3*j)*8,base[1]-60,...end);
      g.strokeStyle=ink;g.lineWidth=1.4;g.stroke();
      g.beginPath();g.ellipse(...end,6+j%4,14+(j%5)*2,Math.sin(a)*.9,0,Math.PI*2);
      g.fillStyle=j%3?ink:tone(9);g.fill();
    }
  }
  function lounge(w){
    const a=w+.32,b=7.48,c=(a+b)/2;
    mat(a-.04,.91,b-a+.14,2.64,.01,light,ink,1.1);
    for(let j=0;j<5;j++){
      line([a,3.15+j*.064,.013],[b,3.15+j*.064,.013],ink,j===3?4:1);
    }
    for(let i=a;i<b;i+=.056)line([i,3.56,.01],[i,3.64,.01],ink,.8);
    mat(a+.07,.49,b-a+.12,1.15,.03,tone(7),null);
    box(a,.48,.09,b-a,.96,.26,ink,ink,ink);
    const n=Math.round((8-w)/.8)-1;
    const pitch=(b-a-.28)/n;
    for(let i=0;i<n;i++){
      const x=a+.14+i*pitch;
      box(x,.44,.34,pitch-.012,.29,.61,paper,tone(4),grey,ink,1.55);
      box(x,.73,.34,pitch-.012,.74,.17,paper,light,tone(7),ink,1.4);
    }
    for(const x of [a,b-.14])box(x,.45,.22,.14,1.02,.47,paper,light,tone(6));
    box(a+.15,.64,.49,.36,.27,.33,tone(8),tone(10),ink,ink);

    const d=Math.min(.79,(b-a)*.29);
    mat(c-d+.14,2.23,2*d,.67,.035,tone(7),null);
    for(let s of [-1,1])box(c+s*d*.72,2.12,.05,.04,.53,.32,ink,ink,ink);
    box(c-d,2.05,.36,2*d,.68,.066,paper,ink,ink);
    book(c-d*.63,2.32,.44,2);
    disc(c+.25,2.33,.44,.12,ink);
    disc(c+.25,2.33,.485,.11,paper);
    disc(c+.25,2.33,.49,.075,ink);
    plant(7.62,2.75);
    if(w<4.7){
      disc(7.6,1.52,.05,.27,ink);
      post(7.6,1.52,.05,1.73,3.6);
      disc(7.6,1.52,1.76,.28,ink);
      disc(7.6,1.52,1.81,.22,paper);
    }
  }
  function dimensions(w){
    for(const x of [0,w,8]){
      const color=x===w?red:ink;
      line([x,4.47],[x,5.09],color,1);
      line([x-.025,4.8],[x+.025,5.02],color,2.7);
    }
    line([0,4.91],[8,4.91],ink,1.1);
    for(const [left,right,label] of [[0,w,'Study'],[w,8,'Living']]){
      const p=project([(left+right)/2,4.91]);
      g.save();g.translate(...p);g.rotate(Math.atan2(32,80));
      g.font='italic '+(g.canvas.clientWidth<580?32:25)+'px Garamond, Georgia, serif';
      const str=label+'  '+(right-left).toFixed(2)+' m';
      if(g.measureText(str).width+18>(right-left)*86)g.font='italic 26px Garamond, Georgia, serif';
      const half=g.measureText(str).width/2;
      g.fillStyle=paper;g.fillRect(-half-8,-15,half*2+16,30);
      g.fillStyle=ink;g.fillText(str,-half,7);g.restore();
    }
  }
  // The shell and the shelf are fixed, so only the fit-out is redrawn.
  const base=document.createElement('canvas');
  base.width=g.canvas.width;base.height=g.canvas.height;
  g.fillStyle=paper;g.fillRect(0,0,1000,780);shell();
  base.getContext('2d').drawImage(g.canvas,0,0);
  return bays=>{
    g.drawImage(base,0,0,1000,780);
    const width=bays*.8;
    study(width);
    partition(width);
    lounge(width);
    dimensions(width);
  };
}
