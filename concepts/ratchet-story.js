// The four Ratchet cases below are abridged from the author's August 2026 records.
// Keep machine paths, client data and session identifiers out of the public examples.
function mountRatchetStory(article,work){
  const memento='https://github.com/yiliangs/claude-memento';
  const demo=memento+'/tree/2c7ce3e91904b9fdb5ebda74c2839ebf13b02f08/docs/graph';
  const repo='https://github.com/yiliangs/knowledge-ratchet-mcp-public';
  const source=repo+'/blob/ee848b5382caee0ff389b4d4bf3c63f47e9a375e/';
  const writer='https://github.com/yiliangs/agent-usage-stat/blob/0b7bbf3abd1cc382c0d6fa2f1dc38b83d0664038/src/core/logbook-writer.ts#L18-L58';
  article.classList.add('ratchet-story');
  article.insertAdjacentHTML('beforeend',`
    <p class="article-lead">If four coding agents run into the same bug, I want all four to check that the fix works. I’d like to pay for the detective work once.</p>

    <p>One of my agents couldn’t open a <a href="#river/tangents/rhino-worktree-launcher">little program I wrote to launch Rhino</a>. The error pointed to the fonts. After some digging, we found that the agent was missing a setting that told it where to find Windows. We supplied the path and the program opened.</p>
    <p>The setting lasted for one session. Unless we wrote down what happened, so would the explanation.</p>
    <p>Imagine asking a fresh agent to open the same program tomorrow. It gets the same error about fonts. Who’s going to tell it we’ve been here before?</p>

    ${ratchetSessionsFigure()}

    <p>I could tell it. But then every time I hand a job to a new agent, I have to remember which bugs it’s about to meet.</p>
    <p>I want a week’s worth of separate sessions to work like one team. I’ve built two tools around that idea. <a href="${memento}">Claude Memento</a> helps an agent find a lesson in a project’s history, even when the same bug goes by a different name. <a href="${repo}">Knowledge Ratchet</a> lets me share a tested fix with agents working on other projects.</p>

    <h3>Which report would you open?</h3>
    <p>Suppose I change the seed in an image generator and get exactly the same picture. An earlier agent already solved this bug. How much of its conversation does the next agent have to read?</p>
    <p>Claude Memento gives the agent a handful of keywords at startup. One looks promising. <em>Render cache.</em> The trouble is, two bugs in my <a href="${demo}">example project</a> share that keyword.</p>
    <p>The index gives the agent a short description of each matching failure. That’s enough to pick a report without opening both.</p>

    ${mementoGraphFigure()}

    <p>I can skip the GPU report as soon as I read “memory above the device limit.” The other description mentions the seed. That’s the report I want. It tells me why a hard reload failed, what the agent changed and which test settled the question. It even leaves me a question for next time. Does the sampler belong in the key too?</p>

    <h3>What does a solver have to do with a profile picture?</h3>
    <p>The index also holds links between lessons. <button type="button" class="mm-trace" data-example="solver">Trace the path to the solver</button> in Figure 2. The agent can get there through the preview and the avatar without opening either of those reports.</p>
    <p>Two people in different workspaces each uploaded a file called <code>avatar.png</code>. The thumbnail lookup used the filename and forgot the workspace. You could change accounts and still see the previous person’s face.</p>
    <p>The solver remembers an answer for a given shape. Tighten the tolerance and the shape stays the same. If the solver only checks the geometry, it can hand back an answer that was good enough yesterday.</p>
    <p>That’s the question I’d like the agent to carry from one job to the next. <em>Which two requests does this program treat as identical even though I expect different answers?</em> For the image it’s two seeds. For the thumbnail it’s two workspaces. For the solver it’s two tolerances.</p>
    <p>The preview, avatar and solver reports have no keywords in common. The connection comes from a judgment someone made earlier. An agent can propose a link by citing both reports, and a reviewer decides whether it holds. Memento can follow the link while both reports stay closed. If either report changes, the old link stops counting.</p>
    <p>Even a perfectly reasonable link can waste my time. The account label and the avatar both have to change when I switch workspaces. That gets the label into the results two hops from the preview. Its fix is to clear the old name at logout. I’ve followed a true statement to the wrong bug.</p>
    <p>Try the <button type="button" class="mm-trace" data-example="webhook">job queue example</button>. A double click submits the same export twice. Follow the links and you’ll find a payment that went through twice and an email sent twice. The question this time is how to tell a new request from a retry.</p>
    <p>Across the demo’s <a href="${demo}#what-the-example-measures">seven searches</a>, direct search found 6 of the 13 results I’d marked relevant and brought back nothing else. Two hops found 12, along with 5 distractions. And when I went looking for ways to free up GPU memory, keywords found a useful report about clearing old tiles that I’d never linked.</p>

    <h3>What if the next agent works on a different project?</h3>
    <p>Take the launcher again. The next time that Windows setting goes missing, I might be working on an entirely different application. It would be quite a leap for the agent to go looking in the history of a Rhino plug-in launcher.</p>
    <p>Knowledge Ratchet lets me file a procedure where it applies. This one belongs to the machine. I remember the bug as “the one with the missing <code>WINDIR</code>.” That’s the name of the Windows setting. It’s also a terrible search term to expect from an agent that’s still wondering what’s wrong with the fonts.</p>
    <p>So I write the entry backwards. I start with what the bug looked like <em>before</em> I understood it. In this case the window never appeared, and the error from WPF, the Windows interface framework, included <code>UriFormatException</code>. The next agent already has both terms.</p>

    ${ratchetHandoffFigure()}

    <p>Notice what the first agent left behind. The words in the error message and the name of the missing setting now appear together. That’s how an agent looking for a font problem finds a Windows setting it didn’t know to ask about.</p>
    <p>The agents talk to a small TypeScript server through the Model Context Protocol. They search with <code>ratchet_find</code>, read the full record with <code>ratchet_get</code> and submit a fix with <code>ratchet_record</code>. In the default review mode, I approve a draft before it appears in search.</p>

    ${ratchetSearchFigure()}

    <p>Uncheck the WPF record to see what the first agent found. Put it back and the next agent has a cheap first test. Does this particular shell have <code>WINDIR</code>?</p>
    <p>There’s a catch. Search for <code>app won’t open</code> and you can miss the very same bug. The <a href="${source}src/search.ts#L37-L94">search code</a> looks for strings. It gives more weight to words in the title and the trigger, and to words that turn up less often across the catalog. A query with several searchable terms generally needs two to match. The agent still has to pick good clues.</p>

    <h3>Two ways to lose a file</h3>
    <p>Try <button type="button" class="kr-jump">file missing</button> in the catalog. Two records come back. What happens if the agent picks the wrong one?</p>
    <p>One of my agents wrote a file in Git Bash. The next tool tried to open it and reported that it didn’t exist. Git Bash could still read it. I could have asked the agent to write the file again, and with perfect reliability it would have reproduced the same problem.</p>
    <p>On that Windows machine, the two tools read the path differently. Passing the result of <code>cygpath -w</code> to the reader made the file appear. The useful clue was that the writer could still see it.</p>
    <p>Then there’s the logbook I use to <a href="#river/tangents/agent-usage-stat">track my coding sessions</a>. Here the writer could also read back what it had just written. Later, whole rows went missing.</p>

    ${ratchetSyncFigure()}

    <p>My logbook lived in a folder synced between machines. Each machine could append to its own copy of the same file and read back its own row. A later sync could replace one perfectly good copy with the other. I could have checked the write ten times before the sync and passed all ten checks.</p>
    <p>I changed the <a href="${writer}">logbook writer</a> to give each session its own file. The report reads the directory. A resumed session updates its own figures, and two different sessions no longer compete for the same filename. I recovered three missing sessions and checked the files on disk.</p>
    <p>Changing the path won’t bring back a lost row. Rewriting the logbook would be an extravagant way to find a scratch file. The question I want the agent to ask is <em>when did it disappear, and for whom?</em></p>

    <h3>What earns a place in the catalog</h3>
    <p>The first version of Knowledge Ratchet went looking for material in my existing rules, commands, skills and project notes. A day later I took that machinery out. Today the <a href="${source}src/catalog.ts#L19-L53">catalog</a> reads a directory of deliberately written records. You can clone the entire project and start with an empty memory.</p>
    <p>For the logbook, I could have saved “use one JSON file per session.” That’s easy enough to learn by reading the code. What’s hard to recover from the code is why I stopped trusting a successful read. That’s the part worth carrying over to the next project where two machines write to a synced folder.</p>
    <p>One field I particularly like asks what would make the advice obsolete. If the shell starts passing the Windows directory through consistently, I’d like the next agent to leave the environment alone. The server can flag an old verification date. It takes another observation to settle whether the advice still holds.</p>
    <p>Ideally the agent comes back and says, “I’ve seen this stack trace before. I checked. This time WINDIR is there.”</p>
    <p>I’d count that as a success. Last time we had to discover a cause. This time we could rule it out in one line.</p>

    <section class="article-notes">
      <h4>Code and examples</h4>
      <p><a href="${memento}">Claude Memento</a> · Figure 2 uses the <a href="${demo}">synthetic retrieval experiment</a>. I expanded the short cases into worked examples for this article. The preview test comes from the <a href="${memento}/blob/2c7ce3e91904b9fdb5ebda74c2839ebf13b02f08/examples/preview.jsonl">example session</a>. The other checks are suggested tests. You can rerun the search experiment with <code>python scripts/graph_demo.py</code>.</p>
      <p><a href="${repo}">Knowledge Ratchet</a> · I shortened four of my August 2026 debugging records for the browser search. Figures 1 and 3 illustrate a recurring failure. Figure 5 illustrates a sync conflict. See the <a href="${source}src/store.ts#L415-L441">record format</a> and <a href="${source}test/publication-modes.mjs#L70-L108">draft visibility test</a>.</p>
    </section>
    ${related(work)}`);
  bindRatchetSessions(article.querySelector('.kr-sessions'));
  bindRatchetSearch(article);
  bindRatchetSync(article.querySelector('.kr-sync'));
  return bindMementoGraph(article);
}

