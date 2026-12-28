// All four sculptures use the same rectangular mesh. Changing section moves
// each vertex to its counterpart on the next surface, including during a drag.
function typeModel(){
  const U=168,V=72,stride=4,turn=2*Math.PI;
  const {sin,cos,abs,max,min,hypot}=Math;
  const clamp=x=>max(0,min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;

  const axes=[];
  function surface(fn,scale,yaw,pitch,roll=0,axis=[0,1,0]){
    // Orient the local axis with the same camera rotation as the mesh.
    const [ax,ay,az]=axis;
    const right=ax*cos(yaw)+az*sin(yaw),back=az*cos(yaw)-ax*sin(yaw);
    const up=ay*cos(pitch)-back*sin(pitch);
    axes.push([right*cos(roll)-up*sin(roll),right*sin(roll)+up*cos(roll),back*cos(pitch)+ay*sin(pitch)]);
    const points=new Float32Array((U+1)*(V+1)*stride);
    let k=0;
    for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){
      const [x,y,z,mark]=fn(i/U,j/V);
      const a=x*cos(yaw)+z*sin(yaw),b=z*cos(yaw)-x*sin(yaw);
      const c=y*cos(pitch)-b*sin(pitch);
      points[k++]=scale*(a*cos(roll)-c*sin(roll));
      points[k++]=scale*(a*sin(roll)+c*cos(roll));
      points[k++]=scale*(b*cos(pitch)+y*sin(pitch));
      points[k++]=mark;
    }
    return points;
  }
  // A square courtyard, six projecting floor slabs and recessed glazing.
  function frame(u,v){
    const phi=turn*u+Math.PI/4;
    const f=1/max(abs(cos(phi)),abs(sin(phi)));
    let r,y,mark=0;
    if(v<.666667){
      const story=v*9;
      y=(story-3)*.315;
      const t=story%1;
      r=t<.125||t>.855?1:.886;
      mark=(story>=2&&story<3)?1:0;
    }else if(v<=.75){
      y=.945;r=mix(1,.445,(v*12-8));
    }else if(v<=11/12){
      r=.445;y=mix(.945,-.945,(v*12-9)/2);
    }else{y=-.945;r=mix(.445,1,(v*12-11))}
    return [cos(phi)*f*r,y,sin(phi)*f*r,mark];
  }
  // A trefoil swept around a moving orthogonal frame.
  function curve(a){
    return [sin(a)+2*sin(2*a),cos(a)-2*cos(2*a),-1.18*sin(3*a)];
  }
  function knot(u,v){
    const a=turn*u,b=turn*v;
    const [x,y,z]=curve(a),p=curve(a+.001);
    const dx=p[0]-x,dy=p[1]-y,dz=p[2]-z;
    const l=hypot(dx,dy),d=hypot(l,dz);
    const s=.74*sin(b),c=.74*cos(b);
    return [x-c*dy/l-s*dx*dz/(l*d),y+.44+c*dx/l-s*dy*dz/(l*d),z+s*l/d,u>.398&&u<.505?1:0];
  }
  // Open pages curl towards the binding and taper at the fore-edge.
  function book(u,v){
    const x=2*u-1,t=abs(x);
    const upper=.28*sin(Math.PI*t)**.66+.12*t;
    const lower=-.38+.14*t+.15*sin(Math.PI*t);
    let y,z,mark=0;
    if(v<=.41667){
      z=1-v*4.8;y=upper;
      if(x>.54&&x<.64)mark=1;
    }else if(v<=.5){
      z=-1;y=mix(upper,lower,12*v-5);
    }else if(v<=.91667){
      z=-1+(v-.5)*4.8;y=lower;
      mark=1;
    }else{
      z=1;y=mix(lower,upper,12*v-11);
      if(v<.94)mark=1;
    }
    return [x*1.52,y,z*1.12,mark];
  }
  function gear(u,v){
    const a=turn*u,t=(u*12)%1;
    const tooth=clamp(min((t-.21)*9,(.79-t)*9));
    const outer=1+.25*tooth;
    const profile=[[outer,.22],[outer,-.22],[.88,-.22],[.85,-.1],[.52,-.1],[.49,-.26],[.32,-.26],[.32,.26],[.49,.26],[.52,.1],[.85,.1],[.88,.22],[outer,.22]];
    const k=min(11,Math.floor(v*12)),h=v*12-k;
    const r=mix(profile[k][0],profile[k+1][0],h);
    return [r*cos(a),r*sin(a),mix(profile[k][1],profile[k+1][1],h),k===7||k===8?1:0];
  }
  const forms=[
    surface(frame,.61,-.68,.48),
    surface(knot,.272,-.15,-.14,.22),
    surface(book,.565,-.28,.68,-.02),
    surface(gear,.78,-.55,.37,-.12,[0,0,1])
  ];
  // Rotate from the original coordinates each frame to prevent cumulative drift.
  // Turn the forms before blending them, so a morph does not reset orientation.
  function pose(out,weights,angle){
    const c=cos(angle),s=sin(angle),d=1-c;
    out.fill(0);
    for(let i=0;i<forms.length;i++){
      const w=weights[i];
      if(!w)continue;
      const p=forms[i], [a,b,h]=axes[i];
      for(let k=0;k<p.length;k+=4){
        const x=p[k],y=p[k+1],z=p[k+2];
        const dot=d*(a*x+b*y+h*z);
        out[k]+=w*(x*c+(b*z-h*y)*s+a*dot);
        out[k+1]+=w*(y*c+(h*x-a*z)*s+b*dot);
        out[k+2]+=w*(z*c+(a*y-b*x)*s+h*dot);
        out[k+3]+=w*p[k+3];
      }
    }
  }
  function blend(out,from,to,f){
    for(let i=0;i<out.length;i++)out[i]=mix(from[i],to[i],f);
  }
  return {U,V,forms,blend,pose};
}

