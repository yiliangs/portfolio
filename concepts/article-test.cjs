// Run with Playwright on NODE_PATH against the built portfolio served locally.
// node concepts/article-test.cjs http://127.0.0.1:8876/
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function inspectArticles(page,url){
  await page.goto(url+'?view=grid#river/index');
  // Both sides use the first column of the same tile. Only the interior can have gaps.
  for(const file of ['dither.png','dither-small.png']){
    const continuous=await page.evaluate(async src=>{
      const tile=new Image();
      tile.src=src;
      await tile.decode();
      const canvas=document.createElement('canvas');
      canvas.width=1;
      canvas.height=tile.height;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(tile,0,0);
      const edge=ctx.getImageData(0,0,1,tile.height).data;
      return edge[3]===255&&edge.every((value,i)=>value===edge[i%4]);
    },url+'assets/koi-pond/'+file);
    assert.ok(continuous,file+' needs a solid, uniform outside column');
  }
  const slugs=await page.locator('.river-grid .river-thumb').evaluateAll(items=>items.map(item=>item.dataset.work));
  assert.ok(slugs.includes('agent-usage-stat')&&slugs.includes('swimming'));
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,640]]){
    await page.setViewportSize({width,height});
    let standard;
    for(const slug of slugs){
      await page.goto(url+'?view=grid#river/index/'+slug);
      await page.locator('article .article-end').waitFor();
      const result=await page.evaluate(async()=>{
        await new Promise(resolve=>requestAnimationFrame(resolve));
        await document.fonts.ready;
        const article=document.querySelector('.river-leaf>article');
        const box=element=>element.getBoundingClientRect();
        const mast=box(document.querySelector('.river-leaf .river-mast'));
        const credit=box(article.querySelector('.river-credit'));
        const title=article.querySelector('h2');
        const prose=article.querySelector(':scope>p:not(.article-lead)');
        const issues=[];
        const ovals=article.querySelectorAll('.nu-tools button:not([data-stage]),.nu-foot button,.mm-terms button');
        if(ovals.length){
          // ResizeObserver paints after layout, including controls revealed on mobile.
          const painted=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          await painted();
          const paths=()=>Array.from(ovals).filter(b=>box(b).width).map(b=>getComputedStyle(b,'::before').clipPath);
          const initial=paths();
          if(initial.some(d=>!d.startsWith('path('))||new Set(initial).size!==initial.length){
            issues.push('missing or repeated Freehand outline');
          }
          if(article.querySelector('.nu-chapters .freehand-oval'))issues.push('shaped a plain chapter link');
          const toggle=article.querySelector('.nu-grid .nu-tools > button,.mm-terms button:nth-child(2)');
          if(toggle){
            toggle.click();
            await painted();
            if(paths().some((d,i)=>d!==initial[i]))issues.push('outline changed on selection');
          }
        }
        const shaped=article.querySelectorAll('.river-credit .back,.pond-story .article-playback');
        let previous;
        for(const control of shaped){
          const contour=getComputedStyle(control,'::before').clipPath;
          if(!contour.startsWith('polygon(')||contour===previous)issues.push('missing or repeated control contour');
          previous=contour;
        }
        const directions=article.querySelectorAll('.motion-trial [data-start]');
        if(directions.length&&innerWidth<=650){
          for(const button of directions){
            if(box(button).height!==44||getComputedStyle(button,'::before').height!=='30px'){
              issues.push('compact direction label or tap area');
            }
            if(box(button).top!==box(directions[0]).top)issues.push('wrapped direction choices');
          }
        }
        for(const button of article.querySelectorAll('button.article-playback')){
          const icon=button.querySelector('svg[aria-hidden="true"]');
          const label=button.getAttribute('aria-label');
          const rect=box(button);
          if(!icon||!label||label!==button.title||button.textContent.trim())issues.push('playback label or icon missing');
          if(rect.width!==44||rect.height!==44)issues.push('playback button size changed for '+label);
          if(icon){
            const glyph=box(icon);
            if(Math.abs(glyph.left+glyph.width/2-rect.left-22)>.5||
               Math.abs(glyph.top+glyph.height/2-rect.top-22)>.5)issues.push('off-center playback icon for '+label);
          }
        }
        const tiles=article.querySelectorAll('.nu-tiles button');
        if(tiles.length){
          const framed=tile=>getComputedStyle(tile.firstElementChild).outlineStyle==='solid';
          for(const tile of [tiles[0],tiles[tiles.length-1]]){
            tile.click();
            if(!framed(tile)||[...tiles].filter(framed).length!==1)issues.push('wrong vignette framed');
          }
          tiles[tiles.length-1].click();
          if([...tiles].some(framed))issues.push('vignette frame left after deselection');
        }
        const pair=article.querySelector('.usage-pair');
        if(pair){
          const label=pair.querySelector('.figure-number');
          const live=pair.querySelector('figcaption [aria-live]');
          const before=live.textContent;
          pair.querySelector('.usage-switch button:last-child').click();
          if(!live.isConnected||before===live.textContent||!label?.isConnected)issues.push('broken caption update');
          pair.querySelector('.usage-switch button:first-child').click();
        }
        for(const caption of article.querySelectorAll('figcaption')){
          const number=caption.querySelector(':scope > .figure-number:first-child');
          const figure=caption.closest('figure');
          if(!number){issues.push('missing figure number on '+figure.className);continue}
          const taps=caption.querySelectorAll('.figure-tap');
          if(taps.length!==Number(figure.hasAttribute('data-interactive'))||
             (taps.length&&taps[0].parentNode!==number))issues.push('misplaced tap on '+figure.className);
          if(!box(number).width)continue;
          const rule=getComputedStyle(number,'::after');
          if(rule.borderRightStyle!=='solid'||rule.marginLeft!==getComputedStyle(number).marginRight){
            issues.push('uneven figure divider on '+figure.className);
          }
          const last=taps[0]||number.firstChild;
          const range=document.createRange();
          range.selectNode(last);
          const space=box(number).right-range.getBoundingClientRect().right;
          if(Math.abs(space-parseFloat(rule.marginLeft)-parseFloat(rule.borderRightWidth))>1){
            issues.push('extra space after figure marker on '+figure.className);
          }
        }
        for(const figure of article.querySelectorAll('.nu-hero,.nu-stack,.nu-sequence,.pond-crossing,.pond-navigation,.sky-flight,.usage-screen,.project-figure')){
          if(figure.querySelector('.figure-tap'))issues.push('marked passive media on '+figure.className);
        }
        for(const figure of article.querySelectorAll('.nu-rail,.nu-studio,.pond-gap,.pond-feed,.motion-live,.sky-sweep,.sign-live,.kr-search,.usage-pair')){
          if(!figure.querySelector('.figure-tap[aria-label="Interactive"]'))issues.push('unmarked demo on '+figure.className);
        }
        if(mast.bottom>credit.top||credit.bottom>box(title).top)issues.push('overlapping header');
        if(Math.abs(mast.left-credit.left)>1)issues.push('masthead misaligned');
        if(article.matches('.tangent')){
          if(!article.querySelector('.article-lead'))issues.push('missing opening');
          const emphasis=title.querySelector('em');
          if(emphasis&&getComputedStyle(emphasis).display!=='inline')issues.push('forced title break');
          const lineHeight=parseFloat(getComputedStyle(title).lineHeight);
          if(article.classList.contains('pond-story')&&innerWidth>=1280&&box(title).height>lineHeight+1){
            issues.push('unexpected desktop title wrap');
          }
          if(article.classList.contains('launcher-story')){
            const preview=article.querySelectorAll('.rwl-band>*,.rwl-read span,.rwl-run,.rwl-key span');
            if(preview.length!==12||[...preview].some(el=>!el.checkVisibility({visibilityProperty:true,opacityProperty:true}))){
              issues.push('incomplete launcher preview before playback');
            }
          }
          for(const heading of article.querySelectorAll(':scope>h3')){
            const number=getComputedStyle(heading,'::before');
            if(parseFloat(number.height)>parseFloat(number.lineHeight)+1)issues.push('stacked section number');
          }
          const frame=box(article.querySelector('.article-heading'));
          for(const img of article.querySelectorAll('img[src$="/current-portal.png"]')){
            const r=box(img);
            if(r.left!==frame.left||r.right!==frame.right||Math.abs(r.height-r.width*770/1265)>1||
               getComputedStyle(img).objectFit!=='cover'||getComputedStyle(img).objectPosition!=='0% 50%'){
              issues.push('original homepage crop or alignment');
            }
          }
          for(const callout of article.querySelectorAll(':scope>.article-lead,:scope>.pond-callout')){
            const type=getComputedStyle(callout);
            const rect=box(callout);
            if(rect.left!==frame.left||rect.right!==frame.right)issues.push('callout outside title frame');
            const gutter=parseFloat(type.paddingLeft);
            if(Math.abs(rect.left+gutter-box(prose).left)>1&&gutter>24){
              issues.push('callout text outside reading column');
            }
            if(type.color===getComputedStyle(prose).color||type.fontStyle!=='italic'){
              issues.push('missing callout typography on '+callout.className);
            }
            for(const pseudo of ['::before','::after']){
              const layer=getComputedStyle(callout,pseudo);
              if(!layer.backgroundImage.includes('/dither')||layer.imageRendering!=='pixelated'||
                 layer.animationName!=='none'||layer.pointerEvents!=='none'){
                issues.push('missing static pixel fade on '+pseudo);
              }
              if(layer[pseudo==='::before'?'left':'right']!=='0px'||parseFloat(layer.width)>=gutter){
                issues.push('misaligned callout fade on '+pseudo);
              }
            }
          }
        }
        // A figure can fit the page while a wrapper clips its artwork.
        for(const figure of article.querySelectorAll('figure')){
          const frame=box(figure);
          for(const media of figure.querySelectorAll('svg,img,video,canvas,iframe')){
            const rect=box(media);
            if(rect.width&&(rect.left<frame.left-1||rect.right>frame.right+1)){
              issues.push('artwork outside '+figure.className+': '+media.localName);
            }
          }
        }
        for(const item of article.querySelectorAll('h2,h3,p,figure,figcaption,button,video,canvas,summary,img,input,select,a')){
          const rect=box(item);
          if(rect.width && (rect.left < -1||rect.right > innerWidth+1))issues.push(item.tagName+'.'+item.className);
        }
        const style=getComputedStyle(prose);
        return {issues,frame:[mast.left,credit.top,credit.width,getComputedStyle(title).fontSize,
          box(prose).left,box(prose).width,style.fontFamily,style.fontSize,style.lineHeight]};
      });
      if(!standard)standard=result.frame;
      assert.ok(parseFloat(result.frame[3])<=68,'Desktop title exceeds 68px');
      if(result.issues.length)errors.push([width,slug,result.issues]);
      assert.deepEqual(result.frame,standard,width+'px '+slug);
    }
    console.log(slugs.length+' articles at '+width+'px');
  }
  await page.locator('.article-end [data-page=return]').click();
  await page.locator('.river-grid').waitFor();
  assert.deepEqual(errors,[]);
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    await page.route('https://**',route=>route.abort());
    const url=process.argv[2].replace(/\/?$/,'/');
    await inspectArticles(page,url);
  }finally{await browser.close()}
})();