function ratchetSessionsFigure(){
  return `<figure class="kr-figure kr-sessions" data-interactive>
    <figcaption><i>Fig. 1</i> Four sessions, the same bug</figcaption>
    <div class="kr-decision">
      <span id="kr-when">When does an agent share the fix?</span>
      <div class="kr-pick" role="group" aria-labelledby="kr-when">
        <button type="button" data-after="0">Never</button>
        <button type="button" data-after="1">After session 1</button>
      </div>
    </div>
    <ol class="kr-trails"></ol>
    <p class="kr-note" role="status"></p>
  </figure>`;
}

function bindRatchetSessions(figure){
  const buttons=figure.querySelectorAll('button');
  const trails=figure.querySelector('.kr-trails');
  function choose(after){
    for(const b of buttons)b.setAttribute('aria-pressed',String(Number(b.dataset.after)===after));
    trails.innerHTML=[1,2,3,4].map(session=>{
      const shared=after>0&&session>after;
      const task=shared?'Find the note. Check the setting.':
        session===1?'Trace the error. Find the fix.':'Start from scratch. Find it again.';
      const path=shared?'M6 24H213':
        'M6 24C33 24 35 5 54 5S67 42 47 42S44 15 80 16S90 44 112 42S134 5 115 5S98 39 154 32S193 5 169 6S154 24 213 24';
      return `<li class="${shared?'kr-reuse':'kr-discover'}">
        <div class="kr-trail">
          <span>Session ${session}</span>
          <svg viewBox="0 0 220 48" aria-hidden="true" fill="currentColor">
            <circle cx="6" cy="24" r="4"/>
            <path d="${path}" fill="none" stroke="currentColor" stroke-width="2"/>
            <path d="M208 19l11 5-11 5z"/>
          </svg>
          <div>${task}</div>
        </div>
        ${session===after?`<div class="kr-lesson">
          <strong>Saved in Knowledge Ratchet</strong>
          “Font error at startup? Check the Windows folder path. Restore it if missing.”
        </div>`:''}
      </li>`;
    }).join('');
    figure.querySelector('[role=status]').textContent=after?
      'One investigation. The next three agents know what to check first.':
      'Four investigations. Each agent solves the problem and leaves the next one to start from scratch.';
  }
  for(const button of buttons)button.onclick=()=>choose(Number(button.dataset.after));
  choose(1);
}

