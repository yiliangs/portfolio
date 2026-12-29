// Index years follow the end dates in Penn’s project records. Earlier dates refer to the design archive.
const pi = 'Masoud Akbarzadeh';

export const pslProjects = [
  {
    slug:'floralis', name:'Floralis', year:2025, kind:'Research', pi,
    by:'Yiliang Shao · Concept design and early schematic design',
    caption:'How do you shelter a petrified tree without hiding it?',
    image:'fan.jpg', alt:'A model of Floralis with a pleated timber roof fanning up from a narrow opening.',
    text:'At Florissant Fossil Beds in Colorado, water freezes in the cracks of petrified tree stumps and pries them open. A roof could keep the rain out, but its supports would interrupt the view from the rim of the excavation. I gathered the timber at one side of the bowl and let it branch out over the stump.',
    contribution:'Under Masoud Akbarzadeh’s direction, I developed the full concept and early schematic design in PolyFrame. Other team members completed schematic design and carried the project through design development and construction.',
    more:[
      {
        heading:'A branching roof', label:'December 2021 · Force diagrams',
        layout:'dark',
        tiles:[
          ['force-sector.jpg','A fan of translucent faces in the force diagram for a single sector.'],
          ['force-shell.jpg','The polyhedral force diagram for the complete shell.']
        ],
        caption:'In PolyFrame, each face in the force diagram corresponds to a member in the frame. I studied one branching rib first, then joined the ribs around a common base.'
      },
      {
        label:'From a single rib to the shell',
        tiles:[
          ['rib-options.jpg','Six variations in the branching of a single rib.'],
          ['rib-plans.jpg','The six branching patterns seen in plan.'],
          ['branching.jpg','Four alternatives for the complete frame.'],
          ['branching-plan.jpg','The same four frames seen from above.']
        ],
        caption:'Where should a rib split? Branching near the base sends more members up the full height of the shell. Branching near the rim concentrates the finer grid overhead.'
      },
      {
        heading:'The full-size pavilion', label:'Unbuilt proposal · December 2021 to February 2022',
        tiles:[
          ['bowl.jpg','A view across the excavation model, with the stump in front of the timber funnel.'],
          ['full-model.jpg','Oblique view of the full-size pavilion model showing the timber lattice and the path around its edge.'],
          ['full-path.jpg','View from the path across the low transparent edge of the February model.'],
          ['full-aerial.jpg','The canopy radiating from a narrow opening in the timber site model.'],
          ['full-plan.jpg','Plan of the full-size proposal over the excavation.']
        ],
        caption:'The December proposal measured 26 by 21 meters in plan. From the path, visitors would look down at the stump with the base of the roof on the far side of the bowl. The February models show how the roof follows the rim.'
      },
      {
        heading:'The prototype', label:'December 2021 · Scale and enclosure',
        tiles:[
          ['funnel.jpg','Interior study looking into the narrow base of the branching frame.'],
          ['concept.jpg','A person beside a model of the transparent enclosure.'],
          ['prototype-back.jpg','The prototype seen from the narrow end of the funnel.'],
          ['prototype-front.jpg','Front elevation of the pleated roof with a figure for scale.'],
          ['prototype-side.jpg','Side elevation showing the rise of the roof from the ground.']
        ],
        caption:'The smaller study measured 3.8 by 3 meters. It kept the narrow base and branching ribs of the full-size scheme so the team could test how to enclose the frame.'
      },
      {
        label:'February 2022 · Static load study', compact:true,
        tiles:[
          ['base.jpg','The fixed base of the frame highlighted in blue.'],
          ['loading.jpg','Arrows show the downward load applied to the frame.'],
          ['stress.jpg','Von Mises stress distribution in the modeled frame.'],
          ['displacement.jpg','Total displacement increases toward the outer edge of the model.']
        ],
        caption:'With the base fixed and the perimeter free, the model deflected most at its outer edge. The four views show the restraint, applied load, stress and displacement in the Fusion 360 study.'
      },
      {
        label:'February 2022 · Assembly study', compact:true,
        tiles:[
          ['panel-parts.jpg','Straight strips and small connecting pieces laid out for assembly.'],
          ['panel-frames.jpg','Four rectangular frames assembled separately.'],
          ['panel-fold.jpg','The four frames joined into a shallow fold.'],
          ['panel-joint.jpg','The assembled timber panel seen from its edge.']
        ],
        caption:'Four flat frames meet at slightly different angles to form a curved patch of roof.'
      },
      {
        label:'Florissant, Colorado · Built prototype',
        tiles:[
          ['hero.jpg','Looking up through the timber funnel of the completed prototype.'],
          ['assembly.jpg','The lattice on site before the transparent skin went on.'],
          ['site.jpg','Two people near the shelter in a snow-covered clearing.']
        ],
        caption:'The team built the small prototype at Florissant. Transparent ETFE foil wraps the timber frame, and sensors inside the enclosure record temperature changes.'
      },
      {
        heading:'Archived Early Tests', label:'August to November 2021', compact:true,
        tiles:[
          ['radial-1.jpg','A radial shell with a circular opening at the crown.'],
          ['radial-2.jpg','A second radial shell with an arch cut into one edge.'],
          ['shell-1.jpg','A timber grid twists across a square terrain model.'],
          ['shell-2.jpg','A low shell curves around the opening in the slope.'],
          ['shell-3.jpg','An arched grid bridges the depression between two straight edges.'],
          ['shell-4.jpg','A shallow saddle spans the circular excavation.'],
          ['path.jpg','A lattice canopy beside a curved path in the site model.'],
          ['radial-frame.jpg','A faceted radial frame gathered at a single base.']
        ],
        caption:'Early variations on the roof opening, the supports and the approach from the path.'
      }
    ],
    credit:'Florissant Fossil Beds National Monument, Colorado. Concept studies by Yiliang Shao. Prototype photographs from Penn’s Polyhedral Structures Laboratory, including the interior view by Michael Ting.',
    url:'https://psl.design.upenn.edu/project/floralis-an-etfe-clad-multilaminar-timber-structure/',
    resource:'Project and full credits at Penn', link:'dove-wave'
  },
  {
    // Keep the original route for existing links.
    slug:'glass-bridge', name:'Vitrum Leve', year:2024, kind:'Research', pi,
    by:'Yiliang Shao · Design development · Structural design',
    caption:'How can hollow glass units carry a ten-meter span?',
    image:'reflection.jpg', alt:'A rendering of the glass arch reflected in the dark gallery floor.',
    text:'The glass in Vitrum Leve forms the arch that carries the stair. We used graphic statics to find a curve that keeps the glass mainly in compression. Every change to that curve altered the way the hollow glass units (HGUs) met along the ten-meter span.',
    contribution:'I built the parametric model in Rhino and tested variations of the arch to improve structural performance and optimize the HGU panelization. I also developed the steel support design and integrated the stair into the glass assembly.',
    more:[
      {
        heading:'The glass arch', label:'2023 · Gallery studies',
        tiles:[
          ['soffit.jpg','The underside of the glass arch meets its reflection.'],
          ['approach.jpg','Perspective from the foot of the bridge.'],
          ['crown.jpg','The stairs rise toward the crown of the arch.']
        ],
        caption:'From below, the joints trace the arch. Seen from the approach, the same geometry resolves into a flight of steps.'
      },
      {
        label:'From arch to hollow unit',
        tiles:[
          ['treads.jpg','A close view of the folded glass edges along the stair.'],
          ['plan.jpg','Plan of the narrow crown and flared supports.'],
          ['elevation.jpg','Side elevation tracing the curve of the arch.'],
          ['geometry.jpg','Axonometric view of the polygonal glass units.'],
          ['unit.jpg','A hollow unit shown intact and separated into flat panels.']
        ],
        caption:'As the deck narrows toward the crown, each unit has to meet its neighbors along a common edge. My model recalculated those edges whenever the arch changed.'
      },
      {
        heading:'Steel supports and stair', label:'July 2023 · Support study',
        tiles:[
          ['steel-support.jpg','Steel supports and ties highlighted in green beneath the translucent glass arch.'],
          ['steps.jpg','The first few treads where the stair meets the support.'],
          ['joint.jpg','The stepped edge of the stair seen from the side.']
        ],
        caption:'The treads stay level while the joints beneath them turn with the arch. At the foot of the stair, the steel support has to accommodate both geometries.'
      },
      {
        label:'September 2023 · Panelization and support details', compact:true,
        tiles:[
          ['iteration.jpg','Earlier layout with an asymmetric middle row of units.'],
          ['revision-plan.jpg','Revised plan with a symmetric middle row.'],
          ['panel-layout.jpg','The revised panel boundaries with the stair removed.'],
          ['revision.jpg','Axonometric view of the revised stair and supports.'],
          ['hinge.jpg','Channel, cover and hinge at the end support.'],
          ['stair-cut.jpg','Section through the underside of the steps.'],
          ['first-step.jpg','First tread and the channel below it.'],
          ['tension-tie.jpg','Triangular connection at the center tension tie.']
        ],
        caption:'The September revision restored symmetry to the middle row and eliminated a triangular panel. The lower row follows the connection from the first tread to the center tension tie.'
      },
      {
        label:'November 2024 · Installation',
        tiles:[
          ['unpacking.jpg','A hollow glass unit in its protective packing.'],
          ['installation.jpg','The installation team positions units on temporary formwork.']
        ],
        caption:'At Corning, the team assembled the hollow units on a temporary timber form that held the curve of the arch.'
      },
      {
        heading:'Penn Monument for Hope', label:'Corning Museum of Glass · 2024',
        tiles:[
          ['gallery.jpg','The completed bridge and its reflection in the gallery floor.'],
          ['hero.jpg','Green glass edges trace the arch in the museum.'],
          ['edge.jpg','Laminated glass edges and the seams between adjacent units.']
        ],
        caption:'Visitors could see through the treads to the joints that carry the load from one unit to the next.'
      }
    ],
    credit:'Vitrum Leve, Penn Monument for Hope, 2018–2024. Masoud Akbarzadeh led the design and Yao Lu led computational design. Installation photographs from Penn’s Polyhedral Structures Laboratory. Gallery photographs courtesy of the Corning Museum of Glass.',
    url:'https://psl.design.upenn.edu/project/ultra-thin-high-performance-glass-bridge/',
    resource:'Project and full credits at Penn', link:'timber-stm'
  },
  {
    slug:'dove-wave', name:'Dove Wave', year:2022, kind:'Research', pi,
    by:'Yiliang Shao · Concept design and material optimization',
    caption:'How much canopy could we make from a fixed pile of surplus wood?',
    image:'ridges.jpg', alt:'Rows of short timber pieces form the ridges and valleys of the canopy.',
    text:'Eventscape had a stockpile of surplus black locust. Could those short, straight pieces span a stage? Stacking them in interlocking rows gave the canopy its curves. The final cutting plan found a use for 96% of the available length.',
    contribution:'I developed the full concept under Masoud Akbarzadeh’s direction, from the stacking geometry to the cutting algorithm. Yefan Zhi assisted with the calculations.',
    more:[
      {
        heading:'A stage in black locust', label:'Competition proposal · 2022',
        tiles:[
          ['hero.jpg','The wave of stacked timber seen from the audience.'],
          ['stage.jpg','View along the stage beneath the canopy.'],
          ['axon.jpg','Axonometric view of the canopy, slender posts and platform.']
        ],
        caption:'The canopy dips toward the center of the stage. From the side, the joints between rows become visible above the musicians.'
      },
      {
        label:'Plan and elevation', layout:'wide',
        tiles:[
          ['roof-plan.jpg','Plan showing the changing direction of the stacked members.'],
          ['roof-profile.jpg','Long elevation of the wave above the platform.']
        ],
        caption:'The two ridges draw together in plan where the roof drops lowest in elevation.'
      },
      {
        heading:'From surface to stack', label:'Geometry, timber layout and displacement', layout:'matrix',
        tiles:[
          ['flat-profile.jpg','Straight guide lines on a flat rectangle.'],
          ['flat-sheet.jpg','The stock arranged as a flat sheet.'],
          ['flat-disp.jpg','Calculated displacement of the flat sheet.'],
          ['profile.jpg','Curved guides defining a ruled surface.'],
          ['surface.jpg','A continuous timber surface follows the guides.'],
          ['curved-disp.jpg','Calculated displacement of the curved surface.'],
          ['sections.jpg','Parallel sections through the curved surface.'],
          ['beams.jpg','Staggered rows of straight segments interlock.'],
          ['interlocked-disp.jpg','Calculated displacement of the interlocked rows.']
        ],
        caption:'Each row tests a different way to span the stage. The flat sheet deflected most in the simulation. Curving the sheet and then interlocking neighboring rows reduced the deflection.'
      },
      {
        label:'Interlocking rows',
        tiles:[
          ['end.jpg','End view looking straight up the underside of the canopy.'],
          ['joint.jpg','Short lengths of timber overlapping to form a bend.'],
          ['stacking.jpg','Overlapping rows at a ridge.']
        ],
        caption:'Short straight segments approximate each curve. Where adjacent rows cross, the pieces overlap like the fingers of two hands.'
      },
      {
        heading:'The cutting plan', label:'Available stock and length groups', layout:'portrait',
        tiles:[
          ['stock.jpg','The original inventory sorted into stacks by length.'],
          ['stock-colors.jpg','The same stacks color coded by stock length.']
        ],
        caption:'I matched segments to pieces that were already close to the right length. Then I grouped several cuts on a single piece to use the longer stock.'
      },
      {
        label:'Inventory study · 2022 proposal', layout:'matrix',
        tiles:[
          ['set-c.jpg','Locations of the 6.5-inch stock.'],
          ['set-a.jpg','Locations of the 8-inch stock.'],
          ['set-b.jpg','Locations of the 17-inch stock.'],
          ['set-d.jpg','Locations of the 26-inch stock.'],
          ['set-e.jpg','Locations of the 48-inch stock.'],
          ['allocation.jpg','The five length groups combined in one canopy.']
        ],
        caption:'Five stock lengths, from 6½ to 48 inches, mapped onto the roof. This version of the cutting plan used 92% of the inventory.'
      },
      {
        label:'Final allocation · Published proposal',
        tiles:[['inventory.jpg','The revised allocation of stock to the canopy, grouped by length.']],
        caption:'The final plan fit 1,652 segments into 1,165 pieces of stock and raised the share of available length used to 96%.'
      },
      {
        heading:'The physical model', label:'Eventscape · Judges’ Choice',
        tiles:[
          ['model.jpg','Physical model of the canopy on slender posts.'],
          ['timber-detail.jpg','Rendering of the interlocking rows on the proposal cover.'],
          ['lattice.jpg','Close view of the overlapping pieces in the model.']
        ],
        caption:'Small gaps between the rows let light through the deepest folds. Dove Wave won Judges’ Choice in Eventscape’s Inventory Constrained Design Competition.'
      }
    ],
    credit:'Polyhedral Structures Laboratory, University of Pennsylvania. Proposal drawings and model photographs from the project archive and Penn.',
    url:'https://psl.design.upenn.edu/project/dove-wave-inventory-constrained-design/',
    resource:'Project and proposal at Penn', link:'notra'
  }
];
