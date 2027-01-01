// Day zero is Nov 30. The article never reads a live ledger or the viewer’s time zone.
function usageStudy(rows){
  const hours=Array.from({length:24},(_,i)=>i);
  const dates=Array.from({length:28},(_,i)=>i);
  const date=d=>d?'Dec '+d:'Nov 30';
  const clock=h=>String(h).padStart(2,'0')+':00';
  const sum=values=>values.reduce((s,n)=>s+n,0);
  const volume=n=>n>=1000?(n/1000).toFixed(n>=100000?1:2)+'M':n+'K';
  const sessions=rows.map(([project,model,start,end,pairs])=>({
    project,model,start,end,bins:new Map(pairs),
    hours:hours.map(h=>sum(pairs.filter(([t])=>t%24===h).map(([,v])=>v)))
  }));
  const leader=h=>sessions.reduce((a,b)=>a.hours[h]>=b.hours[h]?a:b);
  const long=leader(4);
  const days=dates.map(day=>hours.map(h=>{
    const t=day*24+h;
    const spans=sessions.filter(s=>s.start<4*(t+1)&&s.end>4*t);
    const turns=spans.filter(s=>s.bins.has(t));
    return {spans,turns,volume:sum(turns.map(s=>s.bins.get(t))),long:long.bins.get(t)||0};
  }));
  const totals=hours.map(h=>sum(days.map(day=>day[h].volume)));
  return {hours,dates,date,clock,sum,volume,sessions,days,long,leader,totals};
}