function typeRenderer(canvas,model,labels){
  const ctx=canvas.getContext('2d');
  const {U,V,forms}=model;
  const projected=new Float32Array(forms[0].length);
  let cols,rows,width,height,depth,shade,accent,letters,cell,line;
  function resize(scale=1){
    const box=canvas.getBoundingClientRect();
    width=box.width;height=box.height;
    if(!width||!height)return;
    canvas.width=Math.round(width*scale);
    canvas.height=Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,width,height);
    cell=Math.max(3.5,Math.min(8,width/116));
    line=cell*1.47;
    cols=Math.floor(width/cell);
    rows=Math.floor(height/line);
    depth=new Float32Array(cols*rows);
    shade=new Float32Array(cols*rows);
    accent=new Float32Array(cols*rows);
    letters=new Uint16Array(cols*rows);
    ctx.font=`bold ${(cell*1.76).toFixed(2)}px Consolas,"Courier New",monospace`;
  }
  // Rasterize against a character-sized depth buffer. No font beyond ASCII is needed.
  function triangle(i,j,k,id){
    const p=projected;
    const x=p[i],y=p[i+1],z=p[i+2];
    const a=p[j]-x,b=p[j+1]-y,c=p[j+2]-z;
    const d=p[k]-x,e=p[k+1]-y,f=p[k+2]-z;
    const det=a*e-b*d;
    if(Math.abs(det)<.0001)return;
    const x0=Math.max(0,Math.ceil(x+Math.min(0,a,d)));
    const x1=Math.min(cols-1,Math.floor(x+Math.max(0,a,d)));
    const y0=Math.max(0,Math.ceil(y+Math.min(0,b,e)));
    const y1=Math.min(rows-1,Math.floor(y+Math.max(0,b,e)));
    if(x1<x0||y1<y0)return;
    const nx=(b*f-c*e)*1.47,ny=c*d-a*f,nz=det*1.47;
    const lit=Math.sign(det)*(-.48*nx-.78*ny+.43*nz)/Math.hypot(nx,ny,nz);
    for(let r=y0;r<=y1;r++)for(let s=x0;s<=x1;s++){
      const q=((s-x)*e-(r-y)*d)/det,t=((r-y)*a-(s-x)*b)/det;
      if(q<-.0001||t<-.0001||q+t>1.0001)continue;
      const here=r*cols+s,dist=z+q*c+t*f;
      if(dist<depth[here])continue;
      depth[here]=dist;
      shade[here]=.88-.77*lit;
      accent[here]=p[i+3];
      letters[here]=id;
    }
  }
  function raster(points,index,angle){
    if(!cols||!rows)return;
    depth.fill(-1e4);
    const r=.45*Math.min(width,height)/cell;
    const a=Math.cos(angle-.1),b=Math.sin(angle-.1);
    for(let i=0;i<points.length;i+=4){
      const x=points[i],y=points[i+1],z=points[i+2];
      projected[i]=cols*.5+r*(x*a+z*b);
      projected[i+1]=rows*.5-y*r/1.47;
      projected[i+2]=r*(z*a-x*b);
      projected[i+3]=points[i+3];
    }
    const next=(V+1)*4;
    for(let u=0;u<U;u++)for(let v=0;v<V;v++){
      const i=u*next+v*4;
      const id=u*V+v;
      triangle(i,i+4,i+next,id);
      triangle(i+next,i+4,i+next+4,id);
    }
    const text=labels[index],glyphs=[];
    for(let i=0;i<depth.length;i++){
      if(depth[i]===-1e4)continue;
      const edge=depth[i]-Math.min(depth[i-1],depth[i-cols])>3;
      const crease=Math.max(depth[i+1],depth[i+cols])-depth[i]>3;
      const n=letters[i];
      let density=shade[i]+(crease?.27:0)+((n*13%17)/17-.5)*.16;
      if(index===0&&Math.floor(n/V)%4===0)density+=.21;
      if(index===2&&n%V<30&&n%4===0&&Math.abs(Math.floor(n/V)-U/2)>8)density+=.36;
      if(edge)density=Math.max(.85,density);
      const char=density<.2?'.':density<.32?':':density<.46?'+':density>1.04?'@':density>.9?'#':text[n%text.length];
      const hot=accent[i]>.48;
      glyphs.push({x:(i%cols)*cell,y:(Math.floor(i/cols)+.84)*line,char,hot,alpha:Math.min(1,.33+density*.81+(hot?.32:0)),id:i});
    }
    return glyphs;
  }
  let last=[];
  function draw(points,index,angle,night,journey){
    if(!cols||!rows)return;
    const ink=raster(points,index,angle);
    last=journey?weave(ink,journey,width,height,cell,line):ink;
    ctx.clearRect(0,0,width,height);
    paintLetters(ctx,last,cell,night);
  }
  function journey(from,to,section){
    if(!cols||!rows)return;
    const name=typeHeadings[section];
    const word=typeWord(name,width*.5,height*.5,Math.min(width*.79/(6*name.length-1),Math.min(width,height)*.034),cell);
    return {t:0,flights:matchLetters(from,word,to),section};
  }
  return {draw,resize,raster,journey,snapshot:()=>({letters:last,cell,width,height})};
}

