// The source links and the role descriptions refer to the June harness.
function mountMissionStory(article,work){
  const tree=work.url+'/blob/7c26d7d0b9bcfa8204cd8058c68b5c17167300b4/';
  const source=(file,label)=>`<a href="${tree+file}">${label}</a>`;

  article.classList.add('mission-story');
  article.insertAdjacentHTML('beforeend',`
      <p class="article-lead">I wanted to give an agent a job before bed and wake up to a finished draft. If I keep making the same correction over breakfast, how do I get it into the next night’s instructions?</p>

      <p>For a while my main contribution to a long coding session was typing “keep going.” The agent would finish one part of an assignment, tell me what it planned to do next, and wait. At my desk this cost me a few seconds. Ten minutes after I went to bed, it cost me the night.</p>
      <p>I could put “keep going” in a loop. But every so often, what I typed was “Wait, why are you doing that?”</p>
      <p>In June I built Long Mission Orchestrator around Claude Code to find out how much of that second conversation I could have <em>before</em> bed. I gave it one command, <code>/mission</code>, and what turned out to be a very long set of instructions.</p>
      <p>I’ve since taken much of the June version apart. The bit I miss is the dashed line running up the left side of this drawing.</p>

      ${missionNight()}

      <h3>One last conversation before bed</h3>
      <p>Take a paper I might be working on. The paper, the experiment and the numbers in this example are fictitious.</p>
      <pre class="mission-command"><code>/mission "Turn the saved experiment runs into a results section, with a table and a figure, ready for my review." --unattended</code></pre>
      <p>There are 100 cases. Eighty runs finished. Twenty timed out. What does “ready for my review” mean?</p>
      <p>If I were sitting beside the agent, I’d probably find out when it asked permission to rerun the twenty cases with a longer time limit. That would give me a different experiment. I want an account of what happened under the original limit, including the timeouts.</p>
      <p>So even with <code>--unattended</code>, we begin with an interview. I borrowed the format from <a href="https://www.aihero.dev/my-grill-me-skill-has-gone-viral">Matt Pocock’s <code>/grill-me</code> skill</a>. The agent reads what it can from the repository and asks me one question at a time. My answer about the time limit saves us the entire conversation about how to rerun the experiment.</p>
      <p>We put “account for every case” in the brief. I also want to be able to trace each number in the paper back to the data. A second agent reads the brief for decisions the planner would still have to guess at while I’m asleep.</p>

      <h3>Where the missing cases go</h3>
      <p>A perfectly plausible first step is to count the files in the results folder. Suppose a run writes its file only when it finishes. We’ve just lost a fifth of the experiment before we’ve done any arithmetic.</p>
      <p>That’s the kind of mistake I ask a critic to look for in the plan. Start with the list of cases we <em>attempted</em>. Then look up each one in the logs.</p>

      ${missionPlan()}

      <p>Once the critics have had a go at it, the orchestrator saves the plan on a Git branch. Each box tells a worker what it needs from earlier tasks, which files it can change and how to check its work. I wrote a JavaScript executor for Claude Code’s Workflow tool to walk the graph. Two agents can read the inputs at the same time. I make them take turns writing to the branch.</p>

      <h3>Who would object to 90%?</h3>
      <p>Of the 80 runs that finished, 72 succeeded. The draft says, “The solver succeeded in 90% of cases.” I can run the calculation as many times as I like and get 90%. I need someone to read the word <em>cases</em>.</p>

      ${missionReaders()}

      <p>On my <a href="${tree}docs/agent-constitution.md">first daytime mission</a> I sent a fresh reviewer a final summary that had already been reviewed three times. It found nothing. I’d saved the freshest pair of eyes for the least interesting job.</p>
      <p>So I gave a reader an early draft and asked, “How would you make this better?” The writer could take the advice or leave it. At the end I wanted a much narrower reading. Could the critic point to a promise in the brief that the work had broken?</p>
      <p>“Account for every case” gives the critic grounds to send this sentence back. The executor allows two rounds of repair by default. It keeps a revision if there are fewer blockers, or if the same number of blockers remain but there are fewer major objections. A tie ends the exchange. Only I can waive a blocker.</p>
      <p>By the end of June I had a whole system for deciding how much attention a piece of work deserved. Here’s what it meant for this paper.</p>
      <dl class="mission-rules">
        <dt>Counting the rows</dt>
        <dd>A script can compare the case IDs in the table with the original list. The worker has to record the command, its exit status and a digest of the output. Otherwise a reviewer has to look into it.</dd>
        <dt>Reading the claim</dt>
        <dd>A fresh reader can check which cases the sentence refers to. I still have to decide which number deserves the headline.</dd>
        <dt>Reading the paper</dt>
        <dd>The table might cover all 100 attempts and the figure just the 80 completed runs. Each could be right on its own. The final audit asks whether the prose lets a reader tell them apart.</dd>
      </dl>

      <h3>At two in the morning</h3>
      <p>Suppose the logs turn up two sets of results with the same experiment name and different time limits. I’d like the agent to leave that choice to me and get on with the references.</p>
      <p>There’s a catch in the <a href="${tree}executors/mission-executor.workflow.js">June executor</a>. It counts a task as done for scheduling purposes as soon as it returns a result, even a failure. The agents making the table and the plot can both start while the choice is still open. The graph tells me exactly where the uncertainty will travel. By itself it does nothing to stop it.</p>
      <p>I had the opposite problem when a session died. I’d set up a Windows task to look in every half hour and restart stalled work. One night it <a href="${tree}proposals/2026-06-10-heartbeat-resume-loop-and-cost.md">restarted the same session 23 times</a>. I’d been careful to prevent two restarts from running at once. Each attempt finished in plenty of time for the next one.</p>
      <p>To start the executor again, Claude needed permission to use the Workflow tool. There was nobody there to give it. Reopening the conversation changed the transcript, so even a growing transcript told me very little. I changed the recovery script to look for progress in the mission files before trying again. Later I allowed runs I’d approved in advance to resume with that specific permission.</p>

      <h3>What I read over breakfast</h3>
      <p>Back to the paper. Assuming the run IDs check out, here’s what I’d want to see on the first screen of my phone.</p>
      <aside class="mission-report" aria-label="Example morning report">
        <small>Morning report &nbsp; / &nbsp; Results draft</small>
        <p>The draft, table and figure are on the review branch. All 100 cases are accounted for. The solver succeeded in 72 of 100 attempts. Of the 80 runs that finished, 90% succeeded. Twenty runs timed out.</p>
        <p><em>One decision for you.</em> The section opens with the 90% rate among completed runs. Should the 72% rate across all attempts lead instead?</p>
        <details><summary>Read the evidence behind the draft</summary>
          <dl>
            <dt>Counted</dt><dd>72 successes + 8 other completions + 20 timeouts = 100 attempts.</dd>
            <dt>Checked</dt><dd>The final table and figure use the same case list. The text labels both denominators.</dd>
            <dt>Revised</dt><dd>A critic challenged “90% of cases.” The actor narrowed the claim to completed runs.</dd>
            <dt>Open</dt><dd>The choice of headline is yours. The draft stays on the branch.</dd>
          </dl>
        </details>
      </aside>
      <p>I’d probably reply, “Lead with 72%. A reader choosing a solver pays for the timeouts, too.”</p>
      <p>The critic got me a sentence I could defend. I still had to decide which sentence I wanted. If I make that edit three mornings in a row, I’ve effectively written a test three times. By the fourth morning I’d like to have found something else to do.</p>

      <h3>What my edits tell the next agent</h3>
      <p>That’s what the dashed line in Figure 1 is for. In June I kept a record of each mission in a separate repository called Fieldnotes. By the time the draft reached me, the record already said who had checked it and what they’d sent back. There was a blank for what I actually accepted.</p>
      <p>I could fill it in by replying to the report. I also wanted to catch the mornings when I just opened the file and fixed it myself. Git can show that I replaced a paragraph. It takes a little more work to tell whether I spotted an error or thought of another experiment. I designed <a href="${tree}skills/mission-log-audit.md"><code>/mission-log-audit</code></a> to bring those questions back to me after three deliveries or four days, whichever came first.</p>
      <p>Here’s how I’d want the paper example to carry over to two quite different jobs.</p>

      ${missionLearning()}

      <p>“Yiliang likes the smaller number” would be an unfortunate lesson to take from breakfast. If I’m studying the quality of the solutions the solver returns, I may well want the 90%. The check I’d keep is whether the reader can tell which cases were left out.</p>

      <h3>What a screenshot can’t tell me</h3>
      <p>In June I had a chance to try this on two pieces of Natalie, a set of tools I build for Rhino. The thumbnail bar could freeze the interface. A few days later, a window on the command bar jumped as it resized. Both had passed their automated checks.</p>
      <p>I went back to see what the second agent could have learned from the first. There was already a perfectly good instruction about keeping a blocking call off the interface thread when closing the thumbnail bar. The command bar had a different problem. Why would its author go looking for advice about closing a thumbnail bar?</p>
      <p>What the two jobs shared was the way I’d tested them. A screenshot taken in a browser could tell me how the controls looked. It couldn’t tell me whether Rhino froze when I closed one or whether a window moved while I was using it.</p>
      <p>The <a href="${tree}proposals/2026-06-28-overlay-v3-class-rule.md">June 28 proposal</a> recommended putting that warning in the instructions for future agents and waiting to see if it helped. I wanted to go a step further. What would stop an agent from reading the warning, running the same check and telling me the job was done?</p>
      <p>I made the evidence a condition of finishing the job. To say the window stays put, the agent has to measure its position while it resizes. If only I can check that in Rhino, the question has to come back to me marked open. That changes what I read in the morning, even if I’m still the one who has to open Rhino.</p>

      <h3>How often should the rules change?</h3>
      <p>Sending a draft back to its writer costs a little time tonight. Adding a reviewer to the instructions costs time on every job from then on. I wanted better evidence for the second decision.</p>

      ${missionLoops()}

      <p>Even changing the retry limit took some care. I’d planned to compare about ten missions at a time. At the <a href="${tree}proposals/2026-06-12-tier2-calibrate-noop.md">first calibration</a> I had three records. Two lacked a version number and the third belonged to an older set of rules. We tracked down the missing versions in the original records. I left the limits alone.</p>
      <p>For a change to the instructions, I asked for the specific jobs that justified it, the proposed wording and a critic’s objections. I could ask for a stronger rule, as I did with the interface work, or take a step out altogether. Otherwise every bad morning would add another reviewer to every good night.</p>

      <section class="mission-amendment">
        <h3>What I’d still build today</h3>
        <small>December 2026</small>
        <p>In <a href="https://github.com/yiliangs/long-mission-orchestrator/blob/450fef58009af2168747ffbf6092b4be963d7e91/CHANGELOG.md">July I cut the harness back</a>. Out went the review tiers and the machinery for changing the rules across missions. I kept the plan, a way to recover interrupted work and a fresh audit at the end. Each task now has to say how someone can check its claim, including when that someone has to be me.</p>
        <p>Today I’d leave more of the “keep going” work to <a href="https://code.claude.com/docs/en/goal">Claude Code</a> or <a href="https://developers.openai.com/cookbook/examples/codex/goals/readme">Codex</a>. Both let me set a goal for a session.</p>
        <p>I’d still build that dashed line. The agent can meet every condition I gave it at bedtime and I can still change the first sentence over breakfast. Next time, I’d like it to ask me which number should lead.</p>
      </section>

      <nav class="mission-sources" aria-label="June source files">
        <small>Inside the June harness</small>
        ${source('skills/mission.md','Mission command')}
        ${source('docs/agent-constitution.md','Constitution')}
        ${source('executors/mission-executor.workflow.js','Executor')}
        ${source('skills/mission-log-audit.md','Log audit')}
        ${source('docs/evolution.md','Evolution design')}
        ${source('docs/evolve.md','Amendment procedure')}
        <a href="${work.url}">Repository ${arrow}</a>
      </nav>
      ${related(work)}`);

  for(const fig of article.querySelectorAll('.mission-figure')){
    const controls=[...fig.querySelectorAll('button')];
    const panels=[...fig.querySelectorAll('.mission-panel')];
    controls.forEach((button,index)=>button.onclick=()=>{
      controls.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
      panels.forEach((panel,i)=>panel.hidden=i!==index);
    });
  }
}