function mountUsageCalendar(figure,study){
  const {dates,date,clock,days,sessions,long,volume}=study;
  const colors={A:'#efb761',B:'#88b7db',C:'#e298b9',F:'#7bc8a0',Other:'#bfbec0',Opus:'#baa5ea',Fable:'#ed986b',GPT:'#e598bc'};
  const modes=['Session spans','Turns finished','Remove the long session'];
  const names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const group=(id,labels,title)=>`<div class="uc-group" data-set="${id}" role="group" aria-label="${title}">${labels.map((label,i)=>`<button type="button" data-index="${i}">${label}</button>`).join('')}</div>`;
  figure.innerHTML=`
    <div class="uc-page">
      <div class="uc-tools">
        <div class="uc-dates"><button type="button" data-step="-1" aria-label="Previous week">‹</button><b></b><button type="button" data-step="1" aria-label="Next week">›</button></div>
        ${group('scale',['Four weeks','Week'],'Calendar scale')}
        ${group('color',['Project','Model'],'Color sessions by')}
      </div>
      <div class="uc-key"></div>
      <div class="uc-field">
        <div class="uc-days"></div>
        <div class="uc-axis" aria-hidden="true">${[0,3,6,9,12,15,18,21,24].map(h=>`<span style="top:${h/24*100}%">${String(h).padStart(2,'0')}</span>`).join('')}</div>
        <div class="uc-plot" role="slider" tabindex="0" aria-label="Inspect an hour. Use up and down for time, left and right for the date." aria-valuemin="0" aria-valuemax="23" aria-orientation="vertical">
          <div class="uc-columns"></div><div class="uc-cursor"><b></b></div><div class="uc-highlight"></div>
        </div>
      </div>
      <div class="uc-footer">
        <div class="uc-status"><strong></strong><div><span class="uc-readout"></span><div class="uc-detail"></div></div></div>
        ${group('mode',modes,'What counts as activity?')}
      </div>
      <div class="uc-jump"><span>Explore</span><button type="button" data-jump="13,4">Sun 13 · 04:00</button><button type="button" data-jump="3,4">Thu 3 · 04:00</button><button type="button" data-jump="3,15">Thu 3 · 15:00</button>
        <button type="button" class="uc-follow" aria-pressed="false">Trace the long session</button></div>
    </div>
    <figcaption>At 04:00 in the four-week view, each dot marks a morning. Choose <em>Turns finished</em> to count mornings with a completed turn, then <em>Remove the long session</em> to see which dates remain. Click or tap any hour to select it.</figcaption>`;
  const find=selector=>figure.querySelector(selector);
  const state={day:13,hour:4,mode:0,scale:0,color:0};
  const plot=find('.uc-plot');
  const highlight=find('.uc-highlight');
  const columns=find('.uc-columns');
  const key=s=>state.color?s.model:s.project;
  const displayed=()=>state.scale?dates.slice(Math.floor(state.day/7)*7,Math.floor(state.day/7)*7+7):dates;
  const active=bin=>state.mode===0?bin.spans:state.mode===1?bin.turns:bin.turns.filter(s=>s!==long);

  // Split each group of overlapping intervals into equal-width lanes.
  function lanes(day){
    const offset=day*96;
    const items=sessions.filter(s=>s.start<offset+96&&s.end>offset).map(s=>({
      s,from:Math.max(0,s.start-offset),to:Math.min(96,s.end-offset),left:0,width:100
    }));
    if(!state.scale)return items;
    let cluster=[],ends=[];
    function finish(){
      for(const item of cluster){
        item.width=100/ends.length;
        item.left=item.lane*item.width;
      }
      cluster=[];
      ends=[];
    }
    for(const item of items){
      // Turns occupy a full hour, so even back-to-back sessions sharing
      // an hour need distinct lanes in the two completion views.
      const from=state.mode?Math.floor(item.from/4)*4:item.from;
      if(ends.every(end=>end<=from))finish();
      const free=ends.findIndex(end=>end<=from);
      item.lane=free===-1?ends.length:free;
      ends[item.lane]=item.to;
      cluster.push(item);
    }
    finish();
    return items;
  }
  function column(day){
    const blocks=lanes(day).map(({s,from,to,left,width})=>{
      const bands=[];
      if(!state.mode)bands.push([from,to,1]);
      else if(state.mode===1||s!==long){
        for(const [time,n] of s.bins){
          if(Math.floor(time/24)!==day)continue;
          const start=(time%24)*4;
          bands.push([start,start+4,.22+.78*Math.min(1,Math.sqrt(n/50000))]);
        }
      }
      return bands.map(([a,b,intensity])=>`<i class="${s===long?'uc-long':''}" style="--color:${colors[key(s)]};--strength:${intensity};top:${100*a/96}%;height:${100*(b-a)/96}%;left:${left}%;width:${width}%"></i>`).join('');
    }).join('');
    return `<div class="uc-day${day%7===0?' uc-monday':''}">${blocks}<span></span></div>`;
  }
  function draw(){
    const visible=displayed();
    figure.classList.toggle('uc-week',!!state.scale);
    figure.classList.toggle('uc-turns',!!state.mode);
    find('.uc-dates b').textContent=date(visible[0])+' – '+date(visible.at(-1));
    figure.querySelectorAll('[data-step]').forEach(button=>{
      button.hidden=!state.scale;
      button.disabled=dates[state.day+Number(button.dataset.step)*7]===undefined;
    });
    figure.querySelectorAll('[data-set]').forEach(group=>{
      [...group.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===state[group.dataset.set])));
    });
    find('.uc-key').innerHTML=(state.color?['Opus','Fable','GPT']:['A','B','C','F','Other']).map(k=>`<span style="--color:${colors[k]}">${k.length===1?'Project ':''}${k}</span>`).join('');
    find('.uc-days').innerHTML=visible.map(d=>`<span><small>${state.scale?names[d%7]:names[d%7][0]}</small>${d||30}</span>`).join('');
    columns.innerHTML=visible.map(column).join('');
    inspect(state.day,state.hour);
  }
  function inspect(day,hour){
    const oldWeek=Math.floor(state.day/7);
    state.day=Math.max(0,Math.min(27,day));
    state.hour=Math.max(0,Math.min(23,hour));
    if(state.scale&&Math.floor(state.day/7)!==oldWeek)return draw();
    const visible=displayed();
    const h=state.hour,d=state.day;
    const daysShown=visible.map(i=>active(days[i][h]));
    const count=daysShown.filter(list=>list.length).length;
    const selected=daysShown[visible.indexOf(d)];
    const bin=days[d][h];
    const value=bin.volume-(state.mode===2?bin.long:0);
    plot.style.setProperty('--at',100*h/24+'%');
    highlight.style.left=100*visible.indexOf(d)/visible.length+'%';
    highlight.style.width=100/visible.length+'%';
    find('.uc-cursor b').textContent=String(h).padStart(2,'0');
    const headers=find('.uc-days').children;
    [...columns.children].forEach((cell,i)=>{
      cell.classList.toggle('uc-hit',daysShown[i].length>0);
      headers[i].classList.toggle('uc-chosen',visible[i]===d);
      headers[i].classList.toggle('uc-marked',daysShown[i].length>0);
    });
    const title=names[d%7]+' '+date(d)+' · '+clock(h);
    const description=`${selected.length} session${selected.length===1?'':'s'} ${state.mode===0?'open':'with turns'}`;
    const total=value?volume(value)+' tokens':'0 tokens';
    find('.uc-status strong').textContent=count;
    find('.uc-readout').textContent='of '+visible.length+' dates at '+clock(h);
    find('.uc-detail').textContent=names[d%7]+' '+date(d)+' · '+description+' · '+total;
    plot.setAttribute('aria-valuenow',h);
    plot.setAttribute('aria-valuetext',title+', '+description+', '+total+', '+count+' dates');
  }
  function point(e){
    const box=plot.getBoundingClientRect(),visible=displayed();
    const x=Math.max(0,Math.min(visible.length-1,Math.floor((e.clientX-box.left)/box.width*visible.length)));
    const h=Math.floor((e.clientY-box.top)/box.height*24);
    if(state.day!==visible[x]||state.hour!==h)inspect(visible[x],h);
  }
  let pinned;
  plot.onpointermove=e=>{
    if(e.pointerType!=='mouse')return;
    pinned??=[state.day,state.hour];
    point(e);
  };
  plot.onpointerleave=()=>{
    if(pinned)inspect(...pinned);
    pinned=null;
  };
  plot.onclick=e=>{point(e);pinned=null};
  plot.onkeydown=e=>{
    const arrows={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(!Object.hasOwn(arrows,e.key))return;
    e.preventDefault();
    pinned=null;
    const [d,h]=arrows[e.key];
    inspect(state.day+d,state.hour+h);
  };
  figure.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.classList.contains('uc-follow')){
      const trace=figure.classList.toggle('uc-tracing');
      button.setAttribute('aria-pressed',String(trace));
      if(trace){
        state.day=3;
        state.hour=4;
        state.mode=1;
        state.scale=1;
      }
    }else if(!button.closest('[data-set=color]')){
      figure.classList.remove('uc-tracing');
      find('.uc-follow').setAttribute('aria-pressed','false');
    }
    const {step,index,jump}=button.dataset;
    if(jump)[state.day,state.hour]=jump.split(',').map(Number);
    else if(step)state.day+=Number(step)*7;
    else if(index!==undefined)state[button.parentNode.dataset.set]=Number(index);
    draw();
  };
  draw();
}

