const natalieStory={
  id:'natalie-story',slug:'natalie-ui',group:0,kind:'Interface design',year:2026,image:'program.png',
  by:'Natalie’s new UI · Yiliang Shao',
  name:'From toolbar to tower',caption:'A close look at Natalie’s new interface, from the shared command bar in Rhino to one of its tools, Unit Stacking.'
};

function mountNatalieStory(article){
  const file=name=>asset(natalieStory,name);
  let number=0;
  const cap=text=>`<figcaption><i>Fig. ${++number}</i><span>${text}</span></figcaption>`;
  const panel=(name,height,alt)=>`<a class="nu-photo" href="${file(name+'.png')}" target="_blank" rel="noopener" title="Open full-size panel">
    <img loading="lazy" width="856" height="${height}" src="${file(name+'.png')}" alt="${alt}">
  </a>`;
  article.classList.add('natalie-story');
  article.insertAdjacentHTML('beforeend',`
    <p class="article-lead">On a drawing sheet I can follow a wall from plan to section with my finger. <em>How do I keep two drawings in register when one replaces the other?</em></p>

    <div class="nu-prologue">
      ${natalieOpening(file)}
      <div class="nu-brief">
        <p>I build <a href="#river/practice/natalie">Natalie</a>, our in-house computational design platform at Skidmore, Owings &amp; Merrill. Its tools share a command bar in Rhino. Here I’ll follow one of them, <em>Unit Stacking</em>.</p>
        <p>Every panel I open covers up a piece of somebody’s building. So I gave the apartment schedule and the drawing of the tower the same space on screen. Here’s how the first stack compares with the schedule.</p>
        <table aria-label="The apartment schedule and the first stack">
          <thead><tr><th scope="col">Drawing</th><th scope="col">Area</th><th scope="col">Homes</th></tr></thead>
          <tbody><tr><th scope="row">Program</th><td>33,430 m²</td><td>439</td></tr>
          <tr><th scope="row">Stacking</th><td>33,432 m²</td><td>504</td></tr></tbody>
        </table>
        <p>Two square meters apart, with <em>65 extra apartments</em>. How could the area come so close and the count be so far off?</p>
      </div>
    </div>

    <p>Follow the green for studios. It starts at the top of a vertical strip in the schedule and turns up at the left edge of every floor. I wanted the trip between the two drawings to feel as easy as following that wall on paper.</p>
    <nav class="nu-index" aria-label="In this article"></nav>

    <h3 id="nu-bar" data-chapter="Pointer">Keeping the pointer still</h3>
    <figure class="nu-hero">
      <img width="736" height="222" src="${file('focus.png')}" alt="The stack icon slides left while the pointer stays over the right end of the Unit Stacking button.">
      <div class="nu-foot">${cap('Natalie’s command bar at half speed. Watch the tip of the pointer.')}<button type="button"></button></div>
    </figure>
    <p>Point at the little stack of floors. As the name appears, the icon slips out from under the pointer. You can click right where you started.</p>
    <p>Six icons fit comfortably along the bottom of the viewport. The two in the middle need names. Unit Demising divides one floor into apartments. Unit Stacking distributes apartments up a tower. I wanted room for the name of whichever tool you were considering.</p>
    <p>So I gave the six tools eight equal cells. The tool under the pointer gets three, enough for its icon and name. The other five get one apiece.</p>
    ${natalieRail(cap,file)}
    <p>With AI Envelope open, the stack icon sits in cell six. Approach it from below. Unit Stacking opens across cells four through six, leaving your pointer at the right end of the button. Now select Room Layout and come back. This time the stack icon starts in cell four.</p>
    <p>Those are the only two places the icon can be when another tool has the label. Both fall inside the rectangle I’m about to give it. That’s why even the shortest name gets the full three cells.</p>
    <p>The row takes its dimensions from the type. Once IBM Plex Sans loads, I measure every label at its actual weight and tracking, add 50 pixels to the longest for the icon and spacing, then divide by three. I round up and give each cell at least 48 pixels. Here that makes a 384-pixel row.</p>

    <h4>The outline is the animation</h4>
    <p>The label slides on a separate layer. Underneath, the click targets take their final positions immediately. That lets me spend 260 milliseconds getting the label to a place where you can already click.</p>
    <p>The Lucide icons start on a 24-unit square with a 1.5-unit stroke, round caps and round joins. At 18 pixels that gives me a 1.125-pixel line. The outline of the resting button is a little heavier, at 1.5 pixels. I draw it with an inset shadow.</p>
    <figure class="nu-sequence">
      <div>${[['idle',0],['fill20',20],['fill50',50],['ai-envelope',300]].map(([src,ms])=>
        `<div>${natalieDetail(file,src,605,74,'6 7 164 60','AI Envelope at '+ms+' milliseconds')}<span>${ms} ms</span></div>`).join('')}
      </div>
      ${cap('One hover, sampled at four instants. The first 50 milliseconds account for more than half the change in stroke width. The outside edge never moves.')}
    </figure>
    <p>As you enter the row, that shadow thickens to 22 pixels, enough to fill the 38-pixel button from the edges in. The icon grows from 86% to full size in 220 milliseconds. The fill takes 300. The longer description waits half a second. You can sweep across the row reading names without a tooltip popping up over the drawing.</p>
    <p>In Rhino, a click on Unit Stacking gives the bar a second job. It grows to 792 pixels, the width of the panel above it. The six tools give way to Cancel, Back, Import, Export and Next. The panel gets a footer in the space I’ve already taken from the model.</p>

    <h3 id="nu-program" data-chapter="The eye">Keeping the eye in place</h3>
    <p>Try the Program editor below. Drag the green 38 in the first row to 39, or focus it and press the right arrow once. Watch where your eye goes next.</p>
    ${natalieStudio(cap)}
    <p>The green handle moves about twelve pixels. Halfway across the window, 33,430 becomes 33,509. The count in between stays at 79. You’ve given one more square meter to <em>every studio</em>. You now need 79 more square meters in the building.</p>
    <p>I wanted the ease of reading a well-set table. You can glance away from a row, check the total and come back to the right place. Most of the work went into the return trip.</p>

    <h4>Reading back down the column</h4>
    ${natalieType(cap,file)}
    <p>I read “Studio” as a word and 33,509 one digit at a time. The apartment names are set in Helvetica Neue. For the numbers I use Geist Mono, where a one takes up exactly as much room as an eight. As I drag, I can watch the last few digits change without the rest of the number shifting under my eye.</p>
    <p>Size and weight trade places. The 25-pixel target can afford to be light. The smaller totals get a little heavier. The nine-pixel capitals above them get room between letters. On the bar I tighten IBM Plex Sans to fit the tool names and give the Archivo wordmark enough space to stand apart from the commands.</p>
    <p>Reset the example and look at the last digit of each total. In Program I can edit the target area. In Stacking I need it for reference. The target changes places, but the program area and the apartment count stay together.</p>
    ${natalieSummary(cap,file)}
    <p>The square-meter suffix has its own 15-pixel column. The count underneath has no suffix, but it gets the same empty column. That puts the final 9 of 439 directly under the final 0 of 33,430. A monospaced font alone won’t do that.</p>
    <details class="nu-caret-note"><summary>Keeping the cursor in place when a comma appears</summary>
      <p>Put the cursor after the 2 in <code>123,456</code> and type 7. The field now reads <code>1,273,456</code>. The new comma went in <em>behind</em> the cursor. If I restore the cursor to character three, it lands before the 7 you just typed. So I count digits. After the third digit is still the right place.</p>
    </details>

    <h4>Finding the way back to Studio</h4>
    <p>Start at the left edge of the N in Natalie and drop a line straight down. It catches the edge of the summary and then the edge of the schedule. Do the same on the right, starting at the fold button. In between, the two panels have quite different ideas about where to put their columns.</p>
    ${natalieGrid(cap,file)}
    <p>The two outer frames start 19 pixels from the left and turn on an 11-pixel radius. Their corner centers give me a second vertical line at 30 pixels. Run a finger down it. You’ll touch the target label, the first digit of the area, the Type heading and all four strokes of color.</p>
    <p>One more line starts at the left edge of the gray readout. Above, it separates the area I’m asking for from the area I’ve accounted for. Below, it separates the names of apartments from the numbers I can change. On the way back from the total, that line takes me straight to the green band.</p>
    <p>Choose <em>4 px insets</em>. I give the summary readout, the two heading buttons and the count fields the same four pixels inside their frames. The percent button starts at 207.5 pixels. Subtract four for its frame and you get 203.5. The readout above starts at 203.47.</p>
    <p>Switch to Rows and read across Studio. The name, count and slider agree on where the middle is. CSS <code>subgrid</code> lets the controls in the two framed columns inherit their row positions from the schedule. I paint the frames behind them so a border can get heavier without nudging the numbers.</p>
    <p>There’s one line in this view that slips out of sequence. Look where green meets orange. We’ll come back to that.</p>

    ${natalieControls(cap,file)}
    <p>Drag the boundary between green and orange in the editor and I’m trading one kind of home for another. Replace a 58 m² one-bedroom apartment with a 38 m² studio and I free up 20 m². The building still has 439 apartments.</p>
    <p>The total updates during a drag. In the summary the thin outline grows left of the target when I’m under, right when I’m over. It takes 70 milliseconds to catch up. For a typed count I wait for Enter or a click outside the field. If I’m halfway through replacing 79 with 120, the building has no business reacting to the 1.</p>

    <h4>How much green does a studio need?</h4>
    <p>Beside the word Studio, three pixels of green are enough. On the slider I want you to see the handle first, the distance it has traveled second and the track it has left to travel third.</p>
    <p>All three parts of the slider use the same celadon. The track lays down the color at 10% opacity. A second layer at 24% marks the distance traveled. The handle gets the color at full strength. Squint at the row and you can still pick out the piece you can move.</p>
    ${nataliePalette(cap,file)}
    <p>Look at the 28 and the 38. Both are set in Geist Mono. The minimum is green lettering on a dark ground. For the value under your hand I reverse the two, make the digits three pixels larger and give them a little light along the rim.</p>
    <p>That green has to mean Studio even when I’m editing a different row. So I keep it out of the navigation. The bar’s grays have zero chroma in OKLCH. The panel lettering has a little warmth, and I use that same ivory to fill Next. A seven-pixel light in a much sharper lime tells me which step I’m on.</p>
    <p>Now look at the left end of the green track. Its corner turns on a four-pixel radius. The border takes up one pixel, so the fill turns on three, around the same center. Where did the four come from?</p>

    <h3 id="nu-corners" data-chapter="Geometry">The geometry of harmony</h3>
    <p>I can make a slider look quite convincing in isolation with a radius of four pixels or eight. Put it back in the window and only one of those choices works. A decision about this corner has already been made in two other places.</p>
    <p>First, take a look at the whole family. Start with <em>R25</em> at the ends of the bar and the window. One level in, the summary and schedule turn at eleven. At eight, the gray readout above the table finds its counterparts in the two column frames below.</p>
    ${natalieVignettes(cap,file)}
    <p>Choose <em>R4</em> and count the plus, four minus buttons, the % and # buttons, four count fields and four area tracks. Fifteen controls share one radius. The smaller two-pixel turn belongs to the value handles and the narrow scale above them.</p>
    <p>Now choose <em>3 px</em>. The thumb between two colors is horizontal. The target line and the mark beside Studio stand upright. All three are three pixels thick, with a semicircle at each end. A drag handle, a reference line and a legend key share the same cross section.</p>

    <h4>Finding a corner twice</h4>
    <p>Cover the bottom right corner of the last slider with your thumb. Imagine you have to finish the drawing. Where would you put the point of the compass?</p>
    ${natalieRadiusMap(cap,file)}
    <p>Start with <em>Across</em>. The last count field, the one that says 98, sits four pixels inside an eight-pixel corner. Keep the compass point still and the field gets a radius of four. The slider beside it has the same top and bottom edges. Give it the same turn and both centers sit four pixels above the bottom, at y = 402.</p>
    <p>Now try <em>Down</em>. Follow the right end of the gray readout at the top of the panel. Its edge is at 769 pixels and its radius is eight. So the straight run ends at 761. Drop a vertical line from there. The slider ends at 765. That gives me four pixels to make the turn.</p>
    <p>Lift your thumb and choose <em>Both</em>. The lines cross at the center of the missing arc. One came from the field next door. The other came from a box more than 200 pixels away.</p>
    <p>Try the same exercise at the left edge of the readout. Remember the line we dropped to the Mix Unit column? Both frames turn eight pixels in from that line. Their straight edges line up, and so do the points where those edges disappear into the curves.</p>
    <p>Now give the slider the more generous corner.</p>
    ${natalieTangents(cap,file)}
    <p>At eight pixels, follow the bottom edge to the right. It bends four pixels before the readout above it does. Follow the right edge down. It bends four pixels before the count field beside it does. Two alignments are gone. I haven’t moved a single control.</p>

    <h4>Six pixels around a bend</h4>
    <p>The easiest place to see what happens when two corners nest is the left end of the command bar. Open AI Envelope and the bar, the button and the disc behind the icon all turn around one point. Let the centers drift apart by a pixel and the strip between them starts to look like a crescent.</p>
    ${natalieBarDetails(cap,file)}
    <p>The trick is to count the border. The bar is 50 pixels high and the button is 38. That leaves six pixels above and below. To get the same six on the left I use five pixels of padding. The border supplies the sixth.</p>
    <p>At the other end I use a double line where the tools give way to the overflow menu. To keep the two strokes equally sharp I draw them as one-pixel borders on a four-pixel box. Two strokes, two pixels of air.</p>
    <p>Once I like the spacing, I can put the decision in a test. The test waits for the bar to settle, measures the gap from the R icon box to the double rule, then measures from the rule to the dots. It checks the two gaps against each other. If I change either icon’s size, the old padding can still be exactly right on paper and fail that test.</p>
    <p>The outline buttons take a one-pixel stroke on the panel and two in the bottom bar. Why skip the half step? In Chromium, a 1.5-pixel border and a one-pixel border gave me the same computed width at both 100% and 125% display scaling. At two pixels the difference survives.</p>

    <h4>Where I put the compass</h4>
    <p>Open Unit Stacking and the command bar changes width. The new button at the left end says Cancel. Its corner and the end of the bar share a center, directly below the corner center of the window. Inside the schedule I wanted the same relationship between a column and the controls it holds.</p>
    ${natalieCenters(cap,file)}
    <p>The # sign sits in a 22-pixel square. At the foot of the same column, the field for 98 is 36 pixels high and nearly 97 wide. Both have a four-pixel corner. Getting them to sit concentrically inside opposite ends of the frame takes a little work.</p>
    <p>The heading is 26 pixels high. Centering a 22-pixel box in it gives me two pixels above the box. I draw the top of the frame two pixels above the heading. There are the four pixels I need. At the bottom of the column, the count field fills its row, so the frame supplies all four pixels itself.</p>
    <p>In the stylesheet, the column frame gets the base radius of eight pixels. The count field and the little box around the # sign both get <code>calc(var(--rad) - 4px)</code>. The subtraction keeps a record of how the pieces fit.</p>
    <p>There’s a useful way to check the result. Look at the strip of space between the two curves. If you can follow it around the bend without its width changing, the compass stayed put.</p>
    ${natalieCornerLab(cap,file)}
    <p>With Count selected, try <em>Equal radii</em>. The straight gap stays at three pixels. On the diagonal it opens to 4.66. Nothing has moved in the grid, yet the field looks as if it’s pulling away from its frame. Set the inner radius back to four and the gap holds at three all the way around.</p>
    <details class="nu-border-note">
      <summary>How a one-pixel border changes the calculation</summary>
      <p>I measure from the outside edges of the two boxes. The four-pixel inset around the count includes one pixel of border and three pixels of clear space. Subtracting only the clear space moves the center of the inner arc one pixel along each axis.</p>
      <p>You can see that difference in the browser build. In Summary the outer radius is 11, the inset is four and the readout radius is eight. Select <em>Same center</em> to see the seven-pixel construction. Switch back to <em>As built</em> and the diagonal gap grows from 3 to 3.41 pixels.</p>
      <p>The center travels √2 pixels along the diagonal. The extra pixel of radius takes one of those pixels back. The difference, √2 − 1, also shows up around the last slider and the Overall readout in Stacking.</p>
    </details>

    <h4>The corner I left square</h4>
    <p>Look at the joint between Floors and Solve above the tower. One is a tab on the drawing. The other is a button you can press. Cover the lettering and the bottom corners still tell you which is which.</p>
    ${natalieTabJoint(cap,file)}
    <p>Floors and Solve start on the same line and turn on the same seven-pixel radius. The drawing has an eight-pixel radius on three corners. Its upper left is square. I let the Floors tab overlap the top border by one pixel and leave off the tab’s bottom border. On the left I get a continuous vertical line. On the right I need the curve to turn the other way.</p>
    <p>Look at the dark strip to the left of Solve. It’s eight pixels wide. Under the button it’s eight pixels deep. To keep that width through the bend, I put the point of the compass at the center of the button’s lower left corner. I draw the button at seven pixels, open the compass another eight and draw the turn from Floors into the panel at fifteen.</p>
    <p>It’s the same construction as the end of the command bar. This time the thing I’m drawing is the space between the controls.</p>

    <h3 id="nu-stacking" data-chapter="Two drawings">Keeping two drawings in register</h3>

    <p>I spent much of the design process trying to make things line up. Some of the most important work was deciding where they shouldn’t.</p>

    <h4>The line I let slip</h4>
    <p>Go back to the boundary between green and orange in the schedule. Here’s what happens if I make it obey the grid.</p>
    ${natalieRowShares(cap)}
    <p>In the first drawing every divider lands exactly where I’d put a horizontal rule in a table. Studio gets one of four rows, so a quarter of the strip is green. If you read that as a share of 439 apartments, I’ve just drawn about 110 studios. The brief asks for 79.</p>
    <p>Choose <em>Apartment count</em>. The first divider slips up through the Studio row. Green gets 79 of 439 apartments, just under 18%. The type names still need equal room to be read. The colors need room in proportion to how many homes they represent.</p>
    <p>That distinction gets harder to see when the strip turns a corner.</p>

    <h4>From one row to 42 floors</h4>
    <p>Replay the move from Program to Stacking. This time watch the green. It runs down the schedule from the top and across each floor from the left. The crown of the tower reads <em>17%</em>. We asked for <em>18%</em>. Have we almost got it right?</p>
    <figure class="nu-panel nu-stack" data-replay>
      <div class="nu-tools"><span>Program to Stacking · ¼ speed</span><button type="button"></button></div>
      ${panel('stacking',1032,'The green portion at the left of each floor is 17 percent. At the foot of the tower the solid green band is much wider than the hatched one.')}
      ${cap('The four zones run from Podium to Crown. Compare the green at the left of a floor with the green in the solid row at the foot of the tower.')}
    </figure>
    <p>One alignment lasts through the whole animation. Program is 433 pixels tall. Stacking is 908. The bar below them is only 50. All three turn 25 pixels from the left edge. The bar gets that radius from half its height. The panel keeps it fixed while it grows. Watch the bottom left on the replay. The whole tower rises while that corner hardly seems to move.</p>
    <details class="nu-engineering">
      <summary>Inside the animation · The part Windows can see</summary>
      <p>Natalie draws the panel in a web view over Rhino. A click inside the panel belongs to Natalie. A click in the space around it should reach the model. The outline we give Windows for that job also cuts off anything painted outside it.</p>
      <p>If I give Windows the rectangle I measure when I press Next and leave it there, Windows clips the top 475 pixels of the tower.</p>
      ${natalieMotion(cap,file)}
      <p>I let the new contents lay themselves out at full height straight away. A <code>ResizeObserver</code> measures that inner box. Its parent clips the contents and animates to the measured height over 240 milliseconds. Keeping the inner box from shrinking matters. Otherwise the observer can start measuring the animation it just set off.</p>
      <p>The contents fade in and rise just ten pixels over 220 milliseconds. The frame does nearly all the traveling. Drag the slider to 48 milliseconds, a fifth of the way through. The frame has already covered 320 of its 475 pixels. That leaves most of the time for the last third of the move.</p>
      <p>During the transition I give Windows enough room for both the current frame and its destination. If the viewport is short, the panel and the bar then scale down together so you can still see the crown. Once the panel settles I give the spare space back to Rhino.</p>
      <p>Here’s a way to test the last frame. Press Back, then click a window on the Rhino model where the panel used to be. If the animation finished its job, you’ve selected the window.</p>
    </details>

    <p>Here color does the work of a projection line on a drawing sheet. Studio appears just once in the legend. I can find it on all 42 floors. The vertical mix strip in Program and the horizontal strips in Stacking all turn on the same six-pixel radius.</p>
    ${natalieMixCorners(cap,file)}
    <p>In the tower itself I round each strip once and clip all the colors to it. Rounding each color separately would cut little bites out of the silhouette wherever two types meet. At this scale I’d be drawing a very convincing pair of recesses in the façade.</p>

    <h4>Two square meters, 65 apartments</h4>
    <p>Green still means Studio. What changed in that quarter turn was the denominator. In the schedule, 18% is a share of the <em>apartments</em>. On a floor, 17% is a share of the <em>area</em>.</p>
    <p>Give studios 17% of a 796 m² floor and you have about 135 m². At 38 m² each, that’s 3.56 studios. The initial layout rounds to four. Four out of twelve apartments on the floor is a third.</p>
    <p>The example opens with 42 identical floors. Repeat that floor 42 times and you have <em>168 studios</em>. The brief asked for 79.</p>
    ${natalieMix(cap)}
    <p>The schedule adds up to 33,430 m². The first stack comes to 33,432 m². Both slightly exceed the project target of 33,420 m², which is why the summary reports the stack as 12 m² over. Against the schedule itself, the difference is the size of a closet.</p>
    <p>Switch to <em>Apartments</em> and the ends of the bars move apart. We’ve gained 89 studios and 30 one-bedroom apartments. We’ve lost 40 two-bedroom and 14 three-bedroom apartments. That’s where the extra 65 homes came from.</p>
    <figure class="nu-results">
      ${natalieDetail(file,'results',765,202,'204 17 547 162','The solid green studio band widens to 168 units from the hatched program band of 79 units.')}
      ${cap('The comparison at the foot of the tower. Both rows span 100% of their own totals. The solid row shows the current stack, the hatched row the brief.')}
    </figure>
    <p>That’s why I draw the mix again at the foot of the tower. Both rows count apartments. Follow the green ribbon up from the hatched row. The 79 we started with has become 168. I can see the trade before I even press Solve.</p>
    <p>That’s the kind of harmony I want in a design tool. The two drawings agree about where to look. That makes it easy to see where the building disagrees with the brief.</p>

    <aside class="article-notes"><p>The interface views come from Natalie’s web overlay in a browser test build. The live editor runs the Program step of Unit Stacking. The diagrams use the app’s layout measurements in CSS pixels. The tower is the 42-story example before optimization. Command bar icons from <a href="https://lucide.dev/">Lucide</a>.</p></aside>
    ${related({related:new Set([bySlug('natalie'),bySlug('unit-stack-calculation')])})}
  `);

  const index=article.querySelector('.nu-index');
  for(const heading of article.querySelectorAll('[data-chapter]')){
    const link=document.createElement('button');
    link.type='button';
    link.textContent=heading.dataset.chapter;
    link.setAttribute('aria-controls',heading.id);
    link.onclick=()=>{
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:'start'});
    };
    index.append(link);
  }

  const hero=article.querySelector('.nu-hero img');
  const toggle=article.querySelector('.nu-hero button');
  function playBar(play){
    hero.src=file(play?'bar.gif':'focus.png');
    setPlaybackAction(toggle,play?'Stop':'Play');
    toggle.onclick=()=>playBar(!play);
  }
  playBar(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  const stopReplays=setupNatalieReplays(article,file);
  setupNatalieRowShares(article);
  const stopRail=setupNatalieRail(article);
  const stopProgram=setupNatalieStudio(article);
  setupNatalieDetails(article);
  setupNatalieRadiusMap(article);
  setupNatalieVignettes(article);
  setupNatalieCornerLab(article);
  setupNatalieMix(article);
  setupNatalieMotion(article);
  return ()=>{stopRail();stopProgram();stopReplays()};
}