function missionFigure(id,title,steps,draw){
  return `<figure class="mission-figure" data-interactive data-figure="${id}">
    <figcaption>${title}</figcaption>
    <div class="mission-options" role="group" aria-label="${title}">
      ${steps.map(([label],i)=>`<button type="button" aria-pressed="${i===0}">${label}</button>`).join('')}
    </div>
    <div class="mission-output" aria-live="polite" aria-atomic="true">
      ${steps.map(([label,...data],i)=>`<div class="mission-panel" ${i?'hidden':''}>${draw(i,...data)}</div>`).join('')}
    </div>
  </figure>`;
}

function missionNight(){
  const routes=[
    ['Clean pass','Passed','The critic checks B against the brief and finds nothing to send back.'],
    ['Revision','Fixed on retry','Critic B finds an omitted case. The orchestrator sends B back for repair. B passes on the second reading. A and C keep their results.'],
    ['Still blocked','Needs me','The missing case in B carries through to the final draft. The panel flags it, the auditor records it, and only I can waive the blocker.']
  ];
  const arrow='<i class="night-down" aria-hidden="true"></i>';
  return `<figure class="mission-figure mission-night" data-interactive data-figure="night">
    <figcaption>Who works while I sleep?</figcaption>
    <div class="night-key">
      <span>Human</span><span>Planner and workers</span><span>Reviewers</span><span>Decisions</span>
    </div>
    <div class="night-map">
      <div class="night-loop"><span>Approved changes inform the next mission</span></div>
      <div class="night-box human">My goal</div>
      ${arrow}
      <div class="night-box night-grill">
        <b>Grilling</b> Me ↔ Orchestrator
        <span>Agree on scope, limits and what counts as done</span>
      </div>
      ${arrow}
      <div class="night-box reviewer">Brief critic<span>What would the planner still have to guess?</span></div>
      ${arrow}
      <div class="night-planning">
        <div class="night-box maker">Planner<span>Draft the task graph</span></div>
        ${arrow}
        <div class="night-box reviewer">Plan critics
          <span>Feasibility · Scope · Completeness<br>Dependencies · Verification</span>
        </div>
        <div class="night-revise"><span>Revise</span></div>
      </div>
      ${arrow}
      <div class="night-box gate">Freeze the plan<span>Commit the brief and task graph</span></div>
      ${arrow}
      <div class="night-work">
        <b>Executor</b>
        <div>Dispatch ready tasks. Serialize writes.</div>
        <div class="night-fork" aria-hidden="true"></div>
        <div class="night-tasks">
          ${['A','B','C'].map(id=>`<div>
            <div class="night-box maker">Actor ${id}</div>
            <div class="night-redo"><i aria-hidden="true"></i>Review</div>
            <div class="night-box reviewer">Critic ${id}</div>
          </div>`).join('')}
        </div>
        <div class="night-fork join" aria-hidden="true"></div>
        <b>Orchestrator</b>
        <div>Weigh the findings and route revisions</div>
        <div class="mission-options" role="group" aria-label="Follow task B through review">
          ${routes.map(([name],i)=>`<button type="button" aria-pressed="${i===0}">${name}</button>`).join('')}
        </div>
        <div class="mission-output" aria-live="polite" aria-atomic="true">
          ${routes.map(([,result,note],i)=>`<div class="mission-panel" ${i?'hidden':''}><b>Task B · ${result}</b><p>${note}</p></div>`).join('')}
        </div>
      </div>
      ${arrow}
      <div class="night-box gate">Final review panel<span>Any blockers or major findings left?</span></div>
      <div class="night-fork two" aria-hidden="true"></div>
      <div class="night-branches">
        <div class="night-clean">No
          <div class="night-box reviewer">Cold reviewer<span>Check the actor’s summary</span></div>
        </div>
        <div class="night-blocked">Yes
          <div class="night-box gate">Defect ledger<span>Keep open issues visible</span></div>
        </div>
      </div>
      <div class="night-fork two join" aria-hidden="true"></div>
      <div class="night-box reviewer">Auditor<span>Check the assembled work against the brief</span></div>
      ${arrow}
      <div class="night-box gate">Deliver<span>Branch, report and decisions for me</span></div>
      ${arrow}
      <div class="night-box human">My morning review<span>Accept, correct or reject</span></div>
      ${arrow}
      <div class="night-learning">Fieldnotes → recurring failures → proposed changes</div>
    </div>
    <div class="night-note">I call the agent doing each task the actor. Try sending task B back for revision. A and C keep their results.</div>
  </figure>`;
}

