// Run with @napi-rs/canvas on NODE_PATH, as for press-test.cjs.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const source=fs.readFileSync(__dirname+'/river-ink.js','utf8');
const makeRiver=new Function('document',source+'\nreturn pixelRiver;');

for(const [width,height,dpr] of [[1280,720,1.5],[390,844,1],[1210,1208,1.25]]){
  const surface=createCanvas(1,1);
  surface.getBoundingClientRect=()=>({width,height});
  const g=surface.getContext('2d');
  const drawSquare=g.fillRect.bind(g);
  const tones=new Map();
  let bodyCells=0,checkRaster=true;
  const pixels=Math.round(Math.max(5,Math.min(width/98,height/64))*dpr);
  const pitch=pixels/dpr;
  const cols=Math.ceil(width/pitch),rows=Math.ceil(height/pitch);
  const key=(i,j)=>j*cols+i;
  const createElement=()=>{
    const bg=createCanvas(1,1);
    const b=bg.getContext('2d');
    const draw=b.fillRect.bind(b);
    b.fillText=()=>assert.fail('Unexpected bank annotation');
    b.fillRect=(x,y,w,h)=>{
      assert.equal(w,1);
      assert.equal(h,1);
      assert(Number.isInteger(x)&&Number.isInteger(y));
      const color=b.fillStyle;
      const value=color.startsWith('#')?parseInt(color.slice(1,3),16):Number(color.match(/\d+/)[0]);
      tones.set(key(x,y),value);
      draw(x,y,w,h);
    };
    return bg;
  };
  const world=makeRiver({createElement})(surface);
  world.resize(dpr);
  const drawTerrain=g.drawImage.bind(g);
  const subdivisions=new Map();
  g.drawImage=(...args)=>{
    subdivisions.clear();
    drawTerrain(...args);
    if(!checkRaster)return;
    // Verify the enlarged terrain on the actual output before the koi draw.
    const {data}=g.getImageData(0,0,surface.width,surface.height);
    for(let y=0;y<surface.height;y++)for(let x=0;x<surface.width;x++){
      const cell=key(Math.floor(x/pixels),Math.floor(y/pixels));
      assert.equal(data[4*(y*surface.width+x)],tones.get(cell),'Off-grid shading');
    }
    checkRaster=false;
  };
  g.fillText=()=>assert.fail('Unexpected glyph on the river');
  // Every parent splits once, on a shared physical-pixel boundary.
  const half=Math.round(pixels/2);
  const cellSize=start=>start%pixels===0?half:pixels-half;
  const samples=[0,0];
  const visits=new Set(),fineVisits=new Set();
  function physical(value){
    const pixel=Math.round(value*dpr);
    assert(Math.abs(pixel-value*dpr)<1e-5,'Subpixel seam');
    return pixel;
  }
  let pelletSize=0,rippleCells=0;
  const pelletSizes=new Set();
  g.fillRect=(x,y,w,h)=>{
    const left=physical(x),top=physical(y);
    const i=Math.floor(left/pixels),j=Math.floor(top/pixels);
    const pw=physical(w),ph=physical(h);
    if(g.fillStyle==='#ff745e'){
      assert.equal(pw,ph);
      assert(pw>=Math.round(pixels*.5)&&pw<=pixels);
      pelletSize=pw;
      pelletSizes.add(pw);
      for(const x of [left,left+pw-1])for(const y of [top,top+ph-1])
        assert(tones.get(key(Math.floor(x/pixels),Math.floor(y/pixels)))<180,'Food on land');
      drawSquare(x,y,w,h);
      return;
    }
    const level=pw===pixels&&ph===pixels?0:1;
    const tile=key(i,j);
    if(subdivisions.has(tile))assert.equal(subdivisions.get(tile),level,'Two grids painted over one another');
    subdivisions.set(tile,level);
    if(g.globalAlpha<1&&level)rippleCells++;
    if(level){
      assert([0,half].includes(left%pixels)&&[0,half].includes(top%pixels));
      assert.equal(pw,cellSize(left));
      assert.equal(ph,cellSize(top));
      assert(Math.abs(pw-ph)<=1,'Fine pixel clipped to a sliver');
    }else{
      assert.equal(left%pixels,0);
      assert.equal(top%pixels,0);
    }
    samples[level]++;
    assert(tones.get(key(i,j))<180,'Paint on dry land');
    visits.add(key(i,j));
    if(level>0)fineVisits.add(key(i,j));
    if(level>0){
      for(const neighbor of [i>0?key(i-1,j):null,i+1<cols?key(i+1,j):null,
          j>0?key(i,j-1):null,j+1<rows?key(i,j+1):null]){
        if(neighbor!==null)assert(tones.get(neighbor)<180,'Fine pixel touching land');
      }
    }
    bodyCells++;
    drawSquare(x,y,w,h);
  };
  const reference=new Map(tones);
  const {upperBank,lowerBank}=world.banks();
  for(const [k,tone] of reference)
    assert.equal(upperBank[k]>0&&lowerBank[k]>0,tone<180,'Morph must start on the existing banks');
  function checkTerrain(){
    assert.equal(tones.size,cols*rows);
    const levels=new Set(tones.values());
    const land=[...tones.values()].filter(v=>v>180).sort((a,b)=>a-b);
    assert(land[0]>=229&&land.at(-1)<=255,'Land shading outside the paper palette');
    assert([...levels].every(v=>v>=229||v<=39),'A shore cell blended land with water');
    // Continuous lighting has a narrower middle range than inked contours.
    const spread=land[Math.floor(.9*land.length)]-land[Math.floor(.1*land.length)];
    assert(spread>=8&&spread<=13,'Land relief too faint or too dominant');
    assert([...levels].filter(v=>v<=39).length>=3,'Missing bed contours');
  }
  checkTerrain();
  // Compare patches on the same side of the bank across space and time.
  function difference(land,dx,dy){
    let sum=0,count=0;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      if(i+dx<0||i+dx>=cols||j+dy<0||j+dy>=rows)continue;
      const a=reference.get(key(i,j)),b=tones.get(key(i+dx,j+dy));
      if((a>180)!==land||(b>180)!==land)continue;
      sum+=(b-a)**2;
      count++;
    }
    return sum/count;
  }
  const near=difference(false,1,0);
  assert(near>0&&near<difference(false,4,0)*.7,'Water should form coherent features');
  // Land should read as continuous slopes, without isolated contour strokes.
  for(const [di,dj] of [[1,0],[0,1]]){
    assert(difference(true,di,dj)<difference(true,4*di,4*dj)*.45,'Abrupt land shading');
  }
  // The principal river axis rises toward the right. Relief should vary
  // less in that direction than across the valley.
  assert(difference(true,3,-3)<.8*difference(true,3,3),'Ridges run across the valley');
  // Compare the low bank with the higher ground inland on each side.
  for(const side of [-1,1]){
    let count=0,rise=0;
    for(let i=0;i<cols;i++){
      let j=side<0?0:rows-1;
      while(j>=0&&j<rows&&reference.get(key(i,j))>180)j-=side;
      if(j<0||j>=rows||j+side*16<0||j+side*16>=rows)continue;
      rise+=reference.get(key(i,j+side*16))-reference.get(key(i,j+side*2));
      count++;
    }
    assert(rise/count>2,'The riverbank should sit below the brighter high ground');
  }
  world.paint(1);
  const drop=Math.round(3*.43*rows/cols);
  const downstream=difference(false,-3,drop);
  assert(downstream<difference(false,3,-drop)*.65,'The current should travel downstream');
  assert(downstream<difference(false,0,0),'Water texture should move with the current');
  assert(difference(true,0,0)<difference(true,-3,drop)*.25,'Ridges should stay in place');
  world.paint(6);
  checkTerrain();
  let landChanges=0,waterChanges=0;
  for(const [k,value] of tones){
    const delta=Math.abs(value-reference.get(k));
    assert(delta<=5,'The bank moved or brightness varied too much');
    if(delta>0){
      if(value>180)landChanges++;
      else waterChanges++;
    }
  }
  assert(landChanges>0&&waterChanges>0,'Both fields should shift in tone');
  const paused=new Map(tones);
  world.paint(6);
  assert.deepEqual(tones,paused,'Brightness must stop while paused');
  const hidden=Array(8).fill(false),returned=hidden.slice();
  // Half-length fish cover roughly one quarter of their former grid area.
  const visibleCells=5;
  const peakCells=Array(8).fill(0);
  const extended=new Set(),released=new Set();
  for(let i=0;i<=132;i++){
    world.paint(i*.5);
    // A temporary bank cell is normally water, but until the neck lets go
    // it should stay dry.
    for(let j=0;j<rows;j++)for(let x=0;x<cols;x++){
      const k=key(x,j);
      if(reference.get(k)>180)continue;
      const px=(x+.5)*pitch,py=(j+.5)*pitch;
      if(!world.inWater(px,py)){
        if(!extended.has(k)){
          assert(!world.feed(px,py));
          extended.add(k);
        }
      }else if(extended.has(k))released.add(k);
    }
    assert.equal(world.anchors.length,8);
    world.anchors.forEach((a,j)=>{
      if(a)peakCells[j]=Math.max(peakCells[j],a.count);
      if(!a)hidden[j]=true;
      else if(hidden[j]&&a.count>=visibleCells)returned[j]=true;
    });
  }
  assert(extended.size>20&&released.size>.9*extended.size,'Bank must extend and relax');
  // With discrete subdivision a near-bank cell no longer counts as fine
  // just because it received a trace of subcell shading. Measure how the
  // fraction of split cells rises as the school moves away from land.
  function splitFraction(start,end){
    const band=[...visits].filter(k=>{
      const d=Math.min(upperBank[k],lowerBank[k]);
      return d>=start&&d<end;
    });
    assert(band.length>10);
    return band.filter(k=>fineVisits.has(k)).length/band.length;
  }
  const shallow=splitFraction(1,4),middle=splitFraction(4,8),deep=splitFraction(9,Infinity);
  assert(shallow>0&&shallow<middle&&middle<deep&&deep>.8,
    'Expected progressive refinement from the shore to midstream');
  assert(peakCells.every(n=>n>=8&&n<=24),'Unexpected koi scale on the shore grid');
  assert(returned.every(Boolean),'Each koi must disappear and reform');
  assert(bodyCells>1000);
  assert(samples.every(n=>n>100),'Expected shore and midstream squares');
  assert(!world.feed(3,3),'Food should stay off dry land');
  const y=height*.65;
  let x=width*.5;
  while(x<width*.8&&!world.inWater(x,y))x+=pitch;
  assert(x<width*.8,'Expected an open patch of water');
  assert(world.feed(x,y));
  assert(!world.feed(x,y),'Only one pellet per cell');
  world.paint(66);
  const pixel=g.getImageData(Math.floor(x*dpr),Math.floor(y*dpr),1,1);
  assert.deepEqual([...pixel.data],[255,116,94,255]);
  assert.equal(pelletSize,half,'Food should match the fine midstream grid');
  assert(rippleCells>0,'Food should create a fine ripple in open water');
  assert.equal(world.remaining,1,'Food should stay still when paused');
  for(let i=1;i<=50&&world.remaining;i++)world.paint(66+i/10);
  assert.equal(world.remaining,0,'A koi should reach the pellet before it expires');
  world.paint(71);
  for(let j=-3;j<=3;j++)world.feed(width*.5+j*world.spacing,y);
  assert(world.remaining>=5);
  for(let i=1;i<=75&&world.remaining;i++)world.paint(71+i/10);
  assert.equal(world.remaining,0,'The school should eat a trail of food');
  const other=createCanvas(1,1);
  other.getBoundingClientRect=surface.getBoundingClientRect;
  const baseline=makeRiver({createElement})(other);
  baseline.resize(dpr);
  baseline.paint(100);
  world.paint(100);
  assert.deepEqual(world.anchors,baseline.anchors,'Fish should rejoin their routes');
  const koi=world.anchors.find(a=>a&&a.count>=visibleCells&&world.inWater(a.x,a.y));
  assert(koi&&world.feed(koi.x,koi.y),'Dropping food directly on a koi should work');
  world.paint(100);
  assert.equal(world.remaining,1);
  // Trace the first grid column with a clear run of water below the bank.
  for(let i=0;i<cols&&pelletSizes.size<3;i++){
    let j=0;
    while(j<rows&&tones.get(key(i,j))>180)j++;
    if(j>=rows||!world.feed((i+.5)*pitch,(j+.5)*pitch))continue;
    for(let offset=3;offset<=9;offset+=3)world.feed((i+.5)*pitch,(j+offset+.5)*pitch);
    world.paint(100);
  }
  assert(pelletSizes.has(pixels)&&pelletSizes.size>=3,'Expected shore, intermediate and midstream food');
  console.log(width,height,dpr,'Variable grid, terrain, current, bank crossings, feeding and return passed');
}