// All layout coordinates are CSS pixels in the original overlay. The source
// captures are at 2x, with the same 32 px gutter around the two panels.
function natalieOpening(file){
  return `<div class="nu-preview" data-replay>
    <div class="nu-stage" role="img" aria-label="Unit Stacking opens from the command bar. The schedule becomes the tower and returns to the bar.">
      <div class="nu-camera">
        <div class="nu-rising"><canvas width="1584" height="1816"></canvas></div>
        <div class="nu-dock"><canvas width="1584" height="100"></canvas></div>
      </div>
      ${['start-rest','start-hover','program','stacking'].map(name=>
        `<img hidden src="${file(name+'.png')}" alt="">`).join('')}
    </div>
    <div class="nu-tools">
      <div class="nu-chapters" role="group" aria-label="Inspect a stage">
        ${['Command bar','01 Program','02 Stacking'].map((name,i)=>`<button type="button" data-stage="${i}">${name}</button>`).join('')}
      </div>
      <div class="nu-playback">
        <label class="nu-rate">
          <span class="nu-rate-value" aria-hidden="true">1×</span>
          <span class="nu-rate-track">
            <span class="nu-rate-stops" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <input type="range" class="nu-speed" min="0.25" max="1" step="0.25"
              value="1" aria-label="Playback speed" aria-valuetext="1×">
          </span>
        </label>
        <button class="nu-play" type="button"></button>
      </div>
    </div>
  </div>`;
}