// The radius measures token volume or share. The inside of each spoke is
// the part left after removing the same session, even where it ranks second.
function mountUsageClock(figure,study){
  const {hours,days,totals,long,clock,volume}=study;
  figure.innerHTML=`
    <div class="usage-row"><small>One session across the clock</small><small>24 hours</small></div>
    <div class="uc-dial-layout">
      <svg viewBox="-180 -180 360 360" class="uc-dial" tabindex="0" role="slider" aria-label="Select an hour on the clock" aria-valuemin="0" aria-valuemax="23"></svg>
      <div class="uc-verdict">
        <div class="usage-switch" role="group" aria-label="Scale the spokes">
          <button type="button">Share</button><button type="button">Volume</button>
        </div>
        <div class="uc-reading" aria-live="polite"></div>
        <div class="uc-presets"><button type="button" value="4">04:00</button><button type="button" value="15">15:00</button></div>
      </div>
    </div>
    <figcaption>Rust shows the same Project A session at every hour. Green shows all other sessions. Select an hour on the dial or use the arrow keys.</figcaption>`;
  let hour=4,absolute=false;
  const dial=figure.querySelector('.uc-dial');
  const scale=[...figure.querySelectorAll('.usage-switch button')];
  const presets=[...figure.querySelectorAll('.uc-presets button')];
  function draw(){
    scale.forEach((button,i)=>button.setAttribute('aria-pressed',String(absolute===Boolean(i))));
    const point=(r,degrees)=>{
      const angle=degrees*Math.PI/180;
      return [r*Math.sin(angle),-r*Math.cos(angle)].map(n=>n.toFixed(2)).join(' ');
    };
    const wedge=(r,s)=>`M${point(r,-6.6)} L${point(s,-6.6)} A${s} ${s} 0 0 1 ${point(s,6.6)} L${point(r,6.6)} A${r} ${r} 0 0 0 ${point(r,-6.6)}Z`;
    dial.innerHTML=Array.from({length:120},(_,i)=>`<path class="uc-tick" d="M${point(i%5?146:144,i*3)} L${point(149,i*3)}"/>`).join('')+
      hours.map(h=>{
        const max=absolute?Math.max(...totals):totals[h];
        const end=68+73*totals[h]/max;
        const left=end-73*long.hours[h]/max;
        return `<g transform="rotate(${h*15})">
          <path fill="#e5e2d9" d="${wedge(68,141)}"/>
          <path class="uc-other" d="${wedge(68,left)}"/>
          <path class="uc-one" d="${wedge(left,end)}"/>
          <circle cy="-60" r="2.6"/>
          <text y="-163" transform="rotate(${-h*15} 0 -163)">${String(h).padStart(2,'0')}</text>
        </g>`;
      }).join('')+'<text y="-8" class="uc-time"></text><text y="16" class="uc-unit">LOCAL TIME</text>';
    inspect(hour);
  }
  function inspect(h){
    hour=(h+24)%24;
    const share=Math.round(long.hours[hour]/totals[hour]*100);
    const active=days.filter(day=>day[hour].volume);
    const survivors=active.filter(day=>day[hour].volume>day[hour].long);
    const keep=totals[hour]-long.hours[hour];
    dial.setAttribute('aria-valuenow',hour);
    dial.setAttribute('aria-valuetext',clock(hour)+', '+share+'% from the long session');
    dial.querySelector('.uc-time').textContent=clock(hour);
    dial.querySelectorAll('g').forEach((g,i)=>g.classList.toggle('uc-current',hour===i));
    presets.forEach(button=>button.setAttribute('aria-pressed',String(+button.value===hour)));
    figure.querySelector('.uc-reading').innerHTML=`<strong>${share}%</strong> of this hour’s tokens came from one session.
      <div><b>${volume(keep)}</b> of ${volume(totals[hour])} tokens remain on <b>${survivors.length} of ${active.length}</b> dates.</div>`;
  }
  function point(e){
    const r=dial.getBoundingClientRect();
    const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    if(Math.hypot(x,y)<r.width*.15)return;
    const h=Math.round(Math.atan2(x,-y)*12/Math.PI);
    if((h+24)%24!==hour)inspect(h);
  }
  dial.onclick=point;
  dial.onpointermove=e=>{if(e.pointerType==='mouse')point(e)};
  dial.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    inspect(hour+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1));
  };
  presets.forEach(button=>button.onclick=()=>inspect(+button.value));
  scale.forEach((button,i)=>button.onclick=()=>{absolute=Boolean(i);draw()});
  draw();
}