const ratchetExamples=[
  {
    term:'WPF UriFormatException',date:'2026-08-08',scope:'machine',
    title:'Check WINDIR before changing the window',
    trigger:'WPF exits before the first window appears. The inner exception is a UriFormatException in MS.Internal.FontCache.Util.',
    procedure:'Inspect WINDIR in the launching shell. If missing, set it to the actual Windows directory for this process and relaunch the same build.',
    evidence:'Both builds failed in the T3 Code shell. With WINDIR restored, the debug build accepted input.',
    retire:'The shell reliably supplies WINDIR or WPF no longer needs it.'
  },
  {
    term:'Git Bash tmp',date:'2026-08-16',scope:'global',
    title:'Translate the scratch path for the reader',
    trigger:'A file written to /tmp in Git Bash is missing when a Windows tool tries to read it. Bash can still read the file.',
    procedure:'Run cygpath -w on the path in Git Bash and give the resulting Windows path to the reader.',
    evidence:'The reader found the same file under its Windows path. The raw /tmp path failed.',
    retire:'Both tools resolve the same scratch path to the same location.'
  },
  {
    term:'logbook sync',date:'2026-08-16',scope:'global',
    title:'Give each session a separate logbook file',
    trigger:'Rows go missing after a shared file syncs between machines, even though each writer could read its own update.',
    procedure:'Write a separate file for each session ID and read the directory to assemble the report.',
    evidence:'Three missing sessions were recovered and read back after the change.',
    retire:'The logbook leaves the synced folder or sync guarantees that concurrent appends survive.'
  },
  {
    term:'monitor unreachable',date:'2026-08-09',scope:'subsystem',
    title:'Start the monitor outside the agent’s turn',
    trigger:'The Knowledge Ratchet monitor works during a turn and becomes unreachable when the agent finishes.',
    procedure:'Use npm run monitor:start. In a separate shell check that /api/status still reports the expected server as ready after the parent exits.',
    evidence:'The monitor still served requests 99 seconds after startup with its parent gone. A second launch reported it was already running.',
    retire:'The host keeps the child alive across turns or a supervisor takes over.'
  }
];

