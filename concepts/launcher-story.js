function mountLauncherStory(article,work){
  const source=work.url+'/blob/c1961496f7cd42f0889b748b4a1d661de2147ee4/';
  const core=source+'src/RhinoWorktreeLauncher.Core/';
  const decisions=source+'docs/adr/';
  article.classList.add('launcher-story');
  article.insertAdjacentHTML('beforeend',`
    <p class="article-lead">Two copies of Rhino look up the same plug-in in the same Windows registry. What matters is <em>when</em> they look.</p>

    <p>Suppose I usually run Panelizer v1.4 from the main branch. I’ve built two new versions in separate Git worktrees. I want to open v1.5 from Worktree 1 in one Rhino window and v1.6 from Worktree 2 in another. If I just open Rhino twice, both windows get v1.4.</p>
    <p>In an early version of my launcher I registered the plug-in in Windows and also passed the file to Rhino on the command line. Rhino said <a href="${decisions}0012-load-the-selected-plugin-through-one-registration.md">“ID already in use.”</a> I was competing with myself.</p>
    <p>That ID was the clue. All three versions share it. At startup, Rhino looks up the ID in the <a href="https://developer.rhino3d.com/guides/rhinocommon/registering-plugins-windows/">Windows registry</a> and reads the path to the plug-in file. What if I changed the path between the two lookups?</p>
    <p>Rhino Worktree Launcher writes the path to v1.5, starts Rhino A and waits for it to load the file. Then it puts the original path back. It repeats the sequence for v1.6 while A is still running.</p>

    <figure class="rwl-figure rwl-time" data-interactive>
      <figcaption><i>Fig. 1</i><span>Two launches</span>
        <button type="button" class="rwl-play">Play</button>
      </figcaption>
      <div class="rwl-options" role="group" aria-label="Compare startup methods">
        <button type="button" data-mode="ordinary">Ordinary startup</button>
        <button type="button" data-mode="launcher">With launcher</button>
      </div>
      <div class="rwl-key" aria-label="Source of each Panelizer build" role="group">
        <span data-build="v1.4"><b>v1.4</b> Main branch</span>
        <span data-build="v1.5"><b>v1.5</b> Worktree 1</span>
        <span data-build="v1.6"><b>v1.6</b> Worktree 2</span>
      </div>
      <div class="rwl-reg">
        <span>File path in the Windows registry</span>
        <code></code>
      </div>
      <div class="rwl-clock">
        <div class="rwl-axis" aria-hidden="true">
          <div>Registry</div><div>Rhino A</div><div>Rhino B</div>
        </div>
        <div class="rwl-plot" role="img">
          <div class="rwl-lines"></div>
          <div class="rwl-cursor"></div>
        </div>
        <span class="rwl-time-label">Time</span>
        <input type="range" min="0" max="10" value="0" step="any" aria-label="Scrub through the two launches">
      </div>
      <div class="rwl-narration" role="status" aria-atomic="true"></div>
    </figure>

    <p>Watch the second lookup. Rhino B reads the path to v1.6. By then Rhino A already has v1.5 in memory. Changing the registry has no effect on the file A loaded.</p>

    <h3>When can I put it back?</h3>
    <p>Suppose I put the old path back as soon as <code>Rhino.exe</code> starts. The process could be alive and still have the lookup ahead of it. If I wait until Rhino closes, I’ve lost the whole point of running the builds side by side.</p>
    <p>The launcher saves the original registration, writes the selected file’s path and has a separate process check that the change is visible. Only then does it start Rhino.</p>
    <p>I don’t need to catch the instant Rhino reads the registry. I can ask Windows which files <a href="${core}FileUse.cs#L22-L48">that particular process has mapped into memory</a>. As soon as I see the exact plug-in file I picked, I can <a href="${core}LaunchExecutorEngine.cs#L76-L103">put the old path back</a> and start the next copy of Rhino.</p>
    <p>There was one more surprise. In a test, Rhino <a href="${decisions}0015-mutate-registrations-only-from-an-interactive-launch-executor.md">wrote the test path back</a> after I’d restored the original. A small helper now checks again when Rhino exits. Otherwise tomorrow’s ordinary double-click could pick up yesterday’s experiment.</p>

    <h3>Which build is the default?</h3>
    <p>In the window below, <code>main</code> is the primary checkout and I’ve selected <code>cutting-list</code>. If I open Rhino from the Start menu, which build do I get?</p>

    <figure class="rwl-desktop">
      <a href="${asset(work)}" aria-label="Open the full-size launcher screenshot">
        <img src="${asset(work)}" width="1080" height="1500" loading="lazy"
          alt="Rhino Worktree Launcher marks main as PRIMARY and auto-numbering as DEFAULT. The selected cutting-list row offers Set default.">
      </a>
      <figcaption>Rhino Worktree Launcher v1.3.0 with an example project and fictional worktrees.</figcaption>
    </figure>

    <p>The second row, <code>auto-numbering</code>. That’s where the Windows registry points.</p>
    <p>Each row is a <a href="https://git-scm.com/docs/git-worktree">Git worktree</a>, a separate folder where I can work on a branch without disturbing the others. In <em>Config</em> I choose the plug-in project, solution and build configuration once. <em>Build &amp; Launch</em> builds the selected worktree and asks MSBuild for <a href="${core}BuildCoordinator.cs#L209-L246">the path to the plug-in</a>.</p>
    <p>That lets me try <code>cutting-list</code> for one session. If I like it, I can close that session and click <a href="${source}src/RhinoWorktreeLauncher/MainWindow.xaml.cs#L872-L906"><em>Set default</em></a> on the same row. The next time I open Rhino from the Start menu, I’ll get <code>cutting-list</code>.</p>
    <p>I got this wrong in an early version. I put <code>DEFAULT</code> on Git’s <a href="${work.url}/blob/68f64f382af4328f15475ee9ed2dd70bf26aefe2/src/RhinoWorktreeLauncher/MainWindow.xaml#L723-L724">primary checkout</a>. On my own machine, Rhino was <a href="${decisions}0016-switch-the-standing-registration-through-the-launch-executor.md">loading a different worktree</a>. I’d built a tool around the fact that Rhino follows the registry, then asked Git to tell me what Rhino would load.</p>
    <p>That’s why there are two labels. Git tells me where to put <code>PRIMARY</code>. The registry tells me where to put <code>DEFAULT</code>.</p>

    <section class="article-notes">
      <h4>Rhino Worktree Launcher</h4>
      <p>The timeline illustrates a plug-in that loads when Rhino 8 starts on Windows. The version numbers stand for <a href="${core}PluginNamespaceLease.cs#L263-L266">file paths</a> in the example project.</p>
      <p><a href="${work.url}">Source and setup</a> · <a href="${decisions}0014-displace-one-plugin-namespace-through-one-journaled-lease.md">Saving and restoring the registration</a> · <a href="${core}BuildProfileDiscovery.cs#L19-L67">Worktree checks</a></p>
    </section>
    ${related(work)}`);
  return bindLauncherTimeline(article.querySelector('.rwl-time'));
}