function setupNatalieOpening(article){
  const opening=article.querySelector('.nu-preview');
  const stage=opening.querySelector('.nu-stage');
  const camera=opening.querySelector('.nu-camera');
  const dock=opening.querySelector('.nu-dock');
  const card=opening.querySelector('.nu-rising');
  const buttons=opening.querySelectorAll('[data-stage]');
  const play=opening.querySelector('.nu-play');
  const speed=opening.querySelector('.nu-speed');
  const rateValue=opening.querySelector('.nu-rate-value');
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sources=[...stage.querySelectorAll('img')];
  const stops=[0,1750,3995];
  const duration=5900;
  let time=still?stops[2]:0;
  let rate=1,seek=null;
  let start,frame,observer,paint,disposed=false;
  let playback=still?'inspect':'ready',visible=true;
  let lastPose;

  // A critically damped response tapered to land at zero velocity.
  // Reversals settle into their destination with the same response as entry.
  function response(begin,end,tower=false){
    if(time<=begin)return 0;
    if(time>=end)return 1;
    const t=(time-begin)/(end-begin);
    // Spread the larger height change over more of the interval so the
    // schedule can resolve into floor plates before the frame settles.
    if(tower)return 1-(1-t)**3*(1+3*t)/(1+2*t*t);
    return 1-(1+6*t)*Math.exp(-6*t)*(1-t*t)**2;
  }
  // Each interval describes one part of the same morph, in order:
  // resting bar, lit command, open Program, full tower.
  function pose(){
    if(!seek)return response(150,350)+response(390,865)+response(1750,2370,true)
      -response(3995,4615,true)-response(5100,5575)-response(5580,5780);
    for(const leg of seek.legs){
      if(time<leg.end)return leg.from+(leg.to-leg.from)*response(leg.begin,leg.end,leg.tower);
    }
    return seek.target;
  }
  function draw(){
    const position=pose();
    const open=Math.min(1,Math.max(0,position-1));
    const stack=Math.max(0,position-2);
    const hover=Math.min(1,position);
    const active=seek?seek.index:stack>=.5?2:open>=.5?1:0;
    if(opening.dataset.step!==String(active)){
      opening.dataset.step=active;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
    }
    if(position===lastPose)return;
    lastPose=position;
    const width=581+211*open;
    const height=433*open+475*stack;
    dock.style.width=card.style.width=width+'px';
    card.style.height=height+'px';
    if(paint)paint(width,height,open,stack,hover);
  }
  function fit(){
    const scale=Math.min(stage.clientWidth/856,stage.clientHeight/1032);
    camera.style.setProperty('--nu-fit',scale);
    // Sample at display resolution, including on high-density screens.
    if(!scale)return;
    const density=Math.min(2,scale*window.devicePixelRatio);
    for(const canvas of stage.querySelectorAll('canvas')){
      canvas.width=Math.ceil(792*density);
      canvas.height=Math.ceil((canvas.parentElement===card?908:50)*density);
    }
    lastPose=null;
    draw();
  }
  function tick(now){
    time=Math.max(0,now-start)*rate;
    if(seek&&time>=seek.duration){
      settle(seek.index);
      return;
    }
    if(!seek)time%=duration;
    draw();
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    // A tab animates to one pose without starting the playback loop.
    const looping=playback==='loop';
    if(visible&&(looping||(playback==='inspect'&&seek))){
      start=performance.now()-time/rate;
      frame=requestAnimationFrame(tick);
    }
    const label=looping?'Pause':playback==='paused'&&time?'Resume':'Play';
    setPlaybackAction(play,label);
  }
  function settle(index){
    seek=null;
    time=stops[index];
    sync();
    draw();
  }
  function select(index){
    playback='inspect';
    // Start exactly where the last frame left off, even after a reversal.
    // Skip the loop's reading holds and travel through the intermediate poses.
    let from=pose();
    const target=[0,2,3][index];
    if(still||from===target)return settle(index);
    const legs=[];
    let begin=0;
    while(from!==target){
      const to=from<target?Math.floor(from)+1:Math.ceil(from)-1;
      const part=Math.floor(Math.min(from,to));
      const span=[90,275,350][part];
      const end=begin+span*Math.sqrt(Math.abs(to-from));
      legs.push({from,to,begin,end,tower:part===2});
      begin=end;
      from=to;
    }
    seek={index,target,legs,duration:begin};
    time=0;
    draw();
    sync();
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(i));
  speed.oninput=()=>{
    rate=speed.valueAsNumber;
    rateValue.textContent=rate+'×';
    speed.setAttribute('aria-valuetext',rateValue.textContent);
    sync();
  };
  play.onclick=()=>{
    playback=playback==='loop'?'paused':'loop';
    sync();
  };
  const resize=new ResizeObserver(fit);
  resize.observe(stage);
  fit();
  draw();
  sync();
  if('IntersectionObserver' in window){
    visible=false;
    observer=new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].intersectionRatio>=.9;
      sync();
    },{threshold:.9});
    observer.observe(dock);
  }
  // Wait for both screens to decode before starting the first cycle.
  if(window.CanvasRenderingContext2D){
    Promise.all(sources.map(img=>img.decode())).then(()=>{
      if(disposed)return;
      paint=natalieOpeningPainter(card.querySelector('canvas'),dock.querySelector('canvas'),sources);
      lastPose=null;
      draw();
      if(playback==='ready')playback='loop';
      sync();
    }).catch(()=>{
      // Leave the reader a usable view if a capture cannot be decoded.
      if(disposed)return;
      playback='paused';
      sync();
      const poster=sources[3];
      poster.hidden=false;
      poster.alt='Unit Stacking in Natalie';
      stage.replaceChildren(poster);
      opening.querySelector('.nu-tools').hidden=true;
    });
  }
  return ()=>{
    disposed=true;
    cancelAnimationFrame(frame);
    observer?.disconnect();
    resize.disconnect();
  };
}