function ratchetHandoffFigure(){
  const {term}=ratchetExamples[0];
  const search=available=>{
    const count=rankRatchetExamples(ratchetCatalog(available),term).length;
    const result=count===1?'1 match':count+' matches';
    return `<button type="button" data-catalog="${available?'after':'before'}"
        aria-label="${term}, ${result}. Run the ${available?'next':'first'} session’s search in Figure 4">
      <code>${term}</code>
      <span>${result} ${arrow}</span>
    </button>`;
  };
  return `<figure class="kr-figure kr-handoff" data-interactive>
    <figcaption><i>Fig. 3</i> How Knowledge Ratchet works</figcaption>
    <div class="kr-flow">
      <div class="kr-agent kr-first">
        <strong>First session</strong>
        ${search(false)}
        <p>The agent investigates, restores a missing setting and checks that the launcher opens.</p>
        <div class="kr-transfer">Record the fix</div>
      </div>
      <div class="kr-record">
        <div class="kr-record-head">Knowledge Ratchet <span>Approved record</span></div>
        <dl>
          <dt>Recognize</dt>
          <dd><mark>WPF</mark> reports <mark>UriFormatException</mark> before the window opens.</dd>
          <dt>Try</dt>
          <dd>Check <code>WINDIR</code>. If it’s missing, supply the Windows folder path for this session.</dd>
          <dt>Evidence</dt>
          <dd>The same program opened and responded to input after that one change.</dd>
        </dl>
      </div>
      <div class="kr-agent kr-next">
        <strong>Next session</strong>
        ${search(true)}
        <p>The agent checks the setting first. If it’s missing, it tries the saved fix and tests the launcher.</p>
        <div class="kr-transfer">Read the fix</div>
      </div>
    </div>
    <p class="kr-note">Select either search to run it in Figure 4 with the records available to that agent.</p>
  </figure>`;
}