function missionPlan(){
  const jobs=['Read case list','Read run logs','Reconcile all cases','Build table','Plot outcomes','Draft results'];
  return missionFigure('plan','From a goal to a task graph',[
    ['Read inputs',[0,1],'The case list and the run logs can be read in parallel. One tells us what should be present. The other tells us what we actually have.'],
    ['Join',[2],'Start with all 100 cases and match each to its run. The 20 missing outputs need a recorded explanation before they can be counted as timeouts.'],
    ['Write',[3,4],'Once C returns, D and E can start even if some cases are unresolved. Both write to the same branch, so the executor runs them in turn.'],
    ['Assemble',[5],'The writer needs both outputs. The auditor can now compare each sentence with the table, the figure and the original goal.']
  ],(i,active,note)=>{
    const node=j=>`<div class="${active.includes(j)?'active':j<active[0]?'done':''}"><b>${'ABCDEF'[j]}</b>${jobs[j]}</div>`;
    const fork=reverse=>`<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
      <path transform="${reverse?'rotate(180 150 12)':'rotate(0)'}" d="M75 0V12H225V0M150 12V24" fill="none" stroke="currentColor"/>
    </svg>`;
    return `<div class="mission-dag">
      <div>${node(0)}${node(1)}</div>${fork(false)}
      ${node(2)}${fork(true)}<div>${node(3)}${node(4)}</div>${fork(false)}
      ${node(5)}
    </div><p>${note}</p>`;
  });
}

