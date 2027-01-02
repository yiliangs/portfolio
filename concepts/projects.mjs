// Original boards from eVolo and component examples from Food4Rhino.
// BITFLIP_Keyframe_5.jpg from https://muwenliportfolio.cargo.site/02-BITFLIP
// Other plates are schematics.
export const projects=[
  {
    slug:'rhino-agent-harness',name:'Rhino AI Harness',kind:'Platform',year:2026,
    by:'Vence Cai and Yiliang Shao · SOM',
    caption:'When a script works, why ask the agent to write it again?',
    image:'library.svg',alt:'A modeling request produces a script. A second model reuses the saved script directly.',
    text:'A designer asks an agent to make something in Rhino. The geometry stays in the model. The instructions for making it can easily disappear into a conversation.',
    contribution:'Vence Cai started Rhino AI Harness at SOM. I joined later as a co-developer. The workspace connects Rhino to a designer’s choice of AI agent. We gave Python scripts and Grasshopper definitions a library of their own. When the same task comes up on another model, the designer can find the script, inspect it and run it again without another model call.',
    link:'flywheel'
  },
  {
    slug:'stackmix',name:'StackMix and NatSolve',kind:'Platform',year:2026,
    by:'Yiliang Shao · Solver development · SOM',
    caption:'The same apartment problem, at a Rhino workstation and in a browser.',
    image:'solver.svg',alt:'One solver serves a tower model in Rhino and a browser study of its floor mix.',
    text:'In a meeting, a client changes the mix of apartments. Can the tower still accommodate them? StackMix lets a team try the new numbers in a browser, even when nobody in the room has Rhino open.',
    contribution:'I brought the two versions of the apartment solver together in NatSolve. The Rhino plug-in calls a native library. StackMix runs the same code as WebAssembly in the browser. A change to the rules for fitting apartments now has one place to go.',
    link:'unit-stack-calculation'
  },
  {
    slug:'additive-effect',name:'Additive Effect',kind:'Research',year:2018,
    by:'Jinzi Wei and Yiliang Shao · 2018 eVolo Skyscraper Competition',
    caption:'A tower that records what its neighbors throw away.',
    image:'tower.jpg',alt:'A printer sits atop a factory tower with a thick, striated outer wall.',
    text:'Jinzi Wei and I imagined a neighborhood factory that turns discarded material into cartridges for 3D printers. The factory is also its own customer. As the neighborhood grows, a printer on the roof adds another layer to the tower.',
    contribution:'We wanted someone looking at the wall years later to be able to read the history of the neighborhood in it. As the contents of the bins changed, so would the color of each band.',
    more:[{
      label:'Competition boards · Honorable Mention',layout:'wide',
      tiles:[
        ['skyline.jpg','The printer, the layered wall and a skyline of neighborhood factories.'],
        ['section.jpg','A cutaway of the factory traces the journey from waste collection to printing.']
      ],
      caption:'The first board follows the tower as it grows. The second follows the material through the factory.'
    }],
    url:'https://www.evolo.us/additive-effect-3d-printed-skyscrapers/',resource:'View the entry on eVolo',
    link:'dove-wave'
  },
  {
    slug:'bitflip',name:'BITFLIP',kind:'Film',year:2026,
    by:'Muwen Li and Yiliang Shao · 8 min',
    caption:'What survives when the medium that holds a memory starts to fail?',
    image:'doorway.jpg',alt:'A tiny white square floats before a glowing doorway framed by intricate circuitry.',
    text:'A single bit can flip from zero to one without leaving a scratch on the device that stores it. Muwen Li and I made a short science-fiction film about what happens to a human connection as its digital record decays.',
    contribution:'I co-directed BITFLIP and worked on the premise and the animation. The <a href="https://tiranafilmfest.org/wp-content/uploads/2026/09/Official-Selections-Programs-Events_24th-TIFF-2026.pdf#page=3">24th Tirana International Film Festival</a> selected the film for its Video Art &amp; Experimental program.',
    url:'https://vimeo.com/1220838927',resource:'Watch the trailer on Vimeo',
    link:'knowledge-ratchet'
  },
  {
    slug:'flywheel',name:'Flywheel',kind:'Tool',year:2023,
    by:'Yiliang Shao · Grasshopper plug-in',
    caption:'How much of a Grasshopper definition should a designer have to draw twice?',
    image:'massing.jpg',alt:'A short Grasshopper definition generates three red building envelopes in Rhino.',
    text:'Even a rough sketch of a building in Rhino can answer a few useful questions. How much floor area is there? Where do the floors land? Getting those answers in Grasshopper can mean wiring up the same little definition on every project.',
    contribution:'I put those operations into a set of Grasshopper components. Some work directly on a massing model. Others tidy up the lists of numbers that come out of it.',
    more:[{
      label:'Two components · Grasshopper',
      tiles:[
        ['areas.png','A two-part massing with total area and separate floor areas by layer.'],
        ['levels.jpg','Level marks beside the massing show the height of each floor.']
      ],
      caption:'The layer names in Rhino carry through to the area schedule. The level marks go back onto the model.'
    }],
    url:'https://www.food4rhino.com/en/app/flywheel',resource:'View Flywheel on Food4Rhino'
  }
];
