// After npm run build, run with Playwright on NODE_PATH:
// node concepts/startup-test.cjs http://127.0.0.1:8849/ [webkit]
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const url=process.argv[2];

async function checkReload(browser,width,height){
  const mobile=width<500;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const measure=()=>page.evaluate(()=>{
    const name=document.querySelector('h1');
    const {x,y,width,height}=name.getBoundingClientRect();
    return {x,y,width,height,font:getComputedStyle(name).fontFamily,
      background:getComputedStyle(document.body).backgroundColor};
  });
  await page.goto(url);
  await page.waitForSelector('.river-cover');

  // Hold the last script across a paint, even when the local server is fast.
  let resume;
  const gate=new Promise(resolve=>resume=resolve);
  await page.route('**/concepts/folio.js',async route=>{
    await gate;
    await route.continue();
  });
  const request=page.waitForRequest('**/concepts/folio.js');
  await page.reload({waitUntil:'commit'});
  await request;
  let before;
  try{
    // WebKit can defer animation callbacks until the document finishes loading.
    await page.waitForFunction(()=>document.readyState==='interactive',null,{polling:50,timeout:5000});
    assert.equal(await page.evaluate(()=>document.body.innerText),'Yiliang Shao');
    before=await measure();
  }finally{resume()}
  await page.waitForSelector('.river-cover');
  const after=await measure();
  assert.equal(before.font,after.font);
  assert.equal(before.background,after.background);
  for(const key of ['x','y','width','height'])assert.ok(Math.abs(before[key]-after[key])<1,key);
  await page.close();
}

async function checkFallback(browser,javaScriptEnabled){
  const page=await browser.newPage({javaScriptEnabled,viewport:{width:320,height:480}});
  if(javaScriptEnabled)await page.route('**/concepts/folio.js',route=>route.abort());
  await page.goto(url);
  assert.ok(await page.locator('a[href="/research/"]').isVisible());
  const last=page.locator('li a').last();
  await last.scrollIntoViewIfNeeded();
  const box=await last.boundingBox();
  assert.ok(box.y>=0&&box.y+box.height<=480);
  await page.close();
}

(async()=>{
  const browser=process.argv[3]==='webkit'?await webkit.launch():
    await chromium.launch({executablePath:process.env.CHROME});
  try{
    await checkReload(browser,393,675);
    await checkReload(browser,1280,720);
    await checkFallback(browser,false);
    await checkFallback(browser,true);
    console.log('Mobile and desktop refresh, script failure and no-script fallback passed.');
  }finally{await browser.close()}
})();