function paintLetters(ctx,letters,cell,night){
  const ink=night?'#9ce9d9':'#201f1a',red=night?'#ff694d':'#d53812';
  const font=`bold ${(cell*1.76).toFixed(2)}px Consolas,"Courier New",monospace`;
  ctx.font=font;
  for(const p of letters){
    ctx.fillStyle=p.hot?red:ink;
    ctx.globalAlpha=p.alpha;
    ctx.fillText(p.char,p.x,p.y,cell*1.08);
  }
  ctx.globalAlpha=1;
}

// Each set bit is a block of ordinary monospaced characters.
// The model and collection use stable group IDs, independent of the reading order.
const typeNames=['Practice','Research','Essays','Tangents'];
const typeOrder=[3,1,2,0];
const typeHeadings=typeNames.map(name=>name.toUpperCase());
const letterRows={
  A:[14,17,17,31,17,17,17],C:[15,16,16,16,16,16,15],
  E:[31,16,16,30,16,16,31],H:[17,17,17,31,17,17,17],
  L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],
  G:[14,17,16,23,17,17,14],N:[17,25,25,21,19,19,17],
  P:[30,17,17,30,16,16,16],I:[31,4,4,4,4,4,31],
  O:[14,17,17,17,17,17,14],R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
  Y:[17,17,10,4,4,4,4]
};
function typeWord(name,cx,cy,pitch,cell){
  const spots=[];
  const cols=Math.max(1,Math.round(pitch/cell));
  const rows=Math.max(2,Math.round(pitch/(cell*1.47)));
  const start=cx-(name.length*6-1)*pitch*.5;
  for(let j=0;j<name.length;j++){
    const bits=letterRows[name[j]];
    for(let x=0;x<5;x++)for(let y=0;y<7;y++){
      if(!(bits[y]&(16>>x)))continue;
      for(let i=0;i<cols;i++)for(let k=0;k<rows;k++){
        spots.push({x:start+(j*6+x+(i+.5)/cols)*pitch-cell*.5,
          y:cy+(y-3.5+(k+.5)/rows)*pitch+cell*.48,
          phase:(j+(x+.5)/5)/name.length});
      }
    }
  }
  return spots;
}

