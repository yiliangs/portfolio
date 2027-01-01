// Run after npm run build with Playwright on NODE_PATH and the built site
// served locally. Example: node concepts/mobile-test.cjs http://127.0.0.1:8849
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function check(browser,url){
  const page=await browser.newPage({viewport:{width:390,height:844},
    isMobile:true,hasTouch:true,deviceScaleFactor:3});
  const errors=[];
  const origin=new URL(url).origin;
  await page.route('https://**',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  const session=await page.context().newCDPSession(page);
  const touch=(type,y)=>session.send('Input.dispatchTouchEvent',{
    type,touchPoints:y?[{x:245,y}]:[]
  });
  async function swipe(rest=false){
    const start=Math.min(page.viewportSize().height-40,490);
    await touch('touchStart',start);
    for(let i=1;i<=12;i++)await touch('touchMove',start-13*i);
    if(rest)await page.waitForTimeout(160); // End the drag without a fling.
    await touch('touchEnd');
  }
  const home=page.locator('.river-leaf [data-page=home]');
  const about=page.locator('.river-cover [data-page=about]');
  const settled=()=>page.waitForSelector('main:not(.sky-travel)');
  await page.goto(url);
  assert.equal(await page.title(),'Yiliang Shao');
  // Phones can fall back to Times, which sets the caption wider than Garamond.
  await page.addStyleTag({content:'body.river{--display:"Times New Roman";--book:"Times New Roman"}'});
  const phones=[[393,675],[375,548],[320,480],[320,568],[667,320],[844,390]];
  async function resize(width,height){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  }
  for(const [w,h] of phones){
    await resize(w,h);
    const clear=await page.evaluate(()=>{
      const c=document.querySelector('.current');
      const r=document.querySelector('.line').getBoundingClientRect();
      const sx=c.width/innerWidth,sy=c.height/innerHeight;
      if(!r.width||!r.height||r.left<8||r.right>innerWidth||r.bottom>innerHeight)return false;
      // Include an eight-pixel margin around the text. Inspect the actual
      // river beneath the label, including the scattered shoreline cells.
      const {data}=c.getContext('2d').getImageData((r.left-8)*sx,(r.top-8)*sy,
        (r.width+16)*sx,(r.height+16)*sy);
      for(let i=0;i<data.length;i+=4)if(data[i]<160||data[i+3]!==255)return false;
      return true;
    });
    assert.ok(clear,'Water behind the caption at '+w+'x'+h);
  }
  await resize(390,844);
  assert.equal(await page.locator('.river-cover .flow').count(),0);
  // Keep the pellets still while checking the swipe trail.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>{
    window.cancelled=false;
    document.addEventListener('pointercancel',()=>window.cancelled=true);
  });
  await swipe();
  await page.waitForFunction(()=>{
    const c=document.querySelector('.current');
    const {data}=c.getContext('2d').getImageData(0,0,c.width,c.height);
    const rows=new Set();
    for(let i=0;i<data.length;i+=4){
      if(data[i]===255&&data[i+1]===116&&data[i+2]===94)rows.add(Math.floor(i/(4*c.width)));
    }
    return rows.size>30;
  });
  assert.equal(await page.evaluate(()=>window.cancelled||scrollY!==0),false);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await about.tap();
  await page.waitForSelector('.sky');
  await settled();
  assert.equal(await page.locator('.sky .flow').count(),0);
  assert.equal(await page.title(),'About / Yiliang Shao');
  assert.equal(await page.getByText('Pond archive').count(),0);
  await page.waitForFunction(()=>{
    const c=document.querySelector('.clouds');
    return c.getContext('2d').getImageData(0,0,1,1).data[3]===255;
  });
  for(const [w,h] of phones){
    await resize(w,h);
    await swipe(true);
    const fits=await page.evaluate(()=>{
      const bounds=s=>document.querySelector(s).getBoundingClientRect();
      const sky=bounds('.wind'),contact=bounds('.sky .about-contact');
      return !scrollX&&!scrollY&&document.documentElement.scrollHeight===innerHeight&&
        bounds('.river-leaf .river-mast').top>=0&&contact.bottom<=innerHeight&&
        contact.right<=innerWidth&&sky.height>0&&Math.abs(sky.bottom-innerHeight)<1;
    });
    assert.ok(fits,'About must fit after a swipe at '+w+'x'+h);
  }
  await home.tap();
  await page.waitForURL('**/#river');
  await settled();
  assert.equal(await page.title(),'Yiliang Shao');
  await page.setViewportSize({width:844,height:390});
  await page.waitForFunction(()=>document.documentElement.scrollHeight===innerHeight);
  await about.tap();
  await page.waitForSelector('.sky-travel');
  await home.tap();
  await page.waitForURL('**/#river');
  await settled();
  assert.equal(await page.locator('.sky,.river-mist').count(),0);
  await page.emulateMedia({reducedMotion:'reduce'});
  await about.tap();
  await page.waitForSelector('.wind');
  assert.equal(await page.locator('.river-mist').count(),0);
  await page.locator('.sky a[href="./cv.html"]').tap();
  await page.waitForSelector('main[data-screen-label="CV"]');
  await page.goto(url+'#/natalie');
  await page.waitForSelector('.river-leaf article');
  assert.equal(new URL(page.url()).hash,'#river/practice/natalie');
  await resize(375,548);
  await swipe(true);
  await page.waitForFunction(()=>scrollY>0);
  assert.deepEqual(errors,[]);
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME});
  try{
    await check(browser,process.argv[2].replace(/\/?$/,'/'));
    console.log('Touch feeding, scroll, About, reversal, reduced motion, CV and legacy links passed.');
  }finally{await browser.close()}
})();