// Draw independently laid out pieces of the real UI. The resting frames
// come straight from the captures. Text always keeps its aspect ratio.
function natalieOpeningPainter(cardCanvas,barCanvas,images){
  const card=cardCanvas.getContext('2d');
  const bar=barCanvas.getContext('2d');
  const rest=[images[0],12,12],lit=[images[1],12,12];
  const program=[images[2],32,32],tower=[images[3],32,32];
  const footer=[images[2],32,475],finish=[images[3],32,950];
  const controls=natalieProgramControls();
  const mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(t,a,b)=>{
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const context=(ctx,width,height)=>{
    const h=ctx===card?908:50;
    ctx.setTransform(ctx.canvas.width/792,0,0,ctx.canvas.height/h,0,0);
    ctx.imageSmoothingQuality='high';
    ctx.clearRect(0,0,792,h);
    ctx.translate((792-width)/2,h-height);
  };
  function piece(ctx,[image,left,top],x,y,w,h,dx=x,dy=y,scale=1,alpha=1){
    if(alpha<=0||scale<=0)return;
    ctx.globalAlpha=alpha;
    ctx.drawImage(image,2*(left+x),2*(top+y),2*w,2*h,dx,dy,w*scale,h*scale);
    ctx.globalAlpha=1;
  }
  function surface(ctx,x,y,w,h,r,color,stroke,weight=1){
    if(w<=0||h<=0)return;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fillStyle=color;
    ctx.fill();
    if(stroke){
      ctx.strokeStyle=stroke;
      ctx.lineWidth=weight;
      ctx.stroke();
    }
  }
  function drawBar(width,open,stack,hover){
    context(bar,width,50);
    if(!open){
      piece(bar,rest,0,0,581,50);
      piece(bar,lit,0,0,581,50,0,0,1,hover);
      return;
    }
    if(open===1&&(stack===0||stack===1)){
      piece(bar,stack?finish:footer,0,0,792,50);
      return;
    }
    // The wordmark keeps its right inset. The expanding selection and
    // neighboring controls share the same horizontal coordinate system.
    const end=width-135.8;
    surface(bar,0,0,end+20,50,0,'#141414');
    piece(bar,footer,656.2,0,135.8,50,end,0);
    if(open<1){
      const fade=1-ramp(open,0,.44);
      piece(bar,lit,0,0,150,50,0,0,1,fade);
      piece(bar,lit,294,0,151,50,294+open*180,0,1,fade);
      const x=mix(150,219.375,open);
      const w=mix(144,164.8125,open);
      const shade=Math.round(146-126*open);
      surface(bar,x+1,7,w-2,36,18,`rgb(${shade} ${shade} ${shade})`,'#646464',2);
      piece(bar,lit,150,6,144,38,x+(w-144)/2,6,1,fade);
      piece(bar,footer,233,16,137,18,x+(w-137)/2,16,1,ramp(open,.62,1));
      for(const [bx,bw] of [[7,82],[99,82],[394,165],[569,82]]){
        const k=ramp(open,.32+bx*.00035,1);
        const z=.68+.32*k;
        const cx=(bx+bw/2)*end/656.2;
        piece(bar,footer,bx,5,bw,40,cx-bw*z/2,25-20*z,z,k);
      }
    }else{
      piece(bar,footer,0,0,194,50);
      piece(bar,finish,0,0,194,50,0,0,1,stack);
      // Resize the two center capsules around their moving labels.
      for(const [x,w,to,tw] of [[219.375,164.8125,266,110],[394.1875,164.8125,386,173],[569,82,569,82]]){
        const a=mix(x,to,stack),size=mix(w,tw,stack);
        const reveal=ramp(stack,.34,.7);
        const bright=x===569?1-reveal:x>300?reveal:0;
        const shade=Math.round(20+216*bright);
        surface(bar,a+1,7,size-2,36,18,`rgb(${shade} ${shade} ${shade})`,'#666',2);
        const oldSize=1-.12*reveal,newSize=.88+.12*reveal;
        piece(bar,footer,x+14,16,w-28,18,a+(size-(w-28)*oldSize)/2,25-9*oldSize,oldSize,1-ramp(stack,.22,.51));
        piece(bar,finish,to+14,16,tw-28,18,a+(size-(tw-28)*newSize)/2,25-9*newSize,newSize,ramp(stack,.42,.69));
      }
    }
  }

  function header(width,open,stack){
    const z=.78+.22*open;
    const opacity=ramp(open,.3,.68);
    const y=28*open-28*z;
    piece(card,program,0,0,213,56,0,y,z,opacity);
    piece(card,program,731,0,61,56,width-61*z,y,z,opacity);
    const rail=width/2+75*z;
    piece(card,program,308,0,303,56,rail-163*z,y,z,opacity);
    piece(card,tower,308,0,303,56,rail-163*z,y,z,opacity*ramp(stack,.06,.46));
    surface(card,0,55*open,width,1,0,'#262626');
  }
  function summary(width,open,stack){
    const y=74*open;
    const h=98*open;
    const left=mix(203.5,23,stack)-(792-width)*.32;
    const stats=mix(338.5,304,stack)-(792-width)*.32;
    const end=width-23;
    surface(card,19,y,width-38,h,11,'#0e0e0e','#272727');
    surface(card,left,y+4,end-left,h-8,8,'#1a1a1a','#363636');
    const ready=ramp(open,.4,.92);
    const z=.28+.72*open;
    const middle=y+h/2;
    const top=middle-41*z;
    // The target shrinks into its cell. Keep one copy of each total visible
    // and interpolate its baseline and right edge as the columns reflow.
    const k=ramp(stack,.06,.82);
    const targetSize=z*(1-.44*k);
    piece(card,program,26,109,98,33,26+51*k,middle+(-14+5*k)*z,targetSize,ready);
    piece(card,program,26,90,88,17,28,middle-33*z,z,ready*(1-ramp(stack,0,.4)));
    piece(card,tower,30,110,43,27,30,middle-13,1,ramp(stack,.26,.7));
    piece(card,program,161,119,22,21,38+123*z-27*k,middle-4*z,targetSize,ready);
    if(stack<.3)piece(card,program,28,142,134,6,28,middle+19*z,z,ready*(1-stack/.3));
    const labelX=mix(211,160,stack)-(792-width)*.32;
    piece(card,program,211,82,47,82,labelX,top,z,ready);
    piece(card,program,260,82,74,82,stats-78*z,top,z,ready);
    const axis=mix(483,461,stack)-(792-width)*.65;
    piece(card,program,342,82,280,82,axis-141*z,top,z,ready*(1-ramp(stack,.26,.58)));
    piece(card,tower,308,82,303,82,axis-153,top,1,ramp(stack,.47,.76));
    piece(card,program,632,82,132,82,end-137*z,top,z,ready*(1-ramp(stack,0,.4)));
    piece(card,tower,620,82,144,82,end-149,top,1,ramp(stack,.32,.8));
    card.globalAlpha=ready;
    for(const line of [stats,mix(628,616,stack)])surface(card,line,y+5,1,h-10,0,'#363636');
    if(stack>.32){
      card.globalAlpha=ramp(stack,.32,.55);
      surface(card,152,y+5,1,h-10,0,'#363636');
    }
    card.globalAlpha=1;
  }
  function schedule(width,open,stack){
    const xScale=(width-38)/754;
    const y=190*open;
    const spread=open*(1+stack*.7);
    const fade=1-ramp(stack,0,.36);
    if(!fade)return;
    const put=(x,cy,w,h,k)=>{
      const z=(.58+.42*k)*(1-.18*stack);
      const cx=19+(x+w/2-19)*xScale;
      piece(card,program,x,cy-h/2,w,h,cx-w*z/2,y+(cy-190)*spread-h*z/2,z,k*fade);
    };
    const title=ramp(open,.24,.8);
    for(const [x,w] of [[26,60],[168,32],[420,346]])put(x,209,w,29,title);
    for(const [x,,w,h] of controls.frame.slice(1)){
      card.globalAlpha=fade*title;
      surface(card,19+(x-19)*xScale,y+4*spread,w*xScale,h*spread,8,'#212121','#4a4a4a');
      card.globalAlpha=1;
    }
    for(const [x,w] of [[204,97],[308,103]])put(x,209,w,25,title);
    controls.track.forEach(([x,top,w,h],i)=>{
      const k=ramp(open,.22+i*.07,.84+i*.05);
      const cy=top+h/2;
      put(26,cy,174,32,k);
      put(311.5,cy,97,36,k);
      put(x,cy,w,h,k);
    });
  }

  function mixStrip(width,open,stack,y,h){
    // Grow the strip into the floor plates. The dividers pivot in place,
    // from horizontal to vertical, without rotating any type or icons.
    const turn=ramp(stack,.015,.56);
    const expand=1-(1-stack)**3;
    const x=mix(19+189.5*(width-38)/754,224,expand);
    const w=mix(90.25*open,534,expand);
    if(!w||!h)return;
    card.save();
    card.translate(x,y);
    card.beginPath();
    card.roundRect(0,0,w,h,6);
    card.clip();
    const total=natalieUnits.reduce((sum,row)=>sum+row[3],0);
    const floor=[.17,.28,.26,.29];
    const alpha=ramp(open,.36,.88);
    card.globalAlpha=alpha;
    let share=1;
    for(let i=natalieUnits.length-1;i>=0;i--){
      const [,color,,count]=natalieUnits[i];
      card.fillStyle=color;
      if(i===3)card.fillRect(0,0,w,h);
      else if(turn===0)card.fillRect(0,0,w,h*share);
      else if(turn===1)card.fillRect(0,0,w*share,h);
      else {
        // Preserve the cumulative share on the green side of each divider.
        // A line cuts a triangle near the corner and a trapezoid farther in.
        const a=Math.min(turn,1-turn),b=1-a;
        const p=Math.min(share,1-share);
        const d=p<a/(2*b)?Math.sqrt(2*a*b*p):p*b+a/2;
        const edge=share>.5?1-d:d;
        card.beginPath();
        card.moveTo(0,0);
        card.lineTo(w*edge/turn,0);
        card.lineTo(0,h*edge/(1-turn));
        card.fill();
      }
      share-=mix(count/total,floor[i],turn);
    }
    const labels=ramp(open,.76,1)*(1-ramp(stack,0,.15));
    piece(card,program,208.5,233,90.25,172,0,0,1,labels);
    const rules=ramp(stack,.3,.8);
    if(rules){
      card.globalAlpha=rules;
      for(let level=1;level<42;level++){
        const base=level*h/42;
        const joint=level===12||level===19||level===32;
        const size=joint?3*rules:.8;
        surface(card,0,base-size/2,w,size,0,joint?'#0e0e0e':'#1112');
      }
      card.globalAlpha=1;
    }
    // The captured floor lines take over inside the growing color strip.
    // Keep the zone names separate so the type retains its proportions.
    if(stack>.7){
      card.scale(w/534,h/428);
      piece(card,tower,224,244,534,428,0,0,1,ramp(stack,.7,.94));
    }
    card.restore();
  }
  function floors(stack,chartTop,chartHeight){
    const ready=ramp(stack,.1,.54);
    if(!ready)return;
    // Leave space for the growing tower above the bottom comparison.
    const z=.94+.06*ready;
    piece(card,tower,19,190,754,54,19,190,z,ready);
    card.globalAlpha=ready;
    surface(card,19,chartTop-5,754,chartHeight+5,0,'#0e0e0e');
    card.globalAlpha=1;
    const cuts=[0,122.5,194,328.5,428];
    for(let i=0;i<4;i++){
      const y=chartTop+chartHeight*cuts[i]/428;
      const h=chartHeight*(cuts[i+1]-cuts[i])/428;
      const k=ramp(stack,.18+i*.025,.65+i*.025);
      const labelHeight=Math.min(86,cuts[i+1]-cuts[i]-4);
      const scale=Math.min(.88+.12*k,(h-2)/labelHeight);
      piece(card,tower,22,244+cuts[i]+1,164,labelHeight,22,y+1,scale,k);
      piece(card,tower,193,244+cuts[i+1]-30,28,29,193,y+h-30,1,ramp(stack,.47,.85));
      card.globalAlpha=ready;
      surface(card,22,y,196,1,0,'#393939');
      surface(card,222,y,540,h-3,6,'#191919');
      card.globalAlpha=1;
    }
  }
  function comparison(stack,height){
    // Both mix rows grow from the same centerline. Their horizontal positions
    // and the Overall column stay registered with the floor plates above.
    const y=height-20-194*stack;
    card.save();
    card.globalAlpha=ramp(stack,0,.24);
    surface(card,23,y,746,194*stack,5,'#1b1b1b','#363636');
    card.clip();
    const ink=ramp(stack,.14,.63);
    const scale=.8+.2*ink;
    piece(card,tower,33,710,168,42,33,y+16*stack,scale,ink);
    piece(card,tower,33,755,168,42,33,y+61*stack,scale,ramp(stack,.61,.78));
    piece(card,tower,33,803,168,70,33,y+109*stack,scale,ramp(stack,.67,.9));
    const middle=y+107*stack;
    const gap=12*ramp(stack,.22,.86);
    const upper=middle-gap-32;
    piece(card,tower,224,711,535,46,224,upper-46,1,ramp(stack,.73,.94));
    piece(card,tower,224,789,535,24,224,middle-12,1,ramp(stack,.48,.88));
    piece(card,tower,224,757,535,32,224,upper,1,ink);
    piece(card,tower,224,813,535,32,224,middle+gap,1,ink);
    piece(card,tower,224,845,535,26,224,middle+gap+32,1,ramp(stack,.74,.93));
    card.restore();
  }
  return (width,height,open,stack,hover)=>{
    drawBar(width,open,stack,hover);
    if(!height)return;
    context(card,width,height);
    if(open===1&&(stack===0||stack===1)){
      piece(card,stack?tower:program,0,0,792,height);
      return;
    }
    header(width,open,stack);
    summary(width,open,stack);
    surface(card,19,190*open,width-38,height-209*open,11,'#131313','#262626');
    schedule(width,open,stack);
    // The old strip and the tower share one pair of moving edges. Allocate
    // space for the comparison on every frame, including the first one.
    const chartTop=mix(233*open,244,stack);
    const chartHeight=mix(172*open,428,stack);
    floors(stack,chartTop,chartHeight);
    mixStrip(width,open,stack,chartTop,chartHeight);
    if(stack>0)comparison(stack,height);
    if(stack>.8){
      piece(card,tower,0,0,792,244,0,0,1,ramp(stack,.93,.99));
      piece(card,tower,0,244,792,664,0,height-664,1,ramp(stack,.994,1));
    }else if(stack<.09){
      piece(card,program,0,0,792,433,0,0,1,ramp(open,.993,1)*(1-ramp(stack,0,.09)));
    }
  };
}

function setupNatalieReplays(article,file){
  const stopOpening=setupNatalieOpening(article);
  const panel=article.querySelector('.nu-stack');
  const image=panel.querySelector('img');
  const button=panel.querySelector('button');
  setPlaybackAction(button,'Replay','at ¼ speed');
  let reset;
  function finish(){
    image.onload=image.onerror=null;
    image.src=file('stacking.png');
    button.disabled=false;
  }
  button.onclick=()=>{
    button.disabled=true;
    image.loading='eager';
    image.onload=()=>{
      image.onload=null;
      reset=setTimeout(finish,1700);
    };
    image.onerror=finish;
    image.src=file('expand.gif');
  };
  return ()=>{
    stopOpening();
    image.onload=image.onerror=null;
    clearTimeout(reset);
  };
}

// SVG artwork from Natalie's command bar, with its original Lucide stroke.
const natalieTools=[
  ['AI Envelope','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"></path><path d="M14 2c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2"></path><path d="M20 2c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2"></path><path d="M10 18H5c-1.7 0-3-1.3-3-3v-1"></path><path d="M7 21l3-3-3-3"></path><path d="M16 14h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z"></path></svg>'],
  ['Resi Envelope','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 8 6-3-6-3v10"></path><path d="m8 11.99-5.5 3.14a1 1 0 0 0 0 1.74l8.5 4.86a2 2 0 0 0 2 0l8.5-4.86a1 1 0 0 0 0-1.74L16 12"></path><path d="m6.49 12.85 11.02 6.3"></path><path d="M17.51 12.85 6.5 19.15"></path></svg>'],
  ['Unit Demising','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h18v18H3z"></path><path d="M8 8h8v8H8z"></path></svg>'],
  ['Unit Stacking','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 2 7l10 5 10-5-10-5z"></path><path d="m2 12 10 5 10-5"></path><path d="m2 17 10 5 10-5"></path></svg>'],
  ['Room Layout','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v16H4z"></path><path d="M12 4v16"></path><path d="M4 12h8"></path></svg>'],
  ['Export to Revit','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16"></path><path d="M7 4h6a4 4 0 0 1 0 8H7"></path><path d="M12 12l5 8"></path></svg>']
];

const natalieUnits=[
  ['Studio','#A8DDB8',38,79,4],['1 Bed','#EE8A14',58,138,4],
  ['2 Bed','#BFBBB0',86,124,2],['3 Bed','#C88754',120,98,2]
];

function natalieStudio(cap){
  return `<figure class="nu-panel nu-studio" data-interactive>
    <div class="nu-tools">
      <span>Program · Live</span>
      <div class="nu-views">
        <button type="button" class="nu-zoom" aria-pressed="false">Actual size</button>
        <button type="button" class="nu-reset">Reset</button>
      </div>
    </div>
    <div class="nu-window">
      <div class="nu-viewport"><iframe title="Edit the Unit Stack apartment program" sandbox="allow-scripts" width="856" height="498"></iframe></div>
    </div>
    ${cap('Drag a handle or use the arrow keys. Edit a count, move a divider, or add a type. Reset restores the original 439 apartments. Changes stay in this example.')}
  </figure>`;
}

function setupNatalieStudio(article){
  const figure=article.querySelector('.nu-studio');
  const viewport=figure.querySelector('.nu-viewport');
  const pane=figure.querySelector('.nu-window');
  const frame=figure.querySelector('iframe');
  const zoom=figure.querySelector('.nu-zoom');
  let full=false;
  function fit(){
    const scale=full?1:Math.min(1,pane.clientWidth/856);
    frame.style.transform='scale('+scale+')';
    viewport.style.width=856*scale+'px';
    viewport.style.height=Number(frame.height)*scale+'px';
    zoom.hidden=pane.clientWidth>=856;
    zoom.setAttribute('aria-pressed',full);
    zoom.textContent=full?'Fit panel':'Actual size';
  }
  function resize(event){
    if(event.source!==frame.contentWindow||event.data?.type!=='natalie-program-size')return;
    const {height}=event.data;
    if(Number.isInteger(height)&&height>90&&height<1000){
      frame.height=height;
      fit();
    }
  }
  zoom.onclick=()=>{
    full=!full;
    fit();
    pane.scrollLeft=full?pane.scrollWidth-pane.clientWidth:0;
  };
  const observer=new ResizeObserver(fit);
  observer.observe(pane);
  window.addEventListener('message',resize);
  function loadProgram(){
    frame.src=new URL('natalie-program.html',document.querySelector('script[src$="natalie-story.js"]').src).href;
  }
  figure.querySelector('.nu-reset').onclick=loadProgram;
  loadProgram();
  return ()=>{observer.disconnect();window.removeEventListener('message',resize)};
}

function natalieProgramArea(studioSize){
  return natalieUnits.reduce((sum,[,,size,count],i)=>sum+count*(i===0?studioSize:size),0);
}

function natalieRail(cap,file){
  return `<figure class="nu-rail" data-interactive>
    <div class="nu-board">
      <div class="nu-tools"><span>Tool row</span><span>8 × 48 px</span></div>
      <div class="nu-scale">
        <div class="nu-slots" aria-hidden="true">${Array.from({length:8},(_,i)=>`<span>${i+1}</span>`).join('')}</div>
        <div class="nu-renders">
          ${natalieDetail(file,'rail-base',605,74,'0 0 605 74','Natalie command bar')}
          <div class="nu-layers" aria-hidden="true">
            <div class="nu-glide"><div class="nu-pill"><span class="nu-chip"></span><span class="nu-tool-label"></span></div></div>
            ${natalieTools.map(([name],i)=>`<div class="nu-icon" style="left:${i*12.5}%">${natalieDetail(file,'rail-icons',288,38,`${i*48} 0 48 38`,name)}</div>`).join('')}
            <i data-after="2"></i><i data-after="5"></i>
          </div>
          <div class="nu-track" role="group" aria-label="Inspect a tool in the command bar">
            ${natalieTools.map(([name])=>`<button type="button" aria-label="${name}"></button>`).join('')}
          </div>
        </div>
        <div class="nu-extent"></div>
      </div>
      <output></output>
    </div>
    ${cap('Move onto the row, cross the icons, then leave. The outline fills, the label glides, and the fill recedes around the last tool you selected. Click or tap to change the resting tool.')}
  </figure>`;
}

function setupNatalieRail(article){
  const rail=article.querySelector('.nu-rail');
  const buttons=rail.querySelectorAll('button');
  const icons=rail.querySelectorAll('.nu-icon');
  const rules=rail.querySelectorAll('[data-after]');
  const slots=rail.querySelectorAll('.nu-slots span');
  const track=rail.querySelector('.nu-track');
  const chip=rail.querySelector('.nu-chip');
  const label=rail.querySelector('.nu-tool-label');
  let selected=0;
  let release;
  function show(index,inside=true){
    clearTimeout(release);
    rail.classList.toggle('nu-inside',inside);
    rail.style.setProperty('--at',index);
    chip.innerHTML=natalieTools[index][1];
    label.textContent=natalieTools[index][0];
    buttons.forEach((button,i)=>{
      icons[i].style.transform=i>index?'translateX(200%)':'none';
      icons[i].style.opacity=i===index?0:1;
      button.setAttribute('aria-pressed',i===index);
      // Hit targets take their final positions immediately, so the moving
      // artwork cannot trigger another hover under a stationary pointer.
      button.style.left=(i>index?i+2:i)*12.5+'%';
    });
    for(const rule of rules){
      const after=Number(rule.dataset.after);
      rule.hidden=index===after||index===after-1;
      rule.style.left=(after>index?after+2:after)*12.5+'%';
    }
    slots.forEach((slot,i)=>slot.classList.toggle('lit',i>=index&&i<index+3));
    rail.querySelector('output').textContent=natalieTools[index][0]+' · Cells '+(index+1)+' to '+(index+3);
  }
  function rest(){show(selected,false)}
  track.onpointerleave=e=>{if(e.pointerType==='mouse')rest()};
  track.addEventListener('focusout',e=>{if(!track.contains(e.relatedTarget))rest()});
  buttons.forEach((button,i)=>{
    button.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)};
    button.onfocus=()=>show(i);
    button.onclick=e=>{
      selected=i;
      show(i);
      if(e.pointerType==='touch')release=setTimeout(rest,1000);
    };
  });
  rest();
  return ()=>clearTimeout(release);
}