// Keep each letter identifiable between its two homes. Sample in column order
// so nearby pieces of a word have similar trajectories through the surface.
function matchLetters(from,word,to){
  const rank=arr=>arr.filter(p=>p.alpha>.54&&p.id!==undefined).sort((a,b)=>a.x-b.x||a.y-b.y);
  const a=rank(from),b=rank(to);
  const count=Math.min(a.length,b.length,word.length);
  const flights=[];
  for(let i=0;i<count;i++){
    const f=(i+.5)/count;
    flights.push({from:a[Math.floor(f*a.length)],mid:word[Math.floor(f*word.length)],to:b[Math.floor(f*b.length)]});
  }
  return flights;
}

function easeType(t){
  const x=Math.max(0,Math.min(1,t));
  return x*x*(3-2*x);
}
function weave(ink,journey,width,height,cell,line){
  const {t,flights}=journey;
  if(t<=0||t>=1)return ink;
  const first=t<.5;
  const phase=first?t:1-t;
  const fill=easeType(phase/.37);
  const gap=Math.min(width,height)*.157*fill;
  const held=new Set();
  const moving=[];
  for(const {from,mid,to} of flights){
    const at=first?from:to;
    held.add(at.id);
    const delay=(first?mid.phase:1-mid.phase)*.115;
    const f=easeType((phase-delay)/.285);
    const curve=Math.sin(f*Math.PI);
    const glyph=first?from.char:to.char;
    moving.push({
      x:at.x+(mid.x-at.x)*f+curve*width*.073*Math.sin(at.y/height*6.28),
      y:at.y+(mid.y-at.y)*f+curve*height*.037*Math.sin(mid.phase*6.28),
      char:f>.78?from.char:glyph,
      hot:at.hot||f>.14,alpha:at.alpha+(1-at.alpha)*f
    });
  }
  const out=[];
  for(const p of ink){
    if(held.has(p.id))continue;
    const row=Math.floor(p.y/line);
    const side=p.y<height*.5?-1:1;
    const noise=Math.sin(row*137.51);
    const strand=easeType((phase-.025*(1+noise))/.29);
    const vertical=Math.abs(p.y-height*.5);
    const drag=Math.sin(row*.44+3*t+side*1.8);
    const spread=width*.086*strand*(drag+.55*noise);
    const x=p.x+spread;
    const y=p.y+side*gap*(1-vertical*1.94/height)+strand*line*.6*drag;
    const fade=1-strand*(.39+.23*noise);
    // Sparse rows become directional strokes before the new surface catches them.
    const char=strand>.55&&noise>.25?'.,:-=+'[Math.floor(t*14+row+p.id%3)%6]:p.char;
    out.push({x,y,char,alpha:p.alpha*fade,hot:p.hot&&fill<.48});
  }
  return out.concat(moving);
}