function ratchetCatalog(includeWpf){
  return includeWpf?ratchetExamples:ratchetExamples.slice(1);
}

function ratchetSearchFigure(){
  return `<figure class="kr-figure kr-search" data-interactive>
    <figcaption><i>Fig. 4</i> Search by symptom</figcaption>
    <div class="kr-queries">
      <label for="kr-query">What can the next agent see?</label>
      <input id="kr-query" type="search" autocomplete="off" spellcheck="false" maxlength="120" value="${ratchetExamples[0].term}">
      <div role="group" aria-label="Example searches">
        ${ratchetExamples.map(r=>`<button type="button">${r.term}</button>`).join('')}
      </div>
    </div>
    <div class="kr-status">
      <label><input type="checkbox" checked> Include the WPF record</label>
      <span role="status"></span>
    </div>
    <div class="kr-hits"></div>
    <p class="kr-note">Try your own query or clear the box to browse the catalog.</p>
  </figure>`;
}

// Browser adaptation of searchRatchets at ee848b5, with no project filter.
// The three fields mirror title, description (trigger) and the rendered record.
function rankRatchetExamples(records,input){
  const query=input.trim().toLowerCase();
  const skip=new Set('a an and are as at be by for from how in is it of on or that the this to use when with'.split(' '));
  const terms=[...new Set((query.match(/[a-z0-9][a-z0-9_.+#-]*/g)||[]).filter(t=>t.length>1&&!skip.has(t)))];
  const rows=records.map(record=>{
    const {title,trigger,procedure,evidence,date,retire}=record;
    const content=`# ${title}\n\n## Trigger\n${trigger}\n\n## Procedure\n${procedure}\n\n## Verification\n${evidence}\n\n**Last verified:** ${date}\n**Retirement condition:** ${retire}`;
    return {record,fields:[title,trigger,content].map(s=>s.toLowerCase())};
  });
  const weights=new Map(terms.map(term=>{
    const frequency=rows.filter(row=>row.fields[2].includes(term)).length;
    return [term,1+Math.log((rows.length+1)/(frequency+1))];
  }));
  const results=[];
  for(const {record,fields} of rows){
    const matched=terms.filter(t=>fields[2].includes(t));
    if(matched.length<Math.min(2,terms.length)&&!fields[2].includes(query))continue;
    const points=(text,values)=>fields.reduce((n,s,i)=>n+(s.includes(text)?values[i]:0),0);
    let score=3+(query?points(query,[14,9,6]):0);
    for(const term of matched)score+=weights.get(term)*points(term,[5,3,1]);
    results.push({record,matched,score:Math.round(score*1000)/1000});
  }
  return results.sort((a,b)=>b.score-a.score||a.record.title.localeCompare(b.record.title));
}

function bindRatchetSearch(article){
  const figure=article.querySelector('.kr-search');
  const jump=article.querySelector('.kr-jump');
  const input=figure.querySelector('input[type=search]');
  const include=figure.querySelector('input[type=checkbox]');
  const presets=figure.querySelectorAll('button');
  const hits=figure.querySelector('.kr-hits');
  function find(){
    const records=ratchetCatalog(include.checked);
    const results=rankRatchetExamples(records,input.value);
    for(const button of presets)button.setAttribute('aria-pressed',String(input.value===button.textContent));
    figure.querySelector('[role=status]').textContent=`${results.length} of ${records.length} records`;
    // Only curated record fields enter the HTML. User input stays in the search box.
    hits.innerHTML=results.map(({record:r},i)=>`
      <details ${i===0?'open':''}>
        <summary>${r.title}</summary>
        <dl>
          <dt>Recognize</dt><dd>${r.trigger}</dd>
          <dt>Try</dt><dd>${r.procedure}</dd>
          <dt>Evidence</dt><dd>${r.evidence}</dd>
          <dt>Retire when</dt><dd>${r.retire}</dd>
        </dl>
        <div class="kr-stamp">Verified ${r.date} · ${r.scope} scope</div>
      </details>`).join('')||`<p>No match. Try an exception name, a tool or a path. ${include.checked?'':'The WPF record is out of the catalog.'}</p>`;
  }
  for(const b of presets)b.onclick=()=>{input.value=b.textContent;find()};
  function showQuery(query){
    input.value=query;
    find();
    (hits.querySelector('summary')||include).focus({preventScroll:true});
    figure.scrollIntoView({block:'start'});
  }
  jump.onclick=()=>showQuery(jump.textContent);
  for(const choice of article.querySelectorAll('.kr-handoff [data-catalog]')){
    choice.onclick=()=>{
      include.checked=choice.dataset.catalog==='after';
      showQuery(ratchetExamples[0].term);
    };
  }
  input.oninput=include.onchange=find;
  input.onkeydown=e=>e.stopPropagation();
  find();
}

function ratchetSyncFigure(){
  return `<figure class="kr-figure kr-sync" data-interactive>
    <figcaption><i>Fig. 5</i> Both writes passed. What survived?</figcaption>
    <div class="kr-pick" role="group" aria-label="Logbook storage">
      <button type="button">One shared file</button>
      <button type="button">One file per session</button>
    </div>
    <div class="kr-paper">
      <div class="kr-copies">
        ${['A','B'].map(id=>`<div>
          <div class="kr-stamp">Machine ${id}</div>
          <div class="kr-sheet"><code></code><div>Session ${id}</div></div>
          <span>Read-back passed</span>
        </div>`).join('')}
      </div>
      <svg viewBox="0 0 400 38" width="100%" height="38" aria-hidden="true" preserveAspectRatio="none">
        <path d="M100 0V15H300V0M200 15V36" fill="none" stroke="currentColor" stroke-dasharray="3 3"/>
        <path d="M195 30l5 7 5-7Z" fill="currentColor"/>
      </svg>
      <div class="kr-stamp">After sync</div>
      <div class="kr-output" aria-live="polite"></div>
    </div>
    <p class="kr-note"></p>
  </figure>`;
}

function bindRatchetSync(figure){
  const buttons=figure.querySelectorAll('button');
  function show(separate){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===separate)));
    figure.querySelectorAll('.kr-sheet code').forEach((file,i)=>{
      file.textContent=separate?(i?'b.json':'a.json'):'logbook.csv';
    });
    figure.querySelector('.kr-output').innerHTML=separate?
      '<span>Session A</span><span>Session B</span>':
      '<del>Session A</del><span>Session B</span>';
    figure.querySelector('.kr-note').textContent=separate?
      'The report reads two different filenames. Both sessions survive, whichever machine syncs last.':
      'In this example B syncs last. Its copy of logbook.csv replaces A’s copy, taking A’s new row with it.';
  }
  buttons[0].onclick=()=>show(false);
  buttons[1].onclick=()=>show(true);
  show(false);
}