// Keep callouts in the same coordinate system as their underlying captures.
function natalieDetail(file,name,w,h,view,alt,guides=''){
  return `<svg class="nu-detail" viewBox="${view}" role="img" aria-label="${alt}">
    <image href="${file(name+'.png')}" width="${w}" height="${h}"/>
    <g class="nu-guides">${guides}</g>
  </svg>`;
}

function natalieBarDetails(cap,file){
  const crop=(view,alt,guides)=>natalieDetail(file,'ai-envelope',605,74,view,alt,guides);
  return `<figure class="nu-drawing nu-radii">
    <div class="nu-tools"><span>Command bar · Details</span><button type="button" aria-pressed="true">Hide guides</button></div>
    <div class="nu-twins">
      <div>${crop('0 0 169 74','Three concentric arcs around the center of the Combine icon.',`
        <path d="M37 5V69M5 37H54" stroke-dasharray="1 1"/>
        <circle cx="37" cy="37" r="25"/><circle cx="37" cy="37" r="19"/><circle cx="37" cy="37" r="13"/>
        <path d="M37 37L19.32 19.32M37 37L46.5 20.55M37 37L25.74 43.5"/>
        <rect x="28" y="28" width="18" height="18" stroke-dasharray="1 1"/>`)}
        <h4>One center</h4>
        <p>The outer radius is 25 px. Two 6 px steps bring it down to 19 and 13. The 18 px Lucide icon sits on the same center.</p>
      </div>
      <div>${crop('350 0 97 74','The export and overflow icon boxes sit 19 pixels from opposite sides of the divider.',`
        <rect x="369" y="28" width="18" height="18"/><rect x="429" y="29" width="16" height="16"/>
        <path d="M387 27V16M406 25V16M410 25V16M429 28V16M387 18H406M410 18H429"/>
        <text x="396.5" y="15">19</text><text x="419.5" y="15">19</text>
        <path d="M402 26V57M422 23V57M406 49V57M410 49V57M402 55H406M410 55H422"/>
        <text x="404" y="61">4</text><text x="416" y="61">12</text>`)}
        <h4>Unequal margins</h4>
        <p>The R sits in a 48 px cell. The three dots get 30 px. A 4 px margin on one side and 12 on the other leave 19 px on each side of the rule, measured to the icon boxes.</p>
      </div>
    </div>
    ${cap('The left end and the divider, enlarged. Hide the construction lines to judge the spacing by eye.')}
  </figure>`;
}

function natalieType(cap,file){
  const samples=[
    ['ai-envelope',605,74,'471 23 76 28','NATALIE','Archivo','13 px · 600 · +0.09 em','Wordmark'],
    ['ai-envelope',605,74,'53 23 80 28','AI Envelope','IBM Plex Sans','12.5 px · 600 · −0.01 em','Tool label'],
    ['schedule',762,238,'22 55 78 28','Studio','Helvetica Neue LT Std','14 px · Medium','Apartment type'],
    ['target',322,102,'7 36 103 36','33,420','Geist Mono','25 px · 300','Data']
  ];
  return `<figure class="nu-type">
    ${samples.map(([id,w,h,view,text,face,spec,role])=>`<div>
      <div>${natalieDetail(file,id,w,h,view,text)}</div>
      <div><small>${role}</small><h4>${face}</h4><span>${spec}</span></div>
    </div>`).join('')}
    ${cap('Four samples from the running interface. Sizes refer to the original controls. The specimens are enlarged for comparison.')}
  </figure>`;
}

function natalieInsets(file){
  // Each crop is 36 CSS pixels across. Measure outside edge to outside edge.
  const details=[
    ['readout','Summary','Right edge of the readout',28,32,0],
    ['percent','Mix Unit','Left edge of the % button',4.5,8.5,0],
    ['count','Unit Count','Left edge of the # button',4,8,0],
    ['count-left','Last count','Left edge of the field for 98',4.25,8.25,1]
  ];
  return `<div class="nu-insets nu-joint">${details.map(([id,title,note,x,end,y])=>{
    const mid=y?13:20;
    const tick=`M${x} ${mid}h4m-4 -1v2m4 -2v2`;
    const guides=`<rect x="${x}" y="${mid-5}" width="4" height="10" fill="#ff7448" fill-opacity=".19" stroke="none"/>
      <path d="M${x} ${mid-6}v12M${end} ${mid-6}v12" stroke-dasharray=".5 .35"/>
      <path d="${tick}" stroke="#fff" stroke-width=".2"/>`;
    return `<div>${natalieDetail(file,'macro-'+id,36,33,`0 ${y} 36 32`,note+' inset by four pixels',guides)}
      <div><b>${title}</b><span>4 px</span></div><p>${note}</p></div>`;
  }).join('')}</div>`;
}

function natalieGrid(cap,file){
  // All guides use the panel origin. The readout starts at 203.46875.
  // The mix track starts at 207.5, but its ::before extends 4px to the left.
  const detail=natalieDetail(file,'program-grid',792,433,'0 0 792 433','Program panel with selectable guides for the shared edges and the schedule rows.',`
    <g class="nu-shared">
      <g class="nu-datum">
        <rect x="19" y="55.56" width="754" height="18"/>
        <rect x="19" y="172" width="754" height="18"/>
      </g>
      <path d="M19 3V430M773 3V430M9 73.56H783M9 172H783M9 190H783M9 414H783"/>
      <path d="M30 65V424" stroke="#fff" stroke-dasharray="4 4"/>
      <path d="M19 84.56a11 11 0 0 1 11 -11M19 201a11 11 0 0 1 11 -11M19 161a11 11 0 0 0 11 11M19 403a11 11 0 0 0 11 11" stroke="#fff"/>
      ${[84.56,161,201,403].map(y=>`<circle cx="30" cy="${y}" r="1.7" fill="#fff" stroke="none"/>`).join('')}
      <path class="nu-seam" d="M203.47 64V168L203.5 194V424"/>
      <circle class="nu-seam" cx="203.47" cy="168" r="3.5"/>
      <circle class="nu-seam" cx="203.5" cy="194" r="3.5"/>
      <path d="M78 55.56H90M84 55.56V73.56M84 172V190"/>
      <text x="103" y="69">18</text><text x="103" y="185">18</text>
    </g>
    <g class="nu-rows">
      <g class="nu-datum">
        ${[195.5,299.75,408.5].map(x=>`<rect x="${x}" y="196" width="12" height="210"/>`).join('')}
        ${[268,314,360].map(y=>`<rect x="30" y="${y}" width="735" height="10"/>`).join('')}
      </g>
      <path d="M29 232H774M29 268H774M29 314H774M29 360H774M29 406H774" stroke-dasharray="4 4"/>
      ${[30,195.5,207.5,299.75,311.75,408.5,420.5,765].map(x=>`<path d="M${x} 183V417"/>`).join('')}
      <path d="M23 232V268M20 232H26M20 268H26"/>
    </g>
  `);
  return `<figure class="nu-drawing nu-grid" data-interactive data-grid="shared">
    <div class="nu-tools">
      <div class="nu-views" role="group" aria-label="Program layout guides">
        <button type="button" data-view-grid="shared" aria-pressed="true">Panel</button>
        <button type="button" data-view-grid="joint" aria-pressed="false">4 px insets</button>
        <button type="button" data-view-grid="rows" aria-pressed="false">Rows</button>
      </div>
      <button type="button" aria-pressed="true">Hide guides</button>
    </div>
    ${detail}
    ${natalieInsets(file)}
    <div class="nu-stats nu-shared"><span><b>19 px</b>Side inset</span><span><b>30 px</b>Corner axis</span><span><b>18 px</b>Vertical gap</span></div>
    <div class="nu-stats nu-rows"><span><b>36 px</b>Control height</span><span><b>10 px</b>Row gap</span><span><b>12 px</b>Column gap</span></div>
    ${cap('Panel shows the lines shared by both grids. The four close-ups use the same scale. Each orange strip includes one pixel of border and three pixels of clear space.')}
  </figure>`;
}

function natalieControls(cap,file){
  return `<figure class="nu-controls" data-interactive>
    <div class="nu-twins">
      <div>${natalieDetail(file,'grip',120,90,'8 13 100 66','The highlighted mix divider has a 3 pixel stroke and a 15 pixel target.',`
        <rect x="13" y="38.44" width="90.25" height="15" fill="#27271e" fill-opacity=".09" stroke-dasharray="1 1"/>
        <path d="M13 38.44H103.25M13 53.44H103.25"/>`)}
        <h4>A thin line with a large target</h4>
        <p>The visible grip is 3 px high. Its target is 15 px high and spans the full width of the strip. On hover the grip brightens and grows from 66% to 82% of the width.</p>
      </div>
      <div>${natalieDetail(file,'schedule',762,238,'294 42 104 68.64','The Studio count has a numeric input between two arrow controls.',`
        <path d="M319.25 51V87M370 51V87" stroke-dasharray="1 1"/>`)}
        <h4>Three ways into a count</h4>
        <p>Click a chevron for one more or one fewer. Select the center to type a count. Unit Stack, Unit Demising and Room Layout all use the same stepper.</p>
      </div>
    </div>
    <div class="nu-tools" role="group" aria-label="Inspect the studio area slider"><span>Studio · m²</span>
      ${[28,38,52].map(n=>`<button type="button" aria-pressed="${n===38}">${n}</button>`).join('')}
    </div>
    ${[28,38,52].map(n=>`<div class="nu-change"${n!==38?' hidden':''}>
      ${natalieDetail(file,'delta'+n,424,92,'0 0 424 92','Program totals for '+n+' square meter studios')}
      <img width="355" height="46" src="${file('limit'+n+'.png')}" alt="Studio area set to ${n} square meters">
    </div>`).join('')}
    <output></output>
    ${cap('Try the two limits. The area above changes while the count stays at 439. Below, the fill travels to the end of the scale. The value stops short so all 46 pixels of the handle stay in view.')}
  </figure>`;
}

