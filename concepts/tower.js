// Three views of the same schematic design. Each callout enlarges the marked footprint.
function drawTower(canvas, mask, angle, selected, lift) {
  const g = canvas.getContext('2d');
  const zoom = Math.min(3, Math.max(1, canvas.clientHeight * devicePixelRatio / 860 * 1.25));
  const w = Math.round(600 * zoom), h = Math.round(860 * zoom);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  g.setTransform(w/600,0,0,h/860,0,0);
  g.clearRect(0,0,600,860);
  mask.clearRect(0,0,600,860);
  const c = Math.cos(angle), s = Math.sin(angle);
  const project = ([x,y,z]) => [300 + x*c - y*s, (x*s + y*c)*.46 + z];
  const ink = '#282922', paper = '#fcfbf5';
  let stroke = ink, top, side, dark, slab;
  function path(points, fill, color, width) {
    const shape = new Path2D();
    for (const p of points) shape.lineTo(...project(p));
    if (fill) {
      shape.closePath();
      g.fillStyle = fill;
      g.fill(shape);
      mask.fill(shape);
    }
    if (color) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke(shape);
    }
  }
  const line = (a,b,color=stroke,width=.65) => path([a,b],null,color,width);
  const face = (p,fill,width=.72) => path(p,fill,stroke,width);
  const rect = (x,y,z,a,b) => [[x,y,z],[a,y,z],[a,b,z],[x,b,z]];
  function box(x,y,z,a,b,height,light=top,mid=side,shade=dark,weight=.7) {
    const upper = rect(x,y,z-height,a,b), lower = rect(x,y,z,a,b);
    const wall = (i,j,col) => face([lower[i],lower[j],upper[j],upper[i]],col,weight);
    if (s>0) wall(1,2,shade);
    else wall(3,0,shade);
    if (c>0) wall(2,3,mid);
    else wall(0,1,mid);
    face(upper,light,weight);
  }
  const base = [298,472,726].map((z,i)=>z-lift[i]);
  function palette(i,accent=false) {
    mask.fillStyle = 'rgb(' + ((i+1)*40) + ',0,0)';
    [stroke,top,side,dark,slab] = accent ?
      ['#942b0d','#ff6932','#fc501a','#d33106','#ff4c10'] :
      [ink,paper,'#dfdfd8','#9fa19b','#f2f1eb'];
  }
  function link(from,to) {
    g.setLineDash([4,4]);
    for(let i=0;i<4;i++) line(from[i],to[i],'#78786b',.65);
    g.setLineDash([]);
  }
  const [tower,floor,unit] = base;
  // At 1x the plate is 140 by 80. At 3x its eight units each measure 105 by 105.
  link(rect(-70,-40,tower-58,70,40),rect(-210,-120,floor,210,120));
  link(rect(0,15,floor,105,120),rect(-160,-160,unit,160,160));
  palette(0);
  const count=18;
  for(let j=0;j<count;j++){
    const z=tower-j*13;
    const mark=j===4;
    palette(0,mark);
    box(-70,-40,z,70,40,11,top,side,dark,.7);
    for(let x=-70;x<=70;x+=7) {
      const y=c>0?40:-40;
      line([x,y,z],[x,y,z-11],stroke,.6);
      if(x%21===0)line([x+1,y,z],[x+1,y,z-11],top,1);
    }
    for(let y=-40;y<=40;y+=5){
      const x=s>0?70:-70;
      line([x,y,z],[x,y,z-11],stroke,.62);
    }
    if(!mark && selected===0) palette(0,true);
    box(-72,-42,z-11,72,42,2,top,side,dark,.6);
  }
  palette(0);
  const roof=tower-13*count;
  for(let x=-70;x<=70;x+=10)line([x,-40,roof],[x,40,roof],stroke,.4);
  box(-38,-21,roof,16,18,13);
  for(let j=0;j<3;j++)box(-34+j*14,-17,roof-13,-23+j*14,10,3);
  for(let j=0;j<3;j++)line([36+j*4,6,roof],[36+j*4,6,roof-19-j*5]);
  // Apartment divisions, entry doors, stair treads, lift shafts and corridor.
  palette(1);
  box(-210,-120,floor+7,210,120,7);
  for(let j=-2;j<2;j++) {
    for(const sign of [-1,1]) {
      const x=j*105, y=sign*15, end=sign*120;
      const marked=j===0 && sign===1;
      palette(1,marked);
      face(rect(x,y,floor,x+105,end),marked?slab:paper);
      for(let k=1;k<12;k++) line([x+k*8.75,y,floor],[x+k*8.75,end,floor],stroke,.17);
      palette(1,selected===1);
      box(x-1,Math.min(y,end),floor,x+2,Math.max(y,end),23,top,side,dark,1);
      box(x,y-1,floor,x+43,y+2,21);
      box(x+56,y-1,floor,x+105,y+2,21);
      line([x+43,y,floor],[x+43,y+sign*13,floor]);
      for(let a=0;a<105;a+=15) {
        box(x+a-1,end-1,floor,x+a+1,end+1,25);
        line([x+a,end,floor-25],[x+a+15,end,floor-25],stroke,1.3);
        line([x+a,end,floor-7],[x+a+15,end,floor-7],stroke,.6);
      }
    }
  }
  for(const y of [-120,15]) box(209,y,floor,211,y+105,23);
  palette(1);
  for(const x of [-162,108]){
    face(rect(x,-10,floor,x+54,10),side);
    for(let i=0;i<14;i++)line([x+i*4,-10,floor],[x+i*4,10,floor],stroke,.6);
  }
  for(let j=-2;j<2;j++)box(j*20,-10,floor,j*20+18,10,14);
  // One apartment, enlarged again. The corridor edge and entrance face the back.
  palette(2);
  const z=unit;
  box(-160,-160,z+8,160,160,8);
  for(let x=-155;x<160;x+=6) line([x,-160,z],[x,160,z],'#c7c8bd',.48);
  const parts=[];
  function piece(x,y,w,d,h,kind,bottom=0){
    parts.push({x,y,w,d,h,kind,bottom});
  }
  function wall(x,y,w,d){piece(x,y,w,d,43,'wall')}
  function furniture(x,y,w,d,h,bottom=0){piece(x,y,w,d,h,'furniture',bottom)}
  wall(-160,-160,135,5);wall(16,-160,144,5);
  wall(-160,-160,5,320);wall(155,-160,5,320);
  wall(-48,-160,5,79);wall(-48,-47,5,35);wall(-48,22,5,138);
  wall(-155,-33,112,5);
  // Bath, bed and side tables.
  furniture(-150,-149,98,35,16);furniture(-150,-103,27,45,20);
  furniture(-139,12,77,116,14);furniture(-137,15,73,78,4,14);
  for(const x of [-136,-101])furniture(x,99,33,24,5,14);
  furniture(-92,-25,40,18,30);
  // Kitchen, dining table, chairs and sofa.
  furniture(53,-154,99,27,29);furniture(129,-127,23,87,29);
  for(let i=0;i<4;i++) furniture(60+i*22,-151,19,21,1,29);
  furniture(32,-90,60,46,23);
  for(const x of [37,67]) for(const y of [-110,-42]) furniture(x,y,21,18,13);
  furniture(103,36,42,96,16);furniture(134,36,11,96,17,16);
  for(let i=0;i<3;i++)furniture(103,37+32*i,30,30,4,16);
  furniture(35,52,40,67,11);furniture(-37,32,17,92,16);
  for(let i=-160;i<=160;i+=32)piece(i,157,3,4,59,'frame');
  parts.sort((a,b)=>((a.x+a.w/2)-(b.x+b.w/2))*s+((a.y+a.d/2)-(b.y+b.d/2))*c+a.bottom-b.bottom);
  for(const p of parts){
    const {x,y,w,d,h,kind,bottom}=p;
    const partition=kind==='wall';
    palette(2,selected===2 && partition);
    box(x,y,z-bottom,x+w,y+d,h,partition?stroke:top,partition?slab:side,partition?side:dark,partition?1.15:.8);
  }
  palette(2);
  for(const dz of [16,57,59])line([-160,159,z-dz],[160,159,z-dz],stroke,1.2);
}
