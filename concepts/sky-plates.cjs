// Run with concepts/preview.mjs on localhost and Playwright and @napi-rs/canvas on NODE_PATH.
// Only the capture tab gets these probes. The portfolio runs the original renderers.
const {chromium}=require('playwright');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs');
const path=require('node:path');
const out=path.resolve(__dirname,'../assets/river-sky');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const save=(name,canvas)=>fs.writeFileSync(path.join(out,name+'.png'),canvas.toBuffer('image/png'));
function probe(source,key,value){
  if(source.split(key).length!==2)throw Error('Check capture at '+key);
  return source.replace(key,value);
}

async function capture(browser){
  fs.mkdirSync(out,{recursive:true});
  const page=await browser.newPage({viewport:{width:1200,height:720},reducedMotion:'reduce'});
  let sky=probe(read('sky.js'),'return {cloudMap,',`
    window.pose=(t,front=false)=>{
      time=t;
      window.front=front;
      paint();
    };
    window.map=cloudMap;
    return {cloudMap,`);
  sky=probe(sky,'const distance=birdDepth','const distance=window.front?0:birdDepth');
  sky=probe(sky,'return {play,remove};',`
    const original=scatter.slice();
    window.expose=(at,even=false)=>{
      if(even)scatter.fill(0);
      else scatter.set(original);
      t=at;
      draw();
      // In the isolated views the home canvas is missing. Supply its river
      // silhouette while the temporary ink takes over, then restore the film.
      if(at>=.14)return overlay.toDataURL();
      const remaining=1-ease(at/.14);
      for(let k=0;k<depth.length;k++){
        if(depth[k]>0)pixels[4*k+3]+=255*remaining;
      }
      ctx.putImageData(bitmap,0,0);
      const result=overlay.toDataURL();
      draw();
      return result;
    };
    return {play,remove};`);
  const river=probe(read('river.js'),'const river=pixelRiver(canvas);',
    'const river=pixelRiver(canvas); window.homeBanks=river.banks;');
  for(const [name,body] of [['sky',sky],['river',river]]){
    await page.route('**/'+name+'.js',route=>route.fulfill({body,contentType:'text/javascript'}));
  }
  await page.goto('http://127.0.0.1:8816/concepts/index.html#river/about');
  await page.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
  await page.evaluate(()=>{map();pose(6)});
  const shot=()=>page.screenshot({type:'png'});
  const count=()=>page.evaluate(()=>{
    const wind=document.querySelector('.wind');
    return wind.getContext('2d').getImageData(0,0,1200,720).data.some((v,k)=>k%4===3&&v);
  });
  if(await count())throw Error('A bird is visible at 6 s');
  fs.writeFileSync(path.join(out,'about.png'),await shot());
  await page.evaluate(()=>pose(6,true));
  if(!await count())throw Error('No birds in foreground');
  fs.writeFileSync(path.join(out,'front.png'),await shot());
  // A two-pixel bird mark is one pixel in the study.
  const flight=createCanvas(220*11,110*9);
  for(let n=0;n<99;n++){
    const src=await page.evaluate(n=>{
      pose(6+n/20);
      const c=document.createElement('canvas');
      c.width=220;c.height=110;
      const g=c.getContext('2d');
      g.imageSmoothingEnabled=false;
      for(const layer of ['.clouds','.wind'])g.drawImage(document.querySelector(layer),264,430,440,220,0,0,220,110);
      return c.toDataURL();
    },n);
    flight.getContext('2d').drawImage(await loadImage(src),n%11*220,Math.floor(n/11)*110);
  }
  save('flight',flight);
  await page.evaluate(()=>{
    pose(10.6);
    riverToSky(document.querySelector('main'),homeBanks(),map(),true,()=>{});
  });
  const film=createCanvas(800*7,480*7);
  const sheets=[createCanvas(219*7,131*7),createCanvas(219*7,131*7)];
  for(let n=0;n<49;n++){
    const col=n%7,row=Math.floor(n/7);
    for(const even of [true,false]){
      const layer=await loadImage(await page.evaluate(([n,even])=>{
        pose(10.6+n/48*bankDuration*1.16/1000);
        return expose(n/48,even);
      },[n,even]));
      if(layer.width!==219||layer.height!==131)throw Error('Transition grid changed');
      sheets[+even].getContext('2d').drawImage(layer,219*col,131*row);
    }
    film.getContext('2d').drawImage(await loadImage(await shot()),800*col,480*row,800,480);
  }
  const first=sheets.map(c=>c.getContext('2d').getImageData(0,0,219,131).data);
  if(!first[0].every((v,k)=>v===first[1][k])||first[0][(42*219+147)*4+3]!==255||
    first[0][(30*219+162)*4+3]!==0)throw Error('Check the river silhouette at frame zero');
  save('mist',sheets[0]);
  save('even',sheets[1]);
  for(const [i,j] of [[162,30],[147,42]]){
    const alpha=Array.from({length:49},(_,n)=>sheets[0].getContext('2d')
      .getImageData(n%7*219+i,Math.floor(n/7)*131+j,1,1).data[3]);
    console.log(i,j,alpha);
  }
  fs.writeFileSync(path.join(out,'trip.jpg'),film.toBuffer('image/jpeg',88));
  const cover=createCanvas(640,640);
  const g=cover.getContext('2d');
  g.imageSmoothingEnabled=false;
  await page.evaluate(()=>pose(10.6));
  const image=await loadImage(await page.evaluate(()=>{
    const c=document.createElement('canvas');
    c.width=1200;c.height=720;
    for(const layer of ['.clouds','.wind'])c.getContext('2d').drawImage(document.querySelector(layer),0,0);
    return c.toDataURL();
  }));
  g.drawImage(image,392,382,320,320,0,0,640,640);
  save('hero',cover);
}

(async()=>{
  const browser=await chromium.launch({executablePath:chromium.executablePath()});
  try{await capture(browser)}finally{await browser.close()}
})();