function nataliePalette(cap,file){
  const row=(name,colors)=>`<div class="nu-swatches" aria-label="${name}">${colors.map(([role,hex,ink])=>
    `<div style="background:${hex};color:${ink}"><b>${role}</b><span>${hex}</span></div>`).join('')}</div>`;
  return `<figure class="nu-color">
    <div class="nu-studio-detail">
      ${natalieDetail(file,'macro-studio',78,46,'0 0 78 46','The 28 square meter minimum and dashed underline at the rounded end of the Studio track.')}
      ${natalieDetail(file,'macro-38',78,46,'0 0 78 46','The 38 square meter handle in dark numerals on solid celadon, with the filled and unfilled track behind it.')}
    </div>
    ${row('Panel surfaces and text',[['Recess','#0D0D0D','#F0EDE8'],['Readout','#1A1A1A','#F0EDE8'],['Column','#212121','#F0EDE8'],['Primary text','#F0EDE8','#0D0D0D']])}
    ${row('Apartment types',natalieUnits.map(([label,hex],i)=>[label,hex,['#102A18','#2A1606','#1F1C16','#28160B'][i]]))}
    <div class="nu-states">
      ${[['step',120,34,'Current step','Lime · #D2FE05'],['actions',186,48,'Available and disabled','Outline · 2 px'],['next',94,46,'Primary action','Ivory · #F0EDE8']].map(([id,w,h,alt,key])=>
        `<div><img loading="lazy" src="${file(id+'.png')}" width="${w}" height="${h}" alt="${alt}"><span>${key}</span></div>`).join('')}
    </div>
    ${cap('Two details of the Studio slider, enlarged at the same scale. The palette below pairs each apartment color with its own dark lettering. The bottom row shows how the panel distinguishes status, availability and the primary action.')}
  </figure>`;
}


// CSS border boxes in the Program capture, including the painted extents
// of both column frames drawn by ::before.
function natalieProgramControls(){
  const rows=[232,278,324,370];
  const handles=[545.875,539.34375,543.703125,556.703125];
  return {
    frame:[[203.46875,77.5625,565.53125,90.4375],[203.5,194,100.25,216],[307.75,194,104.75,216]],
    card:[[19,73.5625,754,98.4375],[19,190,754,224]],
    heading:[[207.5,198,22,22],[311.75,198,22,22]],
    count:rows.map(y=>[311.75,y,96.75,36]),
    track:rows.map(y=>[420.5,y,344.5,36]),
    handle:rows.map((y,i)=>[handles[i],y+6,46,24]),
    type:[[173.5,198,22,22],...rows.map(y=>[173.5,y+7,22,22])]
  };
}