function mountProjectMix(figure,study){
  const {sessions,hours,sum,clock}=study;
  function profile(project){
    const group=sessions.filter(s=>s.project===project);
    const values=hours.map(h=>sum(group.map(s=>s.hours[h])));
    return values.map(v=>v/sum(values));
  }
  const c=profile('C'),f=profile('F');
  figure.innerHTML=`
    <div class="usage-row"><small>Change the project mix</small><small>Simulation</small></div>
    <div class="uc-balance"><output></output><span></span></div>
    <div class="uc-mix-bars" aria-hidden="true">${hours.map(h=>`<div><i></i><i></i><span>${h%3===0?String(h).padStart(2,'0'):''}</span></div>`).join('')}</div>
    <div class="uc-mix-key"><span></span><span></span></div>
    <input aria-label="Project F share of the two projects" type="range" min="0" max="100" value="50">
    <figcaption>The total stays fixed. Set Project F to 60%, then move it up one percentage point.</figcaption>`;
  const slider=figure.querySelector('input');
  const maximum=Math.max(...c,...f);
  function draw(){
    const weight=Number(slider.value)/100;
    const combined=c.map((v,h)=>v*(1-weight)+f[h]*weight);
    const peak=combined.indexOf(Math.max(...combined));
    const night=Math.round(100*sum(combined.filter((v,h)=>h>=18||h<6)));
    figure.querySelector('.uc-balance output').textContent=clock(peak)+' peak';
    figure.querySelector('.uc-balance span').textContent=night+'% from 6 p.m. to 6 a.m.';
    figure.querySelectorAll('.uc-mix-bars div').forEach((bar,h)=>{
      bar.children[0].style.height=100*c[h]*(1-weight)/maximum+'%';
      bar.children[1].style.height=100*f[h]*weight/maximum+'%';
      bar.classList.toggle('uc-max',h===peak);
    });
    const [first,second]=figure.querySelectorAll('.uc-mix-key span');
    first.textContent='Project C · '+(100-slider.value)+'%';
    second.textContent='Project F · '+slider.value+'%';
    slider.setAttribute('aria-valuetext',second.textContent+', '+clock(peak)+' peak, '+night+'% overnight');
  }
  slider.oninput=draw;
  draw();
}