function missionReaders(){
  return missionFigure('readers','Follow one sentence through review',[
    ['Actor','Draft','The solver succeeded in 90% of cases.','The actor drafts the section and supplies the calculation. It divided 72 successes by 80 completed runs.'],
    ['Improver','Suggestion','Put the counts beside the percentage.','A fresh agent sees an early draft and suggests a clearer presentation. The actor can use the advice or leave it.'],
    ['Critic','Blocker','What happened to the other 20 attempts?','The critic cites “account for every case.” The draft uses the 80 completed runs as its denominator but describes the full set of 100.'],
    ['Orchestrator','Return to actor','Report both rates and name each population.','The finding cites a real criterion. The orchestrator routes it back for revision. The actor supplies the new draft for another review.'],
    ['Auditor','Integrated draft','The solver succeeded in 72 of 100 attempts and in 90% of the 80 runs that finished.','The auditor reads the text alongside the table and the figure. Can a reader tell which of the 100 cases each one covers?']
  ],(i,stage,quote,note)=>`
    <div class="mission-proof">
      <div class="mission-cases" role="img" aria-label="100 attempts. 72 successes, 8 other completions, 20 timeouts.">
        ${Array.from({length:100},(_,j)=>`<i class="${j<72?'success':j<80?'other':'timeout'}"></i>`).join('')}
      </div>
      <div class="mission-key"><span>72 successes</span><span>8 other completions</span><span>20 timeouts</span></div>
      <div class="mission-quote"><small>${stage}</small>${quote}</div>
    </div><p>${note}</p>`);
}

