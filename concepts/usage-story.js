// Anonymized totals by local completion hour, in millions of tokens.
function mountUsageStory(leaf,credit,work){
  const study=usageStudy(usageSample);
  const third=study.days[3].map(bin=>bin.volume/1000);
  const thirteenth=study.days[13].map(bin=>bin.volume/1000);
  const longSession=study.days[3].map(bin=>bin.long/1000);
  const rest=third.map((value,hour)=>value-longSession[hour]);
  const picture=(file,phone,alt)=>`<picture>
    <source media="(max-width:600px)" srcset="${asset(work,phone+'.png')}">
    <img src="${asset(work,file+'.png')}" alt="${alt}">
  </picture>`;
  function trace(label,values,highlight=[]){
    return `<div class="usage-trace">
      <div class="usage-row"><b>${label}</b><span></span></div>
      <div class="usage-bars" aria-hidden="true">${values.map((v,i)=>`
        <div><i style="height:${(v-(highlight[i]||0))/1.1}%"></i><i style="height:${(highlight[i]||0)/1.1}%"></i></div>`).join('')}</div>
      <div class="usage-axis" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
    </div>`;
  }
  const days=study.days.flatMap((bins,d)=>{
    if(!bins.some(bin=>bin.volume))return [];
    const margin=study.totals[15]-bins[15].volume-(study.totals[16]-bins[16].volume);
    return [[study.date(d),bins,margin/1000]];
  });
  function peaks(){
    return `<figure class="usage-plate usage-peaks">
      <div class="usage-row"><small>Leave one date out</small><small>Lead in tokens</small></div>
      <div class="usage-winner">3 p.m. peak &nbsp; / &nbsp; 12 cases</div>
      <div class="usage-margins" role="img" aria-label="Each column omits one date. Twelve results favor 3 p.m. above the line. Ten favor 4 p.m. below it.">
        ${days.map(([date,,delta])=>`<div class="${delta<0?'usage-late':''}" style="--margin:${Math.abs(delta)/1.2}%">
          <i></i><span>${date.split(' ')[1]}</span></div>`).join('')}
      </div>
      <div class="usage-winner">4 p.m. peak &nbsp; / &nbsp; 10 cases</div>
      <div class="usage-omit"><label>Omit <select>${days.map(([date],i)=>`<option value="${i}">${date}</option>`).join('')}</select></label>
        <output aria-live="polite"></output></div>
      <figcaption>Each bar shows the difference between 3 and 4 p.m. with one date left out. Green means more tokens at 3 p.m. and rust means more at 4 p.m.</figcaption>
    </figure>`;
  }
  function mornings(){
    const dates=days.filter(([,row])=>row[4].volume);
    const volumes=dates.map(([,row])=>row[4].volume/1000);
    return `<figure class="usage-plate usage-mornings">
      <div class="usage-row"><small>Five mornings at four</small><small>Tokens</small></div>
      <div class="usage-night-group">
        ${dates.map(([date],i)=>`${i===3?'</div><div class="usage-night-group">':''}
          <div class="usage-night"><span>${date}</span><div><i style="width:${volumes[i]/volumes[2]*100}%"></i></div><span>${volumes[i].toFixed(2)}M</span></div>`).join('')}
      </div>
      <figcaption>All the tokens recorded between 4 and 5 a.m. on December 1, 2 and 3 came from one Project A session.</figcaption>
    </figure>`;
  }
  function waiting(){
    return `<figure class="usage-plate usage-wait">
      <div class="usage-row"><small>Time to reply</small><small>Illustration</small></div>
      <div class="usage-wait-track" role="img" aria-label="An illustrative request at 4 a.m. and two possible answers, at 4:05 a.m. or 8 a.m.">
        <div class="usage-wait-axis"><span>04</span><span>05</span><span>06</span><span>07</span><span>08</span></div>
        ${[['I answer at 4:05','5 min',5],['I answer at 8:00','4 hours',240]].map(([label,time,n])=>`
          <div class="usage-wait-line"><div style="width:${n/240*100}%"></div></div>
          <div class="usage-row"><span>${label}</span><span>${time}</span></div>`).join('')}
      </div>
      <figcaption>Two possible replies to the same request for a decision at 4 a.m.</figcaption>
    </figure>`;
  }
  function plates(label,views,wide=false){
    return `<figure class="usage-screen usage-views${wide?' usage-wide':''}">
      <div class="usage-switch" role="group" aria-label="${label}">
        ${views.map(([title])=>`<button type="button">${title}</button>`).join('')}
      </div>
      <div aria-live="polite">
        ${views.map(([,file,alt,caption],i)=>`<div ${i?'hidden':''}>
          ${picture(file,wide?file:'mobile-'+file,alt)}
          <figcaption>${caption}</figcaption>
        </div>`).join('')}
      </div>
    </figure>`;
  }
  leaf.insertAdjacentHTML('beforeend',`
    <article class="usage-story">
      ${credit}
      <h2 id="title">How to draw a working day</h2>
      <div class="by">Agent Usage Stat &nbsp; / &nbsp; Developed May–September 2026</div>
      <p class="usage-lede">I wanted to know <em>how</em> I worked with coding agents. The tools I found kept telling me <em>how much</em>.</p>
      <p><a href="https://ccusage.com/guide/">ccusage</a> could tell me how many tokens I’d used in a single conversation or over a whole month, and what they would have cost me at API rates. <a href="https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor">Claude Code Usage Monitor</a> could tell me how fast I was going through my allowance and when I was likely to run out.</p>
      <p>For a while I found it quite entertaining to compare that hypothetical bill with my monthly subscription fee. Going by the vendor’s own price list, I could get a rough idea of how heavily my usage was being subsidized.</p>
      <p>The trouble was that if I explained a job badly and the agent had to do the whole thing over again, my subscription looked like an even better deal. I’d have liked to know which jobs I kept having to explain twice. Then I could try giving better instructions and see whether it helped.</p>
      <p>In May I started making my own tracker. I used Chris Hutchinson’s <a href="https://github.com/chrishutchinson/claude-receipts">Claude Receipts</a> as a starting point. He’d hooked up a secondhand receipt printer to Claude Code. I kept my receipts on screen, with the project name at the top and the weather at the bottom. The next day I started a logbook, one row per session.</p>
      <p>The logbook didn’t have the conversations in it, so the question about instructions would have to wait. It did have timestamps. I’d been wondering whether I work later now that so much of my work can carry on without me.</p>
      <p>Say it’s eleven at night and I think I know how to fix a bug. If it’ll take me an hour to try it out, I’ll probably leave it till morning. But I can spare a minute to explain the idea to a coding agent. And if I’m ten minutes away from finding out whether I was right, I might as well wait.</p>
      <p>To get a sense of how often my evenings ran late, I drew four weeks of sessions from the logbook, starting November 30.</p>
      <figure class="usage-wide usage-explorer"></figure>
      <p>With a day in each column, I could read straight across the month at any hour I liked. At four in the morning I counted 18 days out of 28 with a session open.</p>
      <p>How late I appear to have worked depends in part on what I do the following morning. If I resume yesterday’s conversation after breakfast, the calendar draws a solid block through the hours I spent asleep. If I open a new chat to ask the very same question, the night stays blank.</p>
      <p>On Sunday, December 13, four sessions spanned 4 a.m. The first turn that day finished after eleven. So I went back through the log and counted just the mornings when an agent finished a turn between 4 and 5 a.m. I found five, three of them in a row.</p>
      <details class="usage-originals">
        <summary>Inside the app · The original month and week calendars</summary>
        ${plates('Color the December calendar by project or model',[
          ['By project','month-project','The December calendar colored by project.','Six conversations side by side in a single day get hard to read at this scale. I let each one take up the width of the day and blend the colors where they overlap.'],
          ['By model','month-model','The same dates colored by model family.','I changed models and projects around the same time. To isolate the effect of the model, I’d want to compare both on the same project.']
        ],true)}
        ${plates('Inspect the two weeks',[
          ['Dec 7–13','week-next','Four parallel session windows cross 4 a.m. on Sunday the 13th.','The week view separates overlapping sessions. Four were open at 4 a.m. on Sunday, December 13. None recorded a completed turn that hour.'],
          ['Nov 30–Dec 6','week-project','Three session windows cross 4 a.m. on Thursday the 3rd.','Three blocks cross 4 a.m. on Thursday. Only the gold one, Project A, recorded any tokens in that hour.']
        ],true)}
      </details>

      <h3>December 3 and 13</h3>
      <p>The last of the three was Thursday, December 3. By daily token count, that Thursday and Sunday the 13th were the two days most alike. They differed by 0.13%, about a pixel on a bar 800 pixels tall.</p>
      <figure class="usage-pair">
        <div class="usage-row"><small>Tokens by hour</small><small>Local time</small></div>
        ${trace('December 3',third,longSession)}
        ${trace('December 13',thirteenth)}
        <div class="usage-switch" role="group" aria-label="Include or remove the session shown in rust">
          <button type="button" aria-pressed="true">All sessions</button>
          <button type="button" aria-pressed="false">Remove one session</button>
        </div>
        <figcaption aria-live="polite"></figcaption>
      </figure>
      <p>On Thursday there was a turn in every hour of the day. The conversation I’ve marked in rust accounted for nearly half the tokens. Without it, nine hours of Thursday go blank.</p>

      <h3>Counting the same conversation three times</h3>
      <p>The conversation in rust started on Monday afternoon, November 30. I could follow it back through Wednesday and Tuesday, right across the row I’d been counting.</p>
      ${mornings()}
      <p>I’d counted the same job three times, once for each midnight it crossed. I went back to check the other two mornings, December 10 and 14. They shared a session too, this time on Project B. It accounted for all the tokens in that hour on the 10th and nearly two thirds on the 14th.</p>
      <p>That long conversation on Project A was also the largest of 31 sessions with turns at three in the afternoon. I could take the same job out of both hours and see how much of each pattern survived.</p>
      <figure class="usage-plate usage-survival"></figure>
      <p>At three, I still had 83% of the tokens, spread over the same 18 afternoons. At four in the morning, 97% of the tokens disappeared. Even if I widened the window to include everything from 2 to 9 a.m., that one conversation still accounted for 87% of it.</p>
      <p>Four in the morning was the hour most dependent on a single job. If I’d gone looking for anomalies by sorting the hours from busiest to quietest, it would have been eighteenth.</p>

      <h3>The busiest hour</h3>
      <p>By then I was fairly sure the afternoons were busy. I was less sure I could put an hour to it. In the Pattern view I built in August, I can lay the days over one another and see how closely each one follows the average.</p>
      ${plates('Stack the dates by hour or weekday',[
        ['By hour','clock','Daily traces of token volume cluster in the afternoon. A few traces rise above the mean before dawn.','Each fine line follows one of 22 recorded dates. The rust line is their mean. Eight readings above the scale sit on the top edge.'],
        ['By weekday','weekdays','Individual weeks connect dots from Monday to Sunday.','Each line follows a week. The short marks show the mean for each weekday. Grouping Saturday and Sunday together would hide the difference between them.']
      ])}
      <p>The little label at the bottom left says 15:00. Three o’clock beat four by 0.011%, a difference I can’t see in the drawing. I tried leaving out one day at a time. In ten of the 22 versions the label would have read 16:00.</p>
      ${peaks()}

      <h3>A change of project</h3>
      <p>Even a fairly large shift in that label could have a perfectly ordinary explanation. I might have finished one project and moved on to the next.</p>
      <figure class="usage-screen">
        ${picture('projects','mobile-projects','Project C peaks at noon and Project F peaks at eleven at night.')}
        <figcaption>Projects C and F each account for about 8% of my usage. C, in rose, peaks at noon. F, in green, peaks at 11 p.m.</figcaption>
      </figure>
      <p>On C, only 9% of the tokens fell between six in the evening and six in the morning. On F it was 74%. I wondered what my day would look like if these were my only two projects and I gave F a larger share of the same total.</p>
      <figure class="usage-plate usage-mixture"></figure>
      <p>When F goes from 60% to 61% of the total, my busiest hour jumps from noon to eleven at night. The overnight share still reads 48% (it went from 47.7% to 48.3%). The two tallest bars were almost level. A little more work on F was enough to reverse their order, even though I’d kept exactly the same hours on each project.</p>

      <h3>My end of the conversation</h3>
      <p>The comparison I made for Project A is now part of Agent Usage Stat. When an hour catches my eye, I can see which session accounted for the most tokens, the project it belonged to and the dates to look up.</p>
      <figure class="usage-screen usage-compare">
        <div class="usage-switch" role="group" aria-label="Compare the same session at two hours">
          <button type="button">4 a.m.</button>
          <button type="button">3 p.m.</button>
        </div>
        <div aria-live="polite">
          <div>
            ${picture('hour-4','mobile-4','At 4 a.m. one session contributed 97 percent of the tokens across five dates.')}
            <figcaption>The app looks up the largest session for each hour. The dial earlier in the piece follows the same session through all 24 hours.</figcaption>
          </div>
          <div hidden>
            ${picture('hour-15','mobile-15','At 3 p.m. the same session contributed 17 percent.')}
            <figcaption>At 3 p.m. the largest session accounted for 17% of the tokens. All 18 afternoons still had activity without it.</figcaption>
          </div>
        </div>
      </figure>
      <p>That narrows it down to a conversation I can go back and read. I still can’t tell you from the calendar whether I was awake at four on Sunday. The times I’d like to add next are when the agent stops to ask me something and when I answer.</p>
      ${waiting()}
      <p>If I reply at eight, I may well have slept through the four hours the agent spent waiting. I’d go back and read the question I answered at 4:05. If I’ve answered it several nights running, I’d put the answer in my instructions and see whether I still get asked.</p>
      <p>Even then I’d miss the case of the bug at eleven. I could sit there till midnight waiting to see if my fix worked, without the agent ever asking me a thing.</p>
      <footer class="usage-source">
        <small>About the figures</small>
        <p>November 30 to December 27, 2026, local time. The sample covers 110 sessions, with no records for December 16–21. I grouped tokens, including cached input, by the hour each turn finished. The calendar clips sessions to the four weeks and rounds their boundaries outward to quarter hours. The figures use project aliases and rounded values.</p>
        <p><a href="${work.url}">Source code ${arrow}</a></p>
      </footer>
      ${related(work)}
    </article>`);

  mountUsageCalendar(leaf.querySelector('.usage-explorer'),study);
  mountUsageClock(leaf.querySelector('.usage-survival'),study);
  mountProjectMix(leaf.querySelector('.usage-mixture'),study);

  const pair=leaf.querySelector('.usage-pair');
  function switchView(figure,draw){
    const buttons=[...figure.querySelectorAll('.usage-switch button')];
    function choose(index){
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
      draw(index);
    }
    buttons.forEach((button,i)=>button.onclick=()=>choose(i));
    choose(0);
  }
  switchView(pair,removed=>{
    pair.classList.toggle('without',Boolean(removed));
    const rows=pair.querySelectorAll('.usage-trace .usage-row span');
    [removed?rest:third,thirteenth].forEach((values,i)=>{
      const volume=values.reduce((a,b)=>a+b,0);
      rows[i].textContent=`${volume.toFixed(1)}M · ${values.filter(v=>v>0).length} hours`;
    });
    pair.querySelector('figcaption').textContent=removed
      ? 'Without that session, December 13 has almost twice the volume of December 3.'
      : 'The rust bars show one session. Both days use the same scale. An hour counts if a turn finished in it.';
  });
  for(const figure of leaf.querySelectorAll('.usage-views,.usage-compare')){
    switchView(figure,index=>{
      [...figure.querySelector('[aria-live]').children].forEach((panel,i)=>panel.hidden=i!==index);
    });
  }
  const viewer=document.createElement('dialog');
  viewer.className='usage-zoom';
  viewer.setAttribute('aria-label','Enlarged chart');
  viewer.innerHTML='<button type="button">Close</button><div></div>';
  leaf.querySelector('.usage-story').append(viewer);
  viewer.querySelector('button').onclick=()=>viewer.close();
  viewer.onclick=event=>{if(event.target===viewer)viewer.close()};
  for(const picture of leaf.querySelectorAll('.usage-screen picture')){
    const image=picture.querySelector('img');
    const zoom=document.createElement('button');
    zoom.type='button';
    zoom.className='usage-enlarge';
    zoom.setAttribute('aria-label','Enlarge chart. '+image.alt);
    picture.replaceWith(zoom);
    zoom.append(picture);
    zoom.onclick=()=>{
      const large=image.cloneNode();
      const frame=viewer.querySelector('div');
      frame.replaceChildren(large);
      viewer.showModal();
      frame.scrollLeft=0;
      frame.scrollTop=0;
    };
  }
  const peak=leaf.querySelector('.usage-peaks');
  const omit=peak.querySelector('select');
  function updatePeak(){
    const index=Number(omit.value);
    const delta=days[index][2];
    const amount=Math.abs(delta);
    const lead=amount<1?Math.round(amount*1000)+'K':amount.toFixed(2)+'M';
    peak.querySelector('output').textContent=`${delta>0?'3':'4'} p.m. leads by ${lead}`;
    [...peak.querySelector('.usage-margins').children].forEach((mark,i)=>mark.classList.toggle('selected',i===index));
  }
  omit.value='3';
  omit.onchange=updatePeak;
  updatePeak();
}
