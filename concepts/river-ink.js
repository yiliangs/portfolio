// The shore grid is the parent grid for all river and koi pixels.
function pixelRiver(canvas){
  const g=canvas.getContext('2d');
  const {sin,cos,PI,hypot,floor,min,max,abs}=Math;
  const tau=2*PI;
  const mix=(a,b,t)=>a+(b-a)*t;
  const greys=Array.from({length:256},(_,n)=>'rgb('+[n,n,Math.max(0,n-3)].join(',')+')');
  const clamp=n=>max(0,min(n,1));
  const ease=n=>{const f=clamp(n);return f*f*(3-2*f)};
  function hash(x,y){
    const v=sin(x*998.32+y*158.17+93.17)*43758.5453;
    return v-floor(v);
  }
  // A current that loops back on itself, with two bends that cross the banks.
  // All tracks share a period but vary slightly in depth and lateral sway.
  const route=[
    [.05,.79],[.16,.722],[.295,.60],[.343,.304],[.432,.281],[.51,.54],
    [.645,.405],[.765,.347],[.883,.236],[.998,.305],[.905,.474],
    [.78,.547],[.671,.758],[.547,.673],[.427,.723],[.316,.832],
    [.159,.923],[.022,.96],[-.034,.843]
  ];
  // Stagger the school along neighboring tracks.
  const fish=[
    {offset:.065,size:.84,base:242,ink:103,fins:176,
      patches:[[.21,-.055,.115,.09],[.3,.008,.087,.06],[.39,.064,.037,.023],[.465,.034,.054,.042],[.556,-.024,.067,.033]]},
    {offset:.734,size:.72,base:176,ink:236,fins:157,
      patches:[[.141,.058,.12,.083],[.244,.052,.053,.071],[.31,-.063,.048,.037],[.49,-.042,.14,.048]]},
    {offset:.288,size:.78,base:231,ink:104,fins:188,
      patches:[[.19,.047,.071,.075],[.27,.096,.091,.064],[.385,-.052,.127,.079],[.457,.008,.052,.04],[.65,.027,.049,.036]]},
    {offset:.504,size:.63,base:226,ink:155,fins:143,
      patches:[[.248,-.063,.116,.071],[.357,-.039,.062,.045],[.52,.034,.034,.024]]},
    {offset:.179,size:.57,base:181,ink:114,fins:132,
      patches:[[.128,-.068,.09,.062],[.315,.053,.065,.074],[.44,.026,.087,.055],[.53,-.023,.066,.033]]},
    {offset:.864,size:.65,base:226,ink:119,fins:154,
      patches:[[.2,.051,.082,.05],[.275,-.021,.032,.022],[.425,-.054,.116,.063],[.61,.012,.073,.022]]},
    {offset:.411,size:.55,base:190,ink:102,fins:128,
      patches:[[.313,.058,.129,.09],[.42,.012,.068,.05]]},
    {offset:.628,size:.69,base:239,ink:148,fins:182,
      patches:[[.124,-.046,.086,.063],[.275,.094,.093,.064],[.31,.024,.075,.057],[.474,-.03,.111,.052],[.546,.015,.051,.025]]}
  ];
  let pigments;
  let cols,rows,step,depth,ground,bank,joinedBank,marks,backdrop,tracks,length,scale,lastTime=0;
  let relief,aspect,stream,terrainTick,landLight,detail,split,subcells,upperBank,lowerBank;
  const finePitch=.5;
  const anchors=[];
  const pulses=[],food=[],diversions=[];
  const steps=46;
  function resize(dpr=1,reach=null,time=0,caption=null){
    const {width,height}=canvas.getBoundingClientRect();
    if(!width||!height)return;
    pigments??=fish.map(makePigment);
    scale=min(2,dpr);
    // Align each square to physical pixels, including at fractional device scales.
    step=Math.round(max(5,min(width/98,height/64))*scale)/scale;
    cols=Math.ceil(width/step);
    rows=Math.ceil(height/step);
    subcells=makeSubcells(Math.max(cols,rows),Math.round(step*scale));
    canvas.width=Math.round(width*scale);
    canvas.height=Math.round(height*scale);
    g.setTransform(scale,0,0,scale,0,0);
    length=min(cols*.26,rows*.398);
    if(cols<rows)length=min(cols*.35,rows*.235);
    depth=new Float32Array(cols*rows);
    ground=new Uint8Array(cols*rows);
    bank=new Float32Array(cols*rows);
    joinedBank=new Uint8Array(cols*rows);
    relief=new Float32Array(cols*rows);
    aspect=new Float32Array(cols*rows);
    stream=new Float32Array(cols*rows);
    marks=new Uint8Array(cols*rows);
    backdrop=document.createElement('canvas');
    // One source pixel per grid cell, enlarged without interpolation.
    backdrop.width=cols;
    backdrop.height=rows;
    g.imageSmoothingEnabled=false;
    makeBanks(reach,caption);
    smoothBank();
    detail=new Float32Array(cols*rows);
    split=new Uint8Array(cols*rows);
    for(let k=0;k<detail.length;k++){
      // Keep contact cells whole. Distance to the bank and progress
      // toward midstream drive detail for the koi, food and ripples.
      if(!depth[k]||depth[k-cols]===0||depth[k+cols]===0||
         (k%cols&&!depth[k-1])||((k+1)%cols&&!depth[k+1]))continue;
      const t=clamp((bank[k]-1)/10);
      const channel=1-2*abs(stream[k]);
      const midstream=clamp((channel-.23)/.49)*ease((bank[k]-4.2)/3.8);
      detail[k]=mix(t*(2-t),ease(midstream),.5);
      // Stagger the switch spatially. A cell is either one whole pixel
      // or four children, and its choice stays fixed as the fish moves.
      const threshold=hash(k%cols,floor(k/cols)+121);
      split[k]=detail[k]>threshold*threshold;
    }
    makeRelief();
    makeJoiningTones();
    terrainTick=-1;
    shadeTerrain(time);
    tracks=fish.map((_,i)=>makeTrack((reach?.route||route).map(([x,y],j)=>[
      x+.013*sin(j*1.45+i*2),
      y+.027*cos(j*1.33+i*3)+(!reach&&cols<rows?.025:0)
    ])));
    pulses.length=food.length=diversions.length=0;
  }
  function makeSubcells(count,pixels){
    // Round the shared midpoint once, even for odd physical pixel widths.
    const half=Math.round(pixels/2);
    return Array.from({length:count},(_,i)=>[
      {start:i*pixels/scale,width:half/scale,center:i+.25},
      {start:(i*pixels+half)/scale,width:(pixels-half)/scale,center:i+.75}
    ]);
  }
  function makeBanks(reach,caption){
    upperBank=new Float32Array(cols*rows);
    lowerBank=new Float32Array(cols*rows);
    const narrow=cols<rows;
    const upper=reach?.upper||(narrow?[.57,.58,.54,.53,.45,.405,.403,.357,.31,.267,.24]:
      [.61,.62,.557,.507,.442,.414,.34,.302,.24,.18,.195]);
    const lower=reach?.lower||(narrow?[1.09,1.02,.97,.937,.887,.857,.81,.766,.743,.708,.665]:
      [1.08,1.045,1.06,.982,.968,.87,.822,.736,.694,.616,.608]);
    function edge(x,profile){
      const k=clamp(x)*9.9999,j=floor(k);
      return mix(profile[j],profile[j+1],k-j)*rows;
    }
    // Dither the boundary by changing which side a cell belongs to, never
    // by blending the two palettes. This mask stays fixed as the light moves.
    for(let i=0;i<cols;i++){
      const x=(i+.5)/cols;
      // Let the lower bank slope around the measured top-left corner of
      // the caption. Reserve three cells of paper, plus two for the dither.
      const limit=caption?caption.top/step-3+max(0,caption.left/step-i-3)*.7:Infinity;
      const top=edge(x,upper),bottom=min(edge(x,lower),limit-2);
      for(let j=0;j<rows;j++){
        const k=j*cols+i;
        const y=j+.5;
        const north=y<(top+bottom)*.5;
        const key=north?0:3.45;
        const scatter=ease(.37+.81*sin(tau*2.05*x+key-1.15)+.28*sin(24*x+key));
        const terrain=noise(i*.076+key,j*.078)+.44*noise(i*.19,j*.21)+.18*noise(i*.47,j*.38);
        const feature=noise(i*.25+key,j*.15);
        const ledge=hash(i,j)-.5;
        const outcrop=abs(ledge)>.47-.069*scatter?Math.sign(ledge)*(1.5+1.6*scatter):0;
        const offset=(.65+.52*scatter)*feature*2+ledge+outcrop;
        const base=north?y-top:bottom-y;
        const distance=min(base+1.96*terrain+offset,limit-y);
        // Retain both unclipped distances for the turn into a section.
        // Only the nearer bank contributes its local outcrops.
        upperBank[k]=north?distance:y-top;
        lowerBank[k]=north?bottom-y:distance;
        const wet=distance>0;
        if(wet)depth[k]=min(14,distance);
        bank[k]=base+1.96*terrain+.9*feature;
        // A constant stream coordinate follows the same fraction of the
        // channel through each bend, independent of the shoreline dither.
        stream[k]=(y-top)/(bottom-top)-.5;
      }
    }
  }
  function smoothBank(){
    // Average out the dither for the attraction direction only. The original
    // dry cells and the offshore flecks stay in place when a fish passes.
    const source=bank.slice();
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=j*cols+i;
      if(abs(source[k])>14)continue;
      let total=0,weight=0;
      for(let y=max(0,j-2);y<=min(rows-1,j+2);y++){
        for(let x=max(0,i-2);x<=min(cols-1,i+2);x++){
          const w=(3-abs(i-x))*(3-abs(j-y));
          total+=source[y*cols+x]*w;
          weight+=w;
        }
      }
      bank[k]=total/weight;
    }
  }
  function pullToBank(x,y,size){
    // The near side of the body leans into the bank. Sample the normal
    // continuously so a crossing never snaps to a neighboring grid cell.
    if(x<.5||y<.5||x>=cols-.5||y>=rows-.5)return {x,y};
    const i=floor(x-.5),j=floor(y-.5),k=j*cols+i;
    const u=x-.5-i,v=y-.5-j;
    const a=bank[k],b=bank[k+1],c=bank[k+cols],d=bank[k+cols+1];
    const dx=mix(b-a,d-c,v),dy=mix(c-a,d-b,u);
    const len=hypot(dx,dy);
    const gap=mix(mix(a,b,u),mix(c,d,u),v)/max(1,len);
    const strength=ease((gap+1.8)/4.4)*(1-ease((gap-2.6)/5));
    const pull=min(.78,size*.046)*strength/max(1,len);
    return {x:x-dx*pull,y:y-dy*pull};
  }
  function makeRelief(){
    const elevation=valleyFloor();
    // Soften the height field before lighting, leaving the water mask crisp.
    const surface=new Float32Array(cols*rows);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=j*cols+i;
      if(depth[k])continue;
      const l=i?k-1:k,r=i+1<cols?k+1:k;
      const u=j?k-cols:k,d=j+1<rows?k+cols:k;
      const h=.52*elevation[k]+.12*(elevation[l]+elevation[r]+elevation[u]+elevation[d]);
      // Change the grade at equal heights on both banks. The positive
      // derivative keeps every ridge tangent to the existing contours.
      surface[k]=h+.95*sin(.78*h)+.48*sin(.43*h);
    }
    // Low, oblique light across the valley reveals the slopes on both banks.
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=j*cols+i;
      if(depth[k])continue;
      const dx=surface[k+(i+1<cols?1:0)]-surface[k-(i?1:0)];
      const dy=surface[k+(j+1<rows?cols:0)]-surface[k-(j?cols:0)];
      const normal=Math.sqrt(5+dx*dx+dy*dy);
      const height=Math.tanh(surface[k]/14);
      // Keep the valley floor quiet even on the sun-facing bank.
      const light=3.2+4.9*height;
      relief[k]=-7+11.7*height+light*(.77*dx+.64*dy)/normal;
      aspect[k]=1.1*(-.64*dx+.77*dy)/normal;
    }
  }
  function valleyFloor(){
    // Find the closest point on either bank. All water, including the
    // detached pixels in the dither, shares the same zero elevation.
    // The closest water in a column is the closest vertically. Two
    // sweeps per column let the final search skip entire shorelines.
    const vertical=new Float32Array(cols*rows);
    for(let i=0;i<cols;i++){
      let distance=Infinity;
      for(let k=i;k<depth.length;k+=cols){
        distance=depth[k]?0:distance+1;
        vertical[k]=distance;
      }
      distance=Infinity;
      for(let k=depth.length-cols+i;k>=0;k-=cols){
        distance=depth[k]?0:distance+1;
        vertical[k]=min(vertical[k],distance);
      }
    }
    const elevation=new Float32Array(cols*rows);
    const unit=min(cols,rows)/90;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=j*cols+i;
      if(depth[k])continue;
      let squared=vertical[k]**2;
      for(let d=1;d<cols&&d*d<squared;d++){
        if(i>=d)squared=min(squared,d*d+vertical[k-d]**2);
        if(i+d<cols)squared=min(squared,d*d+vertical[k+d]**2);
      }
      const distance=Math.sqrt(squared);
      // Follow the bank first. Farther inland, broad spurs and saddles
      // break up the continuous slope.
      const x=(i+1.7*sin(j*.17)+1.3*cos(i*.12+j*.18))/cols;
      const y=(j+1.6*cos(i*.19)+1.1*sin(j*.29-i*.12))/rows;
      const mound=(cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
      const spurs=17*mound(.40,.185,.105,.102)+8*mound(.18,.33,.095,.10)
        -7*mound(.273,.116,.102,.14)+15*mound(.785,.878,.11,.089)
        -6*mound(.928,.90,.083,.125);
      const rise=distance*(1+.07*cos(i*.17+j*.06))/(1+distance/(42*unit));
      elevation[k]=max(.25,rise+unit*spurs*ease(distance/(13*unit)));
    }
    return elevation;
  }
  function makeJoiningTones(){
    // A moving bank borrows the local tone and light from the adjacent land.
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=j*cols+i;
      if(!depth[k]||bank[k]>7)continue;
      let weight=0;
      for(let y=max(0,j-6);y<=min(rows-1,j+6);y++){
        for(let x=max(0,i-6);x<=min(cols-1,i+6);x++){
          const p=y*cols+x;
          if(depth[p])continue;
          const w=1/((i-x)**2+(j-y)**2)**2;
          weight+=w;
          relief[k]+=w*relief[p];
          aspect[k]+=w*aspect[p];
        }
      }
      if(weight){relief[k]/=weight;aspect[k]/=weight}
    }
  }
  function current(i,lane,time){
    // Advect long reflections and shorter ripples downriver. The two layers
    // run at slightly different speeds to keep their silhouettes changing.
    const across=lane*rows*.43;
    const along=i+time*3.25;
    const swell=noise(along*.155+.18*across,across*.41+.32*sin(along*.22));
    const ripple=noise((i+time*4.15)*.32-.27*across,across*.72+.48*swell);
    return 2.5*Math.tanh(1.12*swell+.48*ripple);
  }
  function shadeTerrain(time){
    const tick=floor(time*12);
    if(tick===terrainTick)return;
    terrainTick=tick;
    const b=backdrop.getContext('2d');
    const t=tick/12;
    landLight=sin(t*.24);
    for(let k=0;k<ground.length;k++){
      const wet=depth[k]>0;
      const tone=wet?current(k%cols,stream[k],t):relief[k]+aspect[k]*landLight;
      const value=(wet?33:242)+Math.round(tone);
      if(value===ground[k])continue;
      ground[k]=value;
      b.fillStyle=greys[value];
      b.fillRect(k%cols,floor(k/cols),1,1);
    }
  }
  // Nearby samples reuse the same four noise corners. Keep a bounded
  // window and verify both coordinates when the current wraps a slot.
  const noiseX=new Int32Array(128*128);
  const noiseY=new Int32Array(128*128);
  const noiseValue=new Float64Array(128*128);
  noiseValue.fill(-1);
  function corner(x,y){
    const k=(x&127)+((y&127)<<7);
    if(noiseX[k]===x&&noiseY[k]===y&&noiseValue[k]>=0)return noiseValue[k];
    noiseX[k]=x;
    noiseY[k]=y;
    return noiseValue[k]=hash(x,y);
  }
  function noise(x,y){
    const i=floor(x),j=floor(y),u=ease(x-i),v=ease(y-j);
    return 2*mix(mix(corner(i,j),corner(i+1,j),u),mix(corner(i,j+1),corner(i+1,j+1),u),v)-1;
  }
  // Re-sample a periodic Catmull-Rom curve by arc length so the fish keep
  // their speed and proportions through turns, even on a portrait screen.
  function makeTrack(points){
    const n=points.length;
    const path=[];
    function coordinate(i,f,axis){
      const [a,b,c,d]=[-1,0,1,2].map(j=>points[(i+j+n)%n][axis]);
      return .5*(2*b+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f*f*f);
    }
    let prev,total=0;
    for(let i=0;i<n;i++)for(let k=0;k<65;k++){
      const p={x:cols*coordinate(i,k/64,0),y:rows*coordinate(i,k/64,1)};
      if(prev)total+=hypot(p.x-prev.x,p.y-prev.y);
      if(!prev||total>path[path.length-1].s)path.push({...p,s:total});
      prev=p;
    }
    const point=s=>{
      s=(s%total+total)%total;
      let lo=0,hi=path.length-1;
      while(hi>lo+1){
        const k=(lo+hi)>>1;
        if(path[k].s<=s)lo=k;
        else hi=k;
      }
      const a=path[lo],b=path[hi],t=(s-a.s)/(b.s-a.s);
      return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
    };
    point.lengthInCells=total;
    return point;
  }

  function makePigment(f,i){
    // Bake the markings in body coordinates. Each lobe is specified by its
    // center and two radii as fractions of the total fish length.
    const map=new Uint8Array(129*33);
    for(let row=0;row<=32;row++)for(let col=0;col<=128;col++){
      const u=col/128,v=(row-16)/128;
      const x=u+.029*noise(col/7+i*12,row/6)+.011*noise(col/3,row/3+i);
      const y=v+.022*noise(col/6,row/8+i*14)+.008*noise(col/3+i,row/2);
      let pigment=0;
      for(const [a,b,rx,ry] of f.patches){
        const radius=((x-a)/rx)**2+((y-b)/ry)**2;
        pigment=max(pigment,1-ease((radius-.52)/.88));
      }
      map[row*129+col]=Math.round(mix(f.base,f.ink,pigment));
    }
    return map;
  }
  function pattern(i,u,v){
    const x=clamp(u)*128,y=clamp(.5+v*4)*32;
    const a=min(127,floor(x)),b=min(31,floor(y)),k=b*129+a;
    const m=pigments[i];
    return mix(mix(m[k],m[k+1],x-a),mix(m[k+129],m[k+130],x-a),y-b);
  }
  // Scale the body independently of the pixel grid and feeding range.
  function bodyLength(i){
    return .5*fish[i].size*length;
  }
  function cruise(i,time){
    const animal=fish[i],size=bodyLength(i),track=tracks[i];
    const travel=(animal.offset+time/65+.0023*sin(time*.67+i))*track.lengthInCells;
    const nose=travel+.235*size;
    const head=track(nose);
    const headings=[];
    for(let j=0;j<=steps;j++){
      const d=nose-size*j/steps;
      const a=track(d+size*.155),b=track(d-size*.155);
      headings.push(Math.atan2(a.y-b.y,a.x-b.x));
    }
    return {head,headings};
  }
  function shortestAngle(delta){
    return Math.atan2(sin(delta),cos(delta));
  }
  function isWater(x,y){
    return x>=0&&y>=0&&x<cols&&y<rows&&depth[floor(y)*cols+floor(x)]>0;
  }
  function feed(x,y){
    const gx=x/step,gy=y/step;
    if(!isWater(gx,gy))return false;
    const k=floor(gy)*cols+floor(gx);
    if(joinedBank[k])return false;
    // Interpolate the drop position between the two grid centers too, so
    // even the smallest pellet lands under the pointer.
    const pitch=mix(1,finePitch,detail[k]);
    const snap=n=>mix(floor(n)+.5,(floor(n/finePitch)+.5)*finePitch,detail[k]);
    let px=snap(gx),py=snap(gy);
    // A fine square can straddle a diagonal shore fleck.
    for(const dx of [-.5,.5])for(const dy of [-.5,.5]){
      if(!isWater(px+dx*(pitch-1e-6),py+dy*(pitch-1e-6))){
        px=floor(gx)+.5;
        py=floor(gy)+.5;
      }
    }
    if(food.some(p=>hypot(p.x-px,p.y-py)<.5*(p.pitch+pitch)-1e-6))return false;
    if(food.length>=36)food.shift();
    const pellet={x:px,y:py,pitch,time:lastTime};
    food.push(pellet);
    touch(pellet);
    // A single drop draws a pair. Additional drops recruit other nearby fish
    // without diverting the first pair on every pointer movement.
    const candidates=[];
    for(let i=0;i<fish.length;i++){
      const body=diversions[i]||cruise(i,lastTime);
      if(body.target&&food.includes(body.target))continue;
      const dx=px-body.head.x,dy=py-body.head.y;
      const facing=abs(shortestAngle(Math.atan2(dy,dx)-body.headings[0]));
      const distance=hypot(dx,dy);
      candidates.push({i,body,distance,cost:distance+facing*2.5+(isWater(body.head.x,body.head.y)?0:length)});
    }
    candidates.sort((a,b)=>a.cost-b.cost);
    for(const {i,body,distance} of candidates.slice(0,food.length===1?2:1)){
      if(distance>length*2.3&&food.length>1)break;
      diversions[i]={...body,target:pellet,returnAt:null,speed:body.speed||length*.19};
    }
    return true;
  }
  function advanceFish(i,time,dt){
    const body=diversions[i];
    if(!body)return;
    const size=bodyLength(i);
    const path=tracks[i];
    const {head,headings}=body;
    if(!food.includes(body.target)){
      body.target=null;
      let nearest=length*1.9;
      for(const pellet of food){
        const d=hypot(pellet.x-head.x,pellet.y-head.y);
        if(d<nearest){nearest=d;body.target=pellet}
      }
    }
    if(body.target)body.returnAt=null;
    const home=body.target?null:cruise(i,time);
    if(body.returnAt!==null){
      // Ease back onto the ordinary arc only when the head is already nearby.
      const f=ease((time-body.returnAt)/1.5);
      head.x=mix(body.join.x,home.head.x,f);
      head.y=mix(body.join.y,home.head.y,f);
      for(let j=0;j<=steps;j++)
        headings[j]=body.join.angles[j]+shortestAngle(home.headings[j]-body.join.angles[j])*f;
      if(f>=1)diversions[i]=null;
      return;
    }
    const goal=body.target||home.head;
    const dx=goal.x-head.x,dy=goal.y-head.y;
    const distance=hypot(dx,dy);
    const delta=shortestAngle(Math.atan2(dy,dx)-headings[0]);
    const steering=max(-3.2*dt,min(3.2*dt,delta));
    const limit=body.target?max(13,length*.88):max(path.lengthInCells/42,length*.51);
    const speed=limit*(.16+.84*clamp(1-abs(delta)/2.1));
    body.speed=mix(body.speed,speed,1-Math.exp(-dt*6));
    // Let the turn propagate down the spine, keeping the length of every
    // segment unchanged. Tight reversals are slower than a straight approach.
    const delay=1-Math.exp(-dt*steps*max(size*1.8,body.speed)/size);
    for(let j=steps;j>0;j--)headings[j]+=shortestAngle(headings[j-1]-headings[j])*delay;
    headings[0]+=steering;
    const stride=min(distance,dt*body.speed);
    head.x+=cos(headings[0])*stride;
    head.y+=sin(headings[0])*stride;
    const left=hypot(goal.x-head.x,goal.y-head.y);
    if(body.target&&left<1.06){
      food.splice(food.indexOf(body.target),1);
      touch(goal);
      body.target=null;
    }else if(!body.target&&left<1.6){
      body.returnAt=time;
      body.join={x:head.x,y:head.y,angles:headings.slice()};
    }
  }
  function advanceFood(time){
    if(!food.length&&!diversions.some(Boolean))return;
    const elapsed=max(0,time-lastTime);
    const frames=Math.ceil(elapsed*60);
    for(let n=1;n<=frames;n++){
      const now=lastTime+n*elapsed/frames;
      while(food.length&&now-food[0].time>10)food.shift();
      for(let i=0;i<fish.length;i++)advanceFish(i,now,elapsed/frames);
    }
  }
  function sampleKoi(i,size,phase,u,v,pitch){
    const h=abs(v),onSpine=u>=0&&u<=1;
    const width=u<.19?.121*Math.sqrt(max(0,1-((u-.19)/.19)**2)):
      .021+.10*(.5+.5*cos(PI*clamp((u-.19)/.575)));
    const fan=.068*(.84+.16*sin(phase*1.25+Math.sign(v)));
    const pectoral=((u-.312-h*.46)/.077)**2+((h-.126)/fan)**2;
    const pelvic=((u-.508-h*.49)/.047)**2+((h-.064)/.055)**2;
    const tail=clamp((u-.73)/.27);
    const fork=.026+tail*.123;
    const tailFin=u>.73&&h<fork&&u<.86+.14*clamp(h/fork*1.4);
    const fin=pectoral<1||pelvic<1||tailFin;
    const margin=max(.52*pitch,width*size)-h*size-ease((u-.86)/.1);
    const finOnly=fin&&margin<.32*pitch;
    const inside=onSpine&&(finOnly||margin>=0);
    const side=clamp(h/max(.001,width));
    const light=1-.23*side*side-.055*ease((u-.42)/.4);
    const finTone=fish[i].fins*(tailFin?.93-.27*tail:.94-.33*clamp(h/.18));
    const shade=finOnly?finTone:pattern(i,u,v)*light;
    return {inside,shade,core:onSpine&&margin>=0};
  }
  function refineCell(i,size,phase,k,joints,attachment,paper){
    const x=k%cols,y=floor(k/cols);
    let painted=false;
    for(const b of subcells[y])for(const a of subcells[x]){
      let closest=null,best=Infinity;
      for(const joint of joints){
        const dx=a.center-joint.x,dy=b.center-joint.y;
        const dist=dx*dx+dy*dy;
        if(dist<best){best=dist;closest=joint}
      }
      const dx=a.center-closest.x,dy=b.center-closest.y;
      const u=closest.u+(closest.tx*dx+closest.ty*dy)/size;
      const v=(closest.tx*dy-closest.ty*dx)/size;
      if(u<0||u>1||abs(v)>.21)continue;
      const fine=sampleKoi(i,size,phase,u,v,finePitch);
      if(!fine.inside)continue;
      g.fillStyle=greys[Math.round(mix(fine.shade,paper,attachment))];
      g.fillRect(a.start,b.start,a.width,b.width);
      painted=true;
    }
    return painted;
  }
  // A joint often revisits the same tile as its neighbours. Reuse those
  // records across the school, clearing only the tiles touched by this fish.
  const cells=[],tiles=[];
  function swimmer(i,time){
    const size=bodyLength(i);
    const {head,headings}=diversions[i]||cruise(i,time);
    const phase=time*(3.16+i*.21)+i*1.7;
    let p=head;
    const joints=[];
    for(let j=0;j<=steps;j++){
      const u=j/steps;
      const bend=(.055+.94*u*u)*sin(phase-u*6.72);
      const theta=headings[j]+PI+bend;
      const tx=cos(theta),ty=sin(theta);
      const point=pullToBank(p.x,p.y,size);
      joints.push({x:point.x,y:point.y,tx,ty,u});
      p={x:p.x+tx*size/steps,y:p.y+ty*size/steps};
    }
    // The spine sweeps a chain of overlapping discs. Its distance field
    // extends beyond the nose and tail so the bank can move before contact.
    const blend=min(6.6,3+size*.19);
    let touched=0;
    for(const {x,y,tx,ty,u} of joints){
      const bodyRadius=size*(u<.19?.119*Math.sqrt(max(0,1-((u-.19)/.19)**2)):
        .024+.095*(1-ease((u-.19)/.55)));
      const reach=Math.ceil(max(size*.21,bodyRadius+blend));
      for(let iy=max(0,floor(y)-reach);iy<=min(rows-1,floor(y)+reach);iy++){
        for(let ix=max(0,floor(x)-reach);ix<=min(cols-1,floor(x)+reach);ix++){
          const k=iy*cols+ix;
          if(!depth[k])continue;
          const dx=ix+.5-x,dy=iy+.5-y;
          const dist=dx*dx+dy*dy;
          if(split[k]&&dist>(size*.21+1.3)**2)continue;
          const cell=cells[k]??={dist:Infinity,skin:Infinity,u:0,v:0};
          if(cell.dist===Infinity)tiles[touched++]=k;
          if(bank[k]<blend)cell.skin=min(cell.skin,Math.sqrt(dist)-bodyRadius);
          if(dist>=cell.dist)continue;
          cell.dist=dist;
          cell.u=u+(dx*tx+dy*ty)/size;
          cell.v=(dy*tx-dx*ty)/size;
        }
      }
    }
    let count=0,sx=0,sy=0;
    for(let n=0;n<touched;n++){
      const k=tiles[n],cell=cells[k];
      const {u,v,skin}=cell;
      cell.dist=cell.skin=Infinity;
      const x=k%cols,y=floor(k/cols);
      // Polynomial smooth union of two signed distances. The bridge narrows
      // to a point as the gap approaches half the blending radius.
      const shore=max(.32,.78*bank[k]+.22*depth[k]);
      const overlap=max(0,1-abs(shore-skin)/blend);
      const joined=min(shore,skin)-.25*blend*overlap*overlap;
      const bridge=joined<0&&shore<blend*.58;
      const fine=split[k]&&!bridge;
      if(!fine&&!bridge&&(u<0||u>1||abs(v)>.22))continue;
      const {shade,inside,core}=sampleKoi(i,size,phase,u,v,1);
      if(!inside&&!fine&&!bridge)continue;

      // Keep the connection solid. Only the pigment changes as a koi
      // joins the paper, never the opacity of the silhouette.
      const paper=242+Math.round(relief[k]+aspect[k]*landLight);
      const attachment=1-ease((shore-.65)/(blend*.57));
      const extension=bridge&&!inside;
      // Two koi can cross within one tile. Keep its first subdivision.
      const level=fine?2:1;
      if((extension&&marks[k])||(fine&&joinedBank[k]))continue;
      if(marks[k]&&marks[k]!==level)continue;
      if(fine){
        if(!refineCell(i,size,phase,k,joints,attachment,paper))continue;
      }else{
        g.fillStyle=greys[Math.round(mix(shade,paper,attachment))];
        g.fillRect(x*step,y*step,step,step);
      }
      joinedBank[k]=extension?1:0;
      if(!extension)marks[k]=level;
      if(core){count++;sx+=x+.5;sy+=y+.5}
    }
    anchors[i]=count?{x:sx*step/count,y:sy*step/count,count}:null;
  }
  function ripple(cx,cy,r,opacity){
    // Sample each part of the ring on the same two grids as a swimming
    // koi. The arc nearest the shore can be coarser than the far side.
    const band=(x,y,pitch)=>1-ease((abs(hypot(x-cx,y-cy)-r)/pitch-.25)/.55);
    g.fillStyle='rgb(200,200,198)';
    for(let y=max(0,floor(cy-r-1));y<=min(rows-1,floor(cy+r+1));y++){
      for(let x=max(0,floor(cx-r-1));x<=min(cols-1,floor(cx+r+1));x++){
        const k=y*cols+x;
        if(!depth[k]||marks[k]||joinedBank[k])continue;
        if(abs(hypot(x+.5-cx,y+.5-cy)-r)>1.5)continue;
        if(!split[k]){
          const coarse=band(x+.5,y+.5,1);
          if(!coarse)continue;
          g.globalAlpha=opacity*.32*coarse;
          g.fillRect(x*step,y*step,step,step);
          continue;
        }
        for(const b of subcells[y])for(const a of subcells[x]){
          const coverage=band(a.center,b.center,finePitch);
          if(coverage<.02)continue;
          g.globalAlpha=opacity*.32*coverage;
          g.fillRect(a.start,b.start,a.width,b.width);
        }
      }
    }
    g.globalAlpha=1;
  }
  function paint(time){
    if(!cols)return;
    advanceFood(time);
    lastTime=time;
    shadeTerrain(time);
    g.setTransform(1,0,0,1,0,0);
    const pitch=Math.round(step*scale);
    g.drawImage(backdrop,0,0,cols*pitch,rows*pitch);
    g.setTransform(scale,0,0,scale,0,0);
    marks.fill(0);
    joinedBank.fill(0);
    for(let i=0;i<fish.length;i++)swimmer(i,time);
    while(pulses.length&&time-pulses[0].time>1.25)pulses.shift();
    for(const e of pulses){
      const t=(time-e.time)/1.25;
      ripple(e.x,e.y,(1+8*t)*e.pitch,.6*(1-t));
    }
    g.fillStyle='#ff745e';
    for(const p of food){
      const width=Math.round(p.pitch*pitch);
      const x=Math.round(p.x*pitch-width/2),y=Math.round(p.y*pitch-width/2);
      g.fillRect(x/scale,y/scale,width/scale,width/scale);
    }
  }
  function touch({x,y,pitch}){
    pulses.push({x,y,pitch,time:lastTime});
    if(pulses.length>5)pulses.shift();
  }
  return {resize,paint,feed,anchors,
    banks:()=>({canvas,cols,rows,step:Math.round(step*scale),upperBank,lowerBank}),
    inWater:(x,y)=>isWater(x/step,y/step)&&!joinedBank[floor(y/step)*cols+floor(x/step)],
    get spacing(){return step*2.25},
    get remaining(){return food.length}
  };
}