function missionLearning(){
  return missionFigure('learning','What two corrections have in common',[
    ['Session A','Experiment results','90% of completed runs succeeded.','72 of 100 attempts succeeded. Twenty timed out.','The reviewer checked the calculation. I put the excluded cases back into the headline.'],
    ['Session B','Data import','All 48 files imported','48 of 50 files imported. Two were unreadable.','The import script counted only the files it could open.'],
    ['Pattern','Proposed rule','Check the arithmetic.','Compare the headline count with the full input list. Identify exclusions and label the denominator.','Both headlines left out the hardest cases. A proposed amendment cites both records and goes to a critic, then to me for approval.'],
    ['Next mission','Citation audit · after approval','Check the accessible sources.','Start with the full bibliography. List unreachable sources separately.','The critic can now ask whether the checked and unreachable sources together account for the full bibliography.']
  ],(i,heading,before,after,note)=>`
    <div class="mission-record">
      <small>${heading}</small>
      <div><span>${['Draft','Draft','Old check','Old brief'][i]}</span>${before}</div>
      <div><span>${['My edit','My edit','Proposal','New brief'][i]}</span>${after}</div>
    </div><p>${note}</p>`);
}

function missionLoops(){
  const loops=[
    ['Mission','Tonight','Actor','Draft','Review','Repair request','The actor gets another attempt with a concrete objection. The brief stays fixed.'],
    ['Calibration','About every ten missions','Run counts','Limit hits','Proposal','My approval','Did an agent keep running out of attempts just as it was about to finish? The proposal changes a number.'],
    ['Evolution','Across sessions','My edits','Pattern','Rule change','My approval','Which defect keeps getting past review? The proposal changes an instruction, a check or the reviewer’s assignment.']
  ];
  return missionFigure('loops','Three loops, three kinds of change',loops,
    (i,when,a,b,c,d,note)=>`
      <div class="mission-cycle">
        <small>${when}</small>
        <div><span>${a}</span>→<span>${b}</span></div>
        <div aria-hidden="true"><span>↑</span><span>↓</span></div>
        <div><span>${d}</span>←<span>${c}</span></div>
      </div><p>${note}</p>`);
}