function natalieRadiusMap(cap,file){
  const {heading,count,track,type,frame,card}=natalieProgramControls();
  const boxes={
    4:[...type,...heading,...count,...track],
    8:frame,
    11:card
  };
  const family=(r)=>boxes[r].map(([x,y,w,h])=>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`).join('');
  const path=(d)=>`<path class="nu-project" d="${d}"/>`;
  const routes=[
    ['across','Across','406 − 402 = 4 px','The count field sets the height of the center. Follow the orange line to the last slider.',`
      <rect x="307.75" y="194" width="104.75" height="216" rx="8"/>
      <rect x="311.75" y="370" width="96.75" height="36" rx="4"/>
      <circle cx="404.5" cy="402" r="3"/>
      ${path('M404.5 402H761')}`],
    ['down','Down','765 − 761 = 4 px','The readout sets the horizontal position of the center. Follow the blue line down.',`
      <rect x="203.46875" y="77.5625" width="565.53125" height="90.4375" rx="8"/>
      <circle cx="761" cy="160" r="3"/>
      ${path('M761 160V402')}`],
    ['both','Both','Center (761, 402)','The two lines meet at the center of the slider’s lower right curve.',`
      <rect x="420.5" y="370" width="344.5" height="36" rx="4"/>
      <circle cx="761" cy="402" r="8" class="nu-target"/>
      <circle cx="761" cy="402" r="2.4"/>`]
  ];
  const families=[
    ['four','4 px','15 controls','The add and remove buttons, both heading icons, four count fields and four sliders.',family(4)],
    ['eight','8 px','3 frames','The readout shares its radius with the frames around Mix Unit and Unit Count.',family(8)],
    ['eleven','11 px','2 panels','The summary and the schedule share both outside edges and all four turns.',family(11)]
  ];
  const modes=[...routes,...families];
  const controls=(name,list)=>`<div role="group" aria-label="${name}">
    ${list.map(([id,label])=>`<button type="button" data-trace="${id}" aria-pressed="${id==='across'}">${label}</button>`).join('')}
  </div>`;
  const layers=modes.map(([id,,,,drawing])=>`<g data-lines="${id}">${drawing}</g>`).join('');
  return `<figure class="nu-trace" data-interactive data-route="across">
    <div class="nu-tools">${controls('Trace the slider corner',routes)}${controls('Highlight matching radii',families)}</div>
    ${natalieDetail(file,'program-grid',792,433,'0 0 792 433','Two projections locate the bottom right slider corner. Choose a radius to highlight matching controls.',layers)}
    <div class="nu-trace-notes" aria-live="polite">
      ${modes.map(([id,,value,text])=>`<div data-reading="${id}"${id==='across'?'':' hidden'}><b>${value}</b><span>${text}</span></div>`).join('')}
    </div>
    ${cap('Trace the corner across the row or down from the summary. Choose a radius to see where else it occurs. Measurements start at the top left of the window.')}
  </figure>`;
}

function setupNatalieRadiusMap(article){
  const figure=article.querySelector('.nu-trace');
  const buttons=figure.querySelectorAll('[data-trace]');
  const notes=figure.querySelectorAll('[data-reading]');
  for(const button of buttons)button.onclick=()=>{
    const route=button.dataset.trace;
    figure.dataset.route=route;
    buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
    notes.forEach(note=>note.hidden=note.dataset.reading!==route);
  };
}

// Corner studies use CSS pixels in the open, unscaled overlay. Orange follows
// the outside edge of a border. Blue follows the nested control's border box.
function natalieCenters(cap,file){
  return `<figure class="nu-drawing nu-centers">
    <div class="nu-tools"><span>Shared centers</span><button type="button" aria-pressed="true">Hide guides</button></div>
    <div class="nu-twins">
      <div>
        ${natalieDetail(file,'corner-footer',124,106,'0 0 112 100','The panel and bar have vertically aligned 25 px radii. Cancel shares the center of the left end of the bar.',`
          <path d="M8 2V13A25 25 0 0 0 33 38H63M65 48H33A25 25 0 0 0 33 98H65"/>
          <path class="nu-inner" d="M60 55H33A18 18 0 0 0 33 91H60"/>
          <path class="nu-fine" d="M33 2V99M4 13H39M4 73H40M33 13L15.32 30.68M33 73L15.32 55.32"/>
          <circle cx="33" cy="13" r="1"/><circle cx="33" cy="73" r="1"/>
          <text x="49" y="34">R25</text><text x="49" y="63">R18</text>`)}
        <h4>The end of the bar</h4>
        <p>The panel turns 25 px from its left edge. Right below, the 50 px bar turns on the same axis. Cancel starts 7 px in and turns through a radius of 18.</p>
      </div>
      <div>
        ${natalieDetail(file,'macro-count',36,33,'1 1 33.6 30','The top left of the Unit Count frame and the hash icon box turn around the same point.',`
          <g transform="translate(4 4)" stroke-width=".135">
            <path d="M0 23V8A8 8 0 0 1 8 0H27"/>
            <path class="nu-inner" d="M4 23V8A4 4 0 0 1 8 4H22"/>
            <path class="nu-fine" d="M-2 8H10M8 -2V10M8 8L2.343 2.343" stroke-dasharray=".65 .5"/>
            <circle cx="8" cy="8" r=".32"/>
            <path d="M0 17H4M0 16V18M4 16V18M17 0V4M16 0H18M16 4H18"/>
          </g>`)}
        <h4>The head of a column</h4>
        <p>The orange arc has a radius of 8 px and the blue one 4 px. Their common center is 8 px from the top and left edges of the frame.</p>
      </div>
    </div>
    ${cap('The dashed lines locate the compass points. The bar and Cancel share one. The panel above them has its own, directly in line.')}
  </figure>`;
}

function natalieTangents(cap,file){
  function strip(y,bottom,inset,radius,label,description,trial=false){
    const edge=773-inset;
    const turn=edge-radius;
    const guides=`
      <path d="M699 ${bottom}H762a11 11 0 0 0 11 -11v-26"/>
      <path class="nu-inner" d="M699 ${bottom-inset}H${turn}a${radius} ${radius} 0 0 0 ${radius} -${radius}v-24"/>
      <path class="nu-fine" d="M761 ${y}v52M762 ${y}v52"/>
      <circle class="nu-inner" cx="${turn}" cy="${bottom-inset}" r=".85"/>
      <circle cx="762" cy="${bottom}" r=".85"/>
      <path class="nu-inner" d="M${turn} ${bottom-inset-radius}h${radius}M${turn} ${bottom-inset-radius}v${radius}"/>
      ${trial?`<path class="nu-fine" d="M${turn} ${y}v52"/>`:''}`;
    const plate=trial
      ?natalieDetail(file,'slider-eight',159,52,'0 0 159 52',description,`<g transform="translate(-622 -${y})">${guides}</g>`)
      :natalieDetail(file,'program-grid',792,433,'622 '+y+' 159 52',description,guides);
    return `<div class="nu-strip">
      ${plate}
      <div><h4>${label}</h4><p>${description}</p><code>${edge} − ${radius} = ${turn} px</code></div>
    </div>`;
  }
  return `<figure class="nu-drawing nu-tangents" data-interactive>
    <div class="nu-tools">
      <div class="nu-views" role="group" aria-label="Compare the last slider’s corner radius">
        <button type="button" data-slider-radius="4" aria-pressed="true">4 px</button>
        <button type="button" data-slider-radius="8" aria-pressed="false">8 px</button>
      </div>
      <button type="button" aria-pressed="true">Hide guides</button>
    </div>
    ${strip(126,172,4,8,'Summary','The readout turns eight pixels before its right edge.')}
    <div class="nu-slider-cuts" aria-live="polite">
      <div data-cut="4">${strip(368,414,8,4,'Slider · As built','The slider turns directly below the readout. The blue dots line up.')}</div>
      <div data-cut="8" hidden>${strip(368,414,8,8,'Slider · Experiment','The right edge stays put. The blue dot moves four pixels to the left.',true)}</div>
    </div>
    ${cap('Two cuts from Program at the same scale. Switch the slider from 4 to 8 px. Only its corner radius changes in the experimental rendering.')}
  </figure>`;
}

// R and r refer to the outside curves of both boxes. Each outer box has
// a 1px border. The four captures share the same lower right at (28,20).
const natalieCorners=[
  {name:'Summary',R:11,r:8,inset:4},
  {name:'Slider',R:11,r:4,inset:8},
  {name:'Overall',R:8,r:5,inset:4},
  {name:'Count',R:8,r:4,inset:4,asset:'field'}
];

function natalieCornerLab(cap,file){
  return `<figure class="nu-lab" data-interactive>
    <div class="nu-tools" role="group" aria-label="Inspect a corner">
      ${natalieCorners.map(({name},i)=>`<button type="button" data-corner="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}
    </div>
    <div class="nu-lab-plates">
      <div class="nu-samples">
        ${natalieCorners.map(({name,asset},i)=>`<div ${i?'hidden':''}>
          ${natalieDetail(file,'macro-'+(asset||name.toLowerCase()),34,26,'0 0 34 26',name+' corner in the application')}
        </div>`).join('')}
        <span>From Natalie</span>
      </div>
      <div>
        <svg class="nu-sketch" viewBox="0 0 340 260" role="img" aria-label="Construction of the two curves and clearances along the side and the diagonal"></svg>
        <span>Geometric model</span>
      </div>
    </div>
    <div class="nu-tools nu-form" role="group" aria-label="Change the inner radius in the geometric model">
      <button type="button" data-rule="built">As built</button>
      <button type="button" data-rule="center">Same center</button>
      <button type="button" data-rule="equal">Equal radii</button>
    </div>
    <label class="nu-adjust">Inner radius <input type="range" min="0" step=".5"><output></output></label>
    <div class="nu-stats" role="status">
      <span><b></b>Outer radius</span><span><b></b>Straight gap</span><span><b></b>Gap at 45°</span>
    </div>
    ${cap('Choose a corner, then vary the inner radius. The capture stays fixed. The drawing measures the clear gap from the inside of the 1 px orange border to the outside of the blue box. The dots mark the centers.')}
  </figure>`;
}

function setupNatalieCornerLab(article){
  const lab=article.querySelector('.nu-lab');
  const cases=lab.querySelectorAll('[data-corner]');
  const samples=lab.querySelectorAll('.nu-samples > div');
  const rules=lab.querySelectorAll('[data-rule]');
  const slider=lab.querySelector('input');
  const metrics=lab.querySelectorAll('.nu-stats b');
  const sketch=lab.querySelector('.nu-sketch');
  let site;

  function render(r){
    const {R,inset}=site;
    const clear=inset-1;
    // Intersect both arcs with the bisector, accounting for both centers
    // shifting by inset + r - R on each axis. Distances here are CSS px.
    const diagonal=clear+(Math.SQRT2-1)*(inset+r-R);
    slider.value=r;
    slider.setAttribute('aria-valuetext',r+' pixels');
    lab.querySelector('output').textContent=r+' px';
    [R,clear,diagonal].forEach((n,i)=>metrics[i].textContent=Number(n.toFixed(2))+' px');
    rules.forEach(button=>{
      const duplicate=button.dataset.rule==='center'&&preset('center')===site.r;
      button.hidden=duplicate;
      button.setAttribute('aria-pressed',!duplicate&&preset(button.dataset.rule)===r);
    });

    // Ten drawing units per CSS pixel. Keep the origins and scale identical
    // to those of the registered photograph, even when the radius changes.
    const shape=(gap,radius)=>{
      const x=280-10*gap,y=200-10*gap,a=10*radius;
      return `M0 0H${x}V${y-a}A${a} ${a} 0 0 1 ${x-a} ${y}H0Z`;
    };
    const a=10*(R-(R-1)/Math.SQRT2);
    const b=a+10*diagonal/Math.SQRT2;
    const center=(d,color)=>`<g transform="translate(${280-d} ${200-d})" stroke="${color}">
      <path d="M0 0H${d}M0 0V${d}" stroke-dasharray="3 4" opacity=".62"/>
      <circle r="3" fill="${color}"/></g>`;
    sketch.innerHTML=`
      <rect width="340" height="260" fill="#292928"/>
      <path d="${shape(0,R)}" fill="#a74b31"/>
      <path d="${shape(1,R-1)}" fill="#111" stroke="#ff875c"/>
      <path d="${shape(inset,r)}" fill="#243439" stroke="#95e2ee" stroke-width="1.75"/>
      ${center(10*R,'#ff875c')}${center(10*(inset+r),'#95e2ee')}
      <g stroke="#f4f3ee" stroke-width="1.5" fill="none">
        <path d="M48 ${200-10*inset}V190M43 190H53M43 ${200-10*inset}H53"/>
        <path d="M${280-a} ${200-a}L${280-b} ${200-b}M${276-a} ${204-a}l8 -8M${276-b} ${204-b}l8 -8"/>
        <path d="M${280-a} ${200-a}L292 212" stroke-dasharray="3 4"/>
      </g>
      <g fill="#f4f3ee" font-size="14">
        <text x="48" y="216" text-anchor="middle">${clear} px</text>
        <text x="318" y="232" text-anchor="end">${diagonal.toFixed(2)} px</text>
      </g>`;
  }
  function preset(rule){
    return {built:site.r,center:site.R-site.inset,equal:site.R}[rule];
  }
  function inspect(i){
    site=natalieCorners[i];
    slider.max=site.R;
    cases.forEach((button,j)=>{
      button.setAttribute('aria-pressed',i===j);
      samples[j].hidden=i!==j;
    });
    render(site.r);
  }
  cases.forEach((button,i)=>button.onclick=()=>inspect(i));
  rules.forEach(button=>button.onclick=()=>render(preset(button.dataset.rule)));
  slider.oninput=()=>render(Number(slider.value));
  inspect(natalieCorners.findIndex(site=>site.name==='Count'));
}


function natalieTabJoint(cap,file){
  const capture=(id,label,guides)=>natalieDetail(file,id,256,84,'0 0 246 61',label,guides);
  return `<figure class="nu-drawing nu-tab-cut" data-interactive>
    <div class="nu-tools">
      <div class="nu-views" role="group" aria-label="Compare the Floors tab joint">
        <button type="button" data-tab-cut="joined" aria-pressed="true">Joined</button>
        <button type="button" data-tab-cut="separate" aria-pressed="false">Separate</button>
      </div>
      <button type="button" aria-pressed="true">Hide guides</button>
    </div>
    <div data-joint="joined">${capture('corner-floors','Floors flows into the drawing. Solve is outlined separately.',`
      <path d="M11 59V18a7 7 0 0 1 7 -7H28M113 11h7.42a7 7 0 0 1 7 7v15a15 15 0 0 0 15 15H192"/>
      <path class="nu-inner" d="M135.42 26v7a7 7 0 0 0 7 7H192"/>
      <path class="nu-fine" d="M28 11H142.42M11 48H51M127.42 33H142.42V48"/>
      <path class="nu-ink" d="M135.42 33H142.42V40"/>
      <circle cx="142.42" cy="33" r=".8" fill="#1a1a1a"/>
      <path class="nu-dim" d="M127.42 23h8m-8 -1.25v2.5m8 -2.5v2.5M179 40v8m-1.25 -8h2.5m-2.5 8h2.5"/>
      <text x="131.42" y="21">8</text><text x="184" y="45.5">8</text>
    `)}</div>
    <div data-joint="separate" hidden>${capture('corner-separate','Experimental rendering with closed tab corners and a second rounded box underneath.',`
      <path d="M11 18a7 7 0 0 1 7 -7H28M11 18V41a7 7 0 0 0 7 7h102.42a7 7 0 0 0 7 -7V18a7 7 0 0 0 -7 -7H113"/>
      <path class="nu-inner" d="M11 60V56a8 8 0 0 1 8 -8H162"/>
    `)}</div>
    ${cap('Joined shows Natalie. Both dimensions are 8 px. Separate closes the tab and restores the fourth corner of the drawing. Watch the notch that opens on the left and the seam that runs under Floors.')}
  </figure>`;
}

// A radius can recur across controls with different roles. Keep hit targets
// on the original components and group the repeated corners into callouts.
function natalieVignettes(cap,file){
  const c=natalieProgramControls();
  const target=[481.515625,138.1875,3,17];
  const indicators=[240.5,286.5,332.5,378.5].map(y=>[30,y,3,19]);
  const grips=[262.4375,316.515625,365.09375].map(y=>[223.84375,y,59.5625,3]);
  const delta=[348.921875,141.1875,268.1875,11];
  const families=[
    {key:'shell',label:'R25',note:'Bar and window',r:25,image:['ai-envelope',605,74],crop:[0,7,55],center:[37,37],
      hits:[[0,0,792,55],[0,415,792,78],[0,55,18,360],[774,55,18,360]],
      bands:[[-6,-6,40,40],[758,-6,40,40],[-6,400,40,100],[758,400,40,100]]},
    {key:'panel',label:'R11',note:'Subpanels',r:11,image:['macro-panel',42,42],crop:[0,0,20],center:[16,16],
      hits:c.card.flatMap(([x,y,w,h])=>[[x,y,19,h],[x+w-19,y,19,h]]),bands:c.card.flatMap(([x,y,w,h])=>[[x-7,y-7,27,h+14],[x+w-20,y-7,27,h+14]])},
    {key:'frame',label:'R8',note:'Inner frames',r:8,image:['macro-count',36,33],crop:[0,0,28],center:[12,12],
      hits:c.frame.flatMap(([x,y,w,h])=>[[x,y,13,h],[x+w-13,y,13,h]]),bands:[[196,70,25,105],[752,70,24,105],[196,187,25,230],[292,187,28,230],[396,187,24,230]]},
    {key:'control',label:'R4',note:'15 controls',r:4,image:['macro-type',30,30],crop:[1,1,21],center:[8.5,8],
      hits:[...c.heading,...c.count,...c.type,...c.track],
      bands:[[169,193.5,31,210],...c.heading.map(([x,y])=>[x-4.5,y-4.5,31,31]),
        [300,226,20,186],[400,222,30.5,194],[755,222,24,194]]},
    {key:'handle',label:'R2',note:'Values and scale',r:2,image:['macro-38',78,46],crop:[14,9,10],center:[18,13],
      hits:[...c.handle,delta],bands:[[530,229,82,180],[343,135,19,23],[604,135,19,23]]},
    {key:'marks',label:'3 px',note:'Grips and marks',hits:[...indicators,...grips,target],
      bands:[[22,232,19,174],[216,253,75,123],[472,130,22,34]]}
  ];
  const bar=[[12,12,580.8,50]];
  const barEnds=[[5,5,49,64],[546,5,54,64]];
  function boxes(items,key,attribute,origin='32 146'){
    const rects=items.map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`);
    return `<g data-${attribute}="${key}" transform="translate(${origin})">${rects.join('')}</g>`;
  }
  // At the small overview scale, combine neighboring ends into one region.
  const overview=[
    ...families[0].bands,[12,66,26,113],[196,70,25,105],[343,135,19,23],[472,130,22,34],[604,135,19,23],[750,66,30,113],
    [12,183,29,238],[168,191,65,35],[165,232,42,184],[216,253,75,123],[292,187,45,230],[396,187,35,230],
    [530,229,82,180],[750,183,30,238]
  ];
  const callouts=boxes(barEnds,'bar','region','125.5 16')+
    families.map(f=>boxes(f.bands,f.key,'region')).join('')+boxes(overview,'all','region');
  const targets=boxes(bar,'shell','site','125.5 16')+families.map(f=>boxes(f.hits,f.key,'site')).join('');
  function detail(f){
    if(f.key==='marks'){
      return `<span class="nu-marks">
        ${natalieDetail(file,'macro-mark',24,24,'0 0 24 24','Three pixel type indicator')}
        ${natalieDetail(file,'macro-tick',24,24,'0 0 24 24','Three pixel target line')}
        ${natalieDetail(file,'macro-thumb',48,24,'0 0 48 24','Three pixel mix grip')}
      </span>`;
    }
    const {image:[id,w,h],crop:[x,y,side],center:[cx,cy],r}=f;
    const ext=side*.06;
    const guides=`<g transform="translate(${cx} ${cy})" stroke-width="${side/140}">
      <path class="nu-spokes" d="M${-r-ext} 0H${ext}M0 ${-r-ext}V${ext}"/>
      <path d="M0 0L${-r/Math.SQRT2} ${-r/Math.SQRT2}M${-r} 0a${r} ${r} 0 0 1 ${r} ${-r}"/>
      <circle cx="0" cy="0" r="${side*.018}"/>
    </g>`;
    return natalieDetail(file,id,w,h,`${x} ${y} ${side} ${side}`,f.note+' with a radius of '+r+' pixels',guides);
  }
  const tiles=families.map(f=>`<button type="button" data-site="${f.key}" aria-pressed="false">
    ${detail(f)}<span class="nu-tile-label"><b>${f.label}</b><span>${f.note}</span></span>
  </button>`);
  return `<figure class="nu-drawing nu-vignettes" data-interactive>
    <div class="nu-tools">
      <div class="nu-views"><button type="button" data-all-corners aria-pressed="false">All details</button></div>
      <button type="button" aria-pressed="true">Hide guides</button>
    </div>
    <div class="nu-atlas">
      <svg class="nu-overview" viewBox="0 0 856 671" role="img" aria-label="Natalie’s command bar and the Program panel. White dashed boxes group the repeated corners in each detail.">
        <rect width="856" height="106" fill="#b7bec5"/>
        <image href="${file('ai-envelope.png')}" x="125.5" y="16" width="605" height="74"/>
        <image href="${file('program.png')}" y="114" width="856" height="557"/>
        <mask id="nu-region-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="856" height="671">
          <rect width="856" height="671" fill="white"/>
          <use href="#nu-region-boxes" fill="black" stroke="none"/>
        </mask>
        <path class="nu-region-dim" fill="#07090b" mask="url(#nu-region-mask)" pointer-events="none" d="M0 0h856v106H0zM0 114h856v557H0z"/>
        <g fill="none" stroke="white" pointer-events="none">
          <g id="nu-region-boxes" class="nu-callouts">${callouts}</g>
        </g>
        <g class="nu-hit" fill="transparent">${targets}</g>
      </svg>
      <div class="nu-tiles" role="group" aria-label="Locate matching corners">${tiles.join('')}</div>
    </div>
    ${cap('Hover or tap a radius to find it throughout Program. White dashed boxes group repeated corners. Choose 3 px to find the same stroke turned through 90 degrees.')}
  </figure>`;
}

function setupNatalieVignettes(article){
  const figure=article.querySelector('.nu-vignettes');
  const tiles=figure.querySelectorAll('.nu-tiles button');
  const all=figure.querySelector('[data-all-corners]');
  const regions=figure.querySelectorAll('[data-region]');
  let pinned='';
  function show(key){
    figure.dataset.active=key;
    for(const group of regions){
      const region=group.dataset.region;
      group.classList.toggle('nu-current',region===key||(region==='bar'&&(key==='all'||key==='shell')));
    }
    for(const tile of tiles){
      tile.classList.toggle('nu-current',tile.dataset.site===key);
      tile.setAttribute('aria-pressed',tile.dataset.site===pinned);
    }
    all.setAttribute('aria-pressed',pinned==='all');
  }
  all.onclick=()=>{
    pinned=pinned==='all'?'':'all';
    show(pinned);
  };
  for(const item of figure.querySelectorAll('[data-site]')){
    const key=item.dataset.site;
    item.onpointerenter=e=>{if(e.pointerType!=='touch')show(key)};
    item.onpointerleave=()=>show(pinned);
    item.onfocus=()=>show(key);
    item.onblur=()=>show(pinned);
    item.onclick=()=>{
      pinned=pinned===key?'':key;
      show(pinned);
    };
  }
  figure.onkeydown=e=>{
    if(e.key!=='Escape'||!figure.dataset.active)return;
    e.stopPropagation();
    pinned='';
    show('');
  };
  show('');
}

function natalieMixCorners(cap,file){
  return `<figure class="nu-drawing nu-mix-ends">
    <div class="nu-tools"><span>Stacking · Ends and seams</span><button type="button" aria-pressed="true">Hide guides</button></div>
    <div class="nu-twins">
      <div>
        ${natalieDetail(file,'corner-zone',170,146,'10 7 153 127.3217','The zone rounds once at the perimeter. Studio and one-bedroom units meet at a square edge.',`
          <path d="M14 48V17.5a6 6 0 0 1 6 -6H45M14 105V125.92a6 6 0 0 0 6 6H45"/>
          <path class="nu-inner" d="M81 11.5H126M104.78 11.5V41M104.78 103V131.92M81 131.92H126"/>`)}
        <h4>One zone, many types</h4>
        <p>A single six-pixel curve clips the corner of the zone. The join between green and orange stays square.</p>
      </div>
      <div>
        ${natalieDetail(file,'corner-compare',160,130,'2 5 143 119','The change in count and the delivered quantity share a square seam. Only the exposed corners turn.',`
          <path d="M10 31V15a5 5 0 0 1 5 -5H42M10 31V60a3 3 0 0 0 3 3H36M10 109v7a3 3 0 0 0 3 3H36M10 97v-7a3 3 0 0 1 3 -3H36"/>
          <path class="nu-inner" d="M10 31H37M105.74 87V119"/>`)}
        <h4>Two figures, one edge</h4>
        <p>The change in count sits directly on the delivered quantity. Their common edge stays straight. The top turns at five pixels and the bottom at three.</p>
      </div>
    </div>
    ${cap('Orange traces the exposed corner. Blue follows the join. Below the ribbons, the separate Program strip gets all four of its corners back.')}
  </figure>`;
}

function natalieSummary(cap,file){
  const guides=x=>`<rect x="${x}" y="18" width="15" height="65" fill="currentColor" fill-opacity=".11" stroke="none"/>
    <path d="M${x} 12V90M${x+15} 12V90" stroke-dasharray="2 1.5"/>`;
  return `<figure class="nu-drawing nu-summary">
    <div class="nu-tools"><span>Summary · 15 px unit column</span><button type="button" aria-pressed="true">Hide guides</button></div>
    <div class="nu-twins">
      <div>${natalieDetail(file,'target',322,102,'3 0 318 102','The area and count align before a 15 pixel slot for square meters.',guides(297.92))}
        <h4>Program</h4><p>The target is a field. Its dashed underline marks the place to type.</p></div>
      <div>${natalieDetail(file,'readout',300,102,'2 0 285 102','On the second step the target moves into the readout and becomes a reference value.',guides(263.5))}
        <h4>Stacking</h4><p>The target becomes a reference. The program keeps its two lines and the same numerical alignment.</p></div>
    </div>
    ${cap('The left end of the same Summary component in its two modes. The shaded slot stays empty on the lower line.')}
  </figure>`;
}

function setupNatalieDetails(article){
  for(const figure of article.querySelectorAll('.nu-drawing')){
    const toggle=figure.querySelector('.nu-tools > button');
    function guides(off){
      figure.classList.toggle('nu-plain',off);
      toggle.setAttribute('aria-pressed',!off);
      toggle.textContent=off?'Show guides':'Hide guides';
    }
    toggle.onclick=()=>guides(!figure.classList.contains('nu-plain'));
    const views=figure.querySelectorAll('[data-view-grid]');
    for(const view of views)view.onclick=()=>{
      figure.dataset.grid=view.dataset.viewGrid;
      views.forEach(b=>b.setAttribute('aria-pressed',b===view));
      guides(false);
    };
  }
  const radii=article.querySelectorAll('[data-slider-radius]');
  const cuts=article.querySelectorAll('[data-cut]');
  for(const button of radii)button.onclick=()=>{
    radii.forEach(b=>b.setAttribute('aria-pressed',b===button));
    cuts.forEach(cut=>cut.hidden=cut.dataset.cut!==button.dataset.sliderRadius);
  };
  const joints=article.querySelectorAll('[data-joint]');
  const tabs=article.querySelectorAll('[data-tab-cut]');
  for(const tab of tabs)tab.onclick=()=>{
    tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab));
    joints.forEach(j=>j.hidden=j.dataset.joint!==tab.dataset.tabCut);
  };
  const control=article.querySelector('.nu-controls');
  const buttons=control.querySelectorAll('button');
  const images=control.querySelectorAll('.nu-change');
  function select(index){
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===index);
      images[i].hidden=i!==index;
    });
    const area=Number(buttons[index].textContent)*natalieUnits[0][3];
    const total=natalieProgramArea(Number(buttons[index].textContent));
    control.querySelector('output').textContent='79 studios × '+buttons[index].textContent+' m² = '+area.toLocaleString('en-US')+' m² · Program '+total.toLocaleString('en-US')+' m²';
  }
  buttons.forEach((b,i)=>b.onclick=()=>select(i));
  select(1);
}

// The schedule stays fixed. Only the basis of the four band heights changes.
function natalieRowShares(cap){
  return `<figure class="nu-shares" data-interactive>
    <div class="nu-tools" role="group" aria-label="Set the height of each apartment type’s band">
      <button type="button" data-share="rows" aria-pressed="true">Equal rows</button>
      <button type="button" data-share="units" aria-pressed="false">Apartment count</button>
    </div>
    <div class="nu-share-sheet">
      <div class="nu-share-head"><span>Type</span><span>Mix</span><span>Homes</span></div>
      <div class="nu-share-table">
        ${natalieUnits.map(([name,color,,count])=>`<div class="nu-share-row">
          <span style="--ink:${color}">${name}</span><b>${count}</b>
        </div>`).join('')}
        <div class="nu-share-strip" aria-hidden="true">
          ${natalieUnits.map(([,color])=>`<span style="background:${color}"></span>`).join('')}
        </div>
        <div class="nu-rulings" aria-hidden="true"><i></i><i></i><i></i></div>
      </div>
      <output aria-live="polite"></output>
    </div>
    ${cap('An experiment with the original 439 apartments. The dotted rules stay with the rows. Switch between the two drawings and watch the first green band.')}
  </figure>`;
}

function setupNatalieRowShares(article){
  const figure=article.querySelector('.nu-shares');
  const buttons=figure.querySelectorAll('[data-share]');
  const bands=figure.querySelectorAll('.nu-share-strip span');
  const total=natalieUnits.reduce((sum,row)=>sum+row[3],0);
  function draw(mode){
    const rows=mode==='rows';
    for(const button of buttons)button.setAttribute('aria-pressed',button.dataset.share===mode);
    bands.forEach((band,i)=>{
      const share=rows?1/bands.length:natalieUnits[i][3]/total;
      band.style.flexGrow=share.toString();
      band.textContent=Math.round(100*share)+'%';
    });
    figure.querySelector('output').textContent=rows
      ?'Studio occupies 1 of 4 rows · 25%'
      :'Studio accounts for '+natalieUnits[0][3]+' of '+total+' homes · '+bands[0].textContent;
  }
  for(const button of buttons)button.onclick=()=>draw(button.dataset.share);
  draw('rows');
}

function natalieMix(cap){
  return `<figure class="nu-mix" data-interactive>
    <div class="nu-board">
      <div class="nu-tools" role="group" aria-label="Compare the same tower by">
        <button type="button" aria-pressed="false">Apartments</button>
        <button type="button" aria-pressed="true">Floor area</button>
      </div>
      <div class="nu-pair"></div>
      <table><thead><tr><th>Type</th><th>Program</th><th>Stack</th><th>Change</th></tr></thead><tbody></tbody></table>
      <output></output>
    </div>
    ${cap('Compare the schedule with the first stack by floor area, then by apartment count. Each color uses the same unit size in both rows.')}
  </figure>`;
}

function setupNatalieMix(article){
  // Counts in the example before Solve. Delivered area uses the program sizes.
  const types=natalieUnits;
  const chart=article.querySelector('.nu-mix');
  const buttons=chart.querySelectorAll('button');
  const fmt=n=>n.toLocaleString('en-US');
  const delta=n=>(n>0?'+':'−')+fmt(Math.abs(n));
  function compare(area){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===area));
    const unit=area?' m²':' units';
    const values=types.map(([, ,size,program,floor])=>[program,floor*42].map(n=>area?n*size:n));
    const totals=[0,1].map(i=>values.reduce((sum,row)=>sum+row[i],0));
    const max=Math.max(...totals);
    chart.querySelector('.nu-pair').innerHTML=totals.map((total,i)=>`
      <div><span>${i?'Stack':'Program'}</span><b>${fmt(total)+unit}</b></div>
      <div class="nu-band" aria-hidden="true">${values.map((row,k)=>`<span style="width:${100*row[i]/max}%;background:${types[k][1]}"></span>`).join('')}</div>`).join('');
    chart.querySelector('tbody').innerHTML=values.map(([p,s],k)=>`
      <tr><th scope="row"><i style="background:${types[k][1]}"></i>${types[k][0]}</th>
      <td>${fmt(p)}</td><td>${fmt(s)}</td><td>${delta(s-p)}</td></tr>`).join('');
    chart.querySelector('output').textContent='Stack minus program  '+delta(totals[1]-totals[0])+unit;
  }
  buttons.forEach((button,i)=>button.onclick=()=>compare(i));
  compare(1);
}

function natalieMotion(cap,file){
  return `<figure class="nu-motion" data-interactive>
    <div class="nu-board">
      <div class="nu-tools"><span>Panel height</span><output></output></div>
      <div class="nu-compare" aria-hidden="true">
        ${['Initial boundary','Expanded boundary'].map(name=>`<div>
          <div class="nu-mask"><div class="nu-card">${natalieDetail(file,'stacking',856,1032,'32 32 792 908','Stacking')}</div></div>
          <div class="nu-base">${natalieDetail(file,'stacking',856,1032,'32 950 792 50','Navigation')}</div><span>${name}</span>
        </div>`).join('')}
      </div>
      <label><input type="range" min="0" max="240" step="1" value="48" aria-label="Elapsed time after Next">
        <span>0 ms</span><span>240 ms</span></label>
    </div>
    ${cap('Scrub the first quarter of a second after Next. The dotted outline is the region Windows lets Natalie paint. On the left it stays at Program height. On the right it includes Stacking from the first frame.')}
  </figure>`;
}

function setupNatalieMotion(article){
  const figure=article.querySelector('.nu-motion');
  const slider=figure.querySelector('input');
  // Invert the time coordinate of cubic-bezier(.22,1,.36,1).
  slider.oninput=()=>{
    const ms=Number(slider.value);
    let lo=0,hi=1;
    for(let i=0;i<18;i++){
      const t=(lo+hi)/2;
      const x=3*(1-t)*t*(.22*(1-t)+.36*t)+t**3;
      if(x<ms/240)lo=t;
      else hi=t;
    }
    const height=Math.round(908-475*(1-lo)**3);
    figure.style.setProperty('--height',100*height/908+'%');
    figure.querySelector('output').textContent=ms+' ms · '+height+' px';
    slider.setAttribute('aria-valuetext',ms+' milliseconds, '+height+' pixels tall');
  };
  slider.oninput();
}
