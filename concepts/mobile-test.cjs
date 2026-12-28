// Run after npm run build with Playwright on NODE_PATH and the built site
// served locally. Example: node concepts/mobile-test.cjs http://127.0.0.1:8849
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function check(browser,url){
  const page=await browser.newPage({viewport:{width:390,height:844},
    isMobile:true,hasTouch:true,deviceScaleFactor:3});
  const errors=[];
  await page.route('https://**',route=>route.abort());
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  const session=await page.context().newCDPSession(page);
  const touch=(type,y)=>session.send('Input.dispatchTouchEvent',{
    type,touchPoints:y?[{x:245,y}]:[]
  });
  async function swipe(rest=false){
    await touch('touchStart',490);
    for(let i=1;i<=12;i++)await touch('touchMove',490-13*i);
    if(rest)await page.waitForTimeout(160); // Finish scrolling before tapping Home.
    await touch('touchEnd');
  }
  const home=page.locator('.river-leaf [data-page=home]');
  const about=page.locator('.river-cover [data-page=about]');
  const settled=()=>page.waitForSelector('main:not(.sky-travel)');
  await page.goto(url);
  await page.locator('.river-cover .flow').tap();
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
  await about.tap();
  await page.waitForSelector('.sky');
  await settled();
  assert.equal(await page.getByText('Pond archive').count(),0);
  await page.waitForFunction(()=>{
    const c=document.querySelector('.clouds');
    return c.getContext('2d').getImageData(0,0,1,1).data[3]===255;
  });
  await page.setViewportSize({width:320,height:568});
  await swipe(true);
  await page.waitForFunction(()=>scrollY>0);
  await page.evaluate(()=>scrollTo(0,0));
  await home.tap();
  await page.waitForURL('**/#river');
  await settled();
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
  assert.deepEqual(errors,[]);
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME});
  try{
    await check(browser,process.argv[2].replace(/\/?$/,'/'));
    console.log('Touch feeding, scroll, About, reversal, reduced motion, CV and legacy links passed.');
  }finally{await browser.close()}
})();
