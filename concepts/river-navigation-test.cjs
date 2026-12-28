// Run with Playwright on NODE_PATH and Chrome installed. No server required.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

async function checkNavigation(page,route){
  const url=pathToFileURL(__dirname+'/index.html');
  await page.goto(url.href+route);
  await page.locator('.graph-sections').waitFor();
  await page.evaluate(()=>document.fonts.ready);
  // Resize across the stacked navigation and portrait layout breakpoints.
  for(const [width,height] of [[1366,850],[1705,1920],[1280,1280],[1024,1366],
                              [1001,1200],[1000,1200],[900,1100],[800,1600],
                              [390,844],[844,390],[320,640]]){
    await page.setViewportSize({width,height});
    const problems=await page.evaluate(()=>{
      const mast=document.querySelector('.river-leaf .river-mast');
      const sections=document.querySelector('.graph-sections');
      const a=mast.getBoundingClientRect(),b=sections.getBoundingClientRect();
      const errors=[];
      if(a.right>b.left && a.bottom>b.top)errors.push('masthead overlaps sections');
      for(const link of [...mast.querySelectorAll('button'),...sections.querySelectorAll('a')]){
        const r=link.getBoundingClientRect();
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if(r.left<0||r.right>innerWidth||!link.contains(hit))errors.push(link.textContent);
      }
      return errors;
    });
    assert.deepEqual(problems,[],`${route} at ${width}x${height}: ${problems.join(', ')}`);
  }
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    await checkNavigation(page,'?study=chart&view=chart#river/index');
    await checkNavigation(page,'#river/graph');
    console.log('Chart and Graph navigation passed.');
  }finally{await browser.close()}
})();