function launcherPath(version){
  return `C:\\Builds\\${version}\\Panelizer.rhp`;
}

function bindLauncherTimeline(figure){
  const modes=figure.querySelectorAll('[data-mode]');
  const plot=figure.querySelector('.rwl-plot');
  const slider=figure.querySelector('input');
  const path=figure.querySelector('.rwl-reg code');
  const caption=figure.querySelector('.rwl-narration');
  const end=Number(slider.max);
  const play=figure.querySelector('.rwl-play');
  const duration=18000;
  let frame=null,observer;
  let mode='launcher';

  function choose(selected){
    mode=selected;
    for(const button of modes)button.setAttribute('aria-pressed',button.dataset.mode===mode);
    const normal=mode==='ordinary';
    const a=normal?'v1.4':'v1.5',b=normal?'v1.4':'v1.6';
    plot.setAttribute('aria-label',normal
      ?'Both copies of Rhino read the same path and load Panelizer v1.4.'
      :'The launcher temporarily registers v1.5 for Rhino A, then v1.6 for Rhino B. It restores v1.4 after each launch. A keeps v1.5 and B keeps v1.6.');
    plot.querySelector('.rwl-lines').innerHTML=`
      <div class="rwl-band">${normal?'v1.4':`
        <span>v1.4</span><b data-at="1" data-build="${a}">${a}</b>
        <span data-at="4">v1.4</span><b data-at="6" data-build="${b}">${b}</b>
        <span data-at="9">v1.4</span>`}</div>
      <div class="rwl-run rwl-a" data-at="3" data-build="${a}">${a}</div>
      <div class="rwl-run rwl-b" data-at="8" data-build="${b}">${b}</div>
      <div class="rwl-read rwl-a" data-at="2" data-build="${a}"><span>A reads</span></div>
      <div class="rwl-read rwl-b" data-at="7" data-build="${b}"><span>B reads</span></div>`;
    show(slider.valueAsNumber,true);
  }

  function show(time,refresh=false){
    slider.valueAsNumber=time;
    plot.style.setProperty('--time',time);
    const step=Math.floor(time);
    // Only the playhead and drawing move between events. Keep live announcements discrete.
    if(!refresh && plot.dataset.step===String(step))return;
    const [version,title,detail]=launcherSteps[mode][step];
    path.textContent=launcherPath(version);
    path.dataset.build=version;
    plot.dataset.build=version;
    plot.dataset.step=step;
    for(const item of plot.querySelectorAll('[data-at]')){
      item.classList.toggle('rwl-pending',Number(item.dataset.at)>step);
    }
    slider.setAttribute('aria-valuetext',`${step+1} of 11. ${title}. ${detail}`);
    caption.innerHTML=`<strong>${title}</strong> ${detail}`;
  }

  function updatePlayback(){
    play.textContent=frame!==null?'Pause':slider.valueAsNumber===end?'Replay':'Play';
    play.classList.toggle('rwl-playing',frame!==null);
  }

  function pause(){
    if(frame!==null)cancelAnimationFrame(frame);
    frame=null;
    observer?.disconnect();
    updatePlayback();
  }

  function start(){
    if(frame!==null)return;
    observer?.disconnect();
    if(slider.valueAsNumber===end)show(0);
    const offset=slider.valueAsNumber;
    const started=performance.now();
    function advance(now){
      const time=Math.min(end,offset+Math.max(0,now-started)*end/duration);
      show(time);
      if(time===end)pause();
      else frame=requestAnimationFrame(advance);
    }
    frame=requestAnimationFrame(advance);
    updatePlayback();
  }

  slider.oninput=()=>{pause();show(slider.valueAsNumber)};
  slider.onkeydown=event=>{
    const key=event.key;
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(key))return;
    event.preventDefault();
    pause();
    const time=slider.valueAsNumber;
    show(key==='ArrowLeft'||key==='ArrowDown'
      ?Math.max(0,Math.ceil(time)-1):Math.min(end,Math.floor(time)+1));
    updatePlayback();
  };
  play.onclick=()=>frame!==null?pause():start();
  for(const button of modes)button.onclick=()=>{
    pause();
    choose(button.dataset.mode);
  };
  choose(mode);
  if(!reduced.matches && 'IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.intersectionRatio>=.65))start();
    },{threshold:.65});
    observer.observe(plot);
  }
  return pause;
}

