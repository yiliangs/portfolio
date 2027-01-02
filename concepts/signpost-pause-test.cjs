// Run with Playwright on NODE_PATH and Chrome installed. No server required.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

async function checkPause(browser,mobile){
  const page=await browser.newPage({
    viewport:mobile?{width:390,height:844}:{width:1366,height:768},
    isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'
  });
  const url=pathToFileURL(__dirname+'/index.html');
  url.hash='river/tangents/website-renovation-signpost';
  await page.goto(url.href);
  const figure=page.locator('.sign-wake');
  const canvas=figure.locator('canvas');
  const play=figure.locator('[data-run]');
  const press=control=>mobile?control.tap():control.click();
  await figure.evaluate(el=>el.scrollIntoView({block:'center'}));
  if(!mobile)await press(play);
  assert.equal(await play.getAttribute('aria-label'),'Play');
  assert.equal(await play.locator('svg[aria-hidden="true"] path').count(),1);

  // Compare the entire untinted field after a round trip through the tabs.
  const layer=mode=>figure.locator('[data-mode="'+mode+'"]');
  await press(layer('field'));
  const snapshot=()=>canvas.evaluate(el=>el.toDataURL());
  const before=await snapshot();
  await press(layer('ink'));
  if(mobile){
    const session=await page.context().newCDPSession(page);
    const box=await canvas.boundingBox();
    const swipe=(type,dy)=>session.send('Input.dispatchTouchEvent',{
      type,touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width/2,y:box.y+box.height/2-dy}]
    });
    const start=await page.evaluate(()=>scrollY);
    await swipe('touchStart',0);
    for(let dy=10;dy<=120;dy+=10)await swipe('touchMove',dy);
    await swipe('touchEnd');
    await page.waitForFunction(y=>scrollY>y,start);
    await canvas.tap();
  }else{
    await play.hover();
    const tab=await layer('type').boundingBox();
    await page.mouse.move(tab.x+8,tab.y+12,{steps:30});
  }
  await press(layer('type'));
  await press(layer('field'));
  assert.ok(await snapshot()===before,'Pointer input changed the paused field');
  await press(play);
  await page.waitForFunction(({el,frozen})=>el.toDataURL()!==frozen,
    {el:await canvas.elementHandle(),frozen:before},{timeout:3000});
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    await checkPause(browser,false);
    await checkPause(browser,true);
    console.log('Signpost pause and resume passed with mouse and touch.');
  }finally{await browser.close()}
})();