const launcherSteps={
  launcher:[
    ['v1.4','Rhino A will load v1.5. Rhino B will load v1.6.','The registry starts and ends on the main branch, v1.4.'],
    ['v1.5','The launcher writes the path to v1.5','It saves the main branch’s path, then points Rhino to Worktree 1.'],
    ['v1.5','Rhino A reads the path to v1.5','Rhino A starts and looks up Panelizer by its plug-in ID.'],
    ['v1.5','Rhino A loads v1.5','The launcher verifies the file in Rhino A’s memory.'],
    ['v1.4','The launcher restores the path to v1.4','Rhino A keeps v1.5 in memory.'],
    ['v1.4','Between launches','A new session would load v1.4. Rhino A is running v1.5.'],
    ['v1.6','The launcher writes the path to v1.6','The registry now points to Worktree 2. Rhino A keeps running v1.5.'],
    ['v1.6','Rhino B reads the path to v1.6','Same plug-in ID, different file. Rhino A still has v1.5.'],
    ['v1.6','Rhino B loads v1.6','The launcher verifies the file in Rhino B’s memory.'],
    ['v1.4','The launcher restores the path to v1.4','Both sessions keep the builds they loaded.'],
    ['v1.4','Rhino A runs v1.5. Rhino B runs v1.6.','The registry points back to v1.4 for the next ordinary launch.']
  ],
  ordinary:Array.from({length:11},(_,step)=>['v1.4',...(
    step<2?['Before either launch','The registered path points to Panelizer v1.4.']:
    step<7?['Rhino A reads the path to v1.4','The path stays the same while Rhino A runs.']:
    ['Rhino B also reads the path to v1.4','Both sessions load Panelizer v1.4.']
  )])
};
