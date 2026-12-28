// Titles and years of papers come from the portfolio's public CV export.
export const works = [
  {
    slug: 'floorcheck', paper: 'Where Generated Floor Plans Stop',
    label: 'Floor plan evaluation', status: 'Preprint · arXiv:2611.00063',
    question: 'Can a floor plan match every requested adjacency and still fail a design check?',
    summary: 'A graph can tell you which rooms connect. It cannot tell you whether a bedroom is too narrow. Floorcheck tests individual room polygons and reports the first check a plan fails.',
    finding: 'A room squareness test calibrated by room type rejected 5% of RPLAN reference apartments and 33.7% of House-GAN++ plans. For House-GAN and House-GAN++, graph compatibility predicted whether a plan passed only about as well as chance.',
    use: 'Run the Python checker on 14,902 plans from House-GAN, House-GAN++, HouseDiffusion and GSDiff. The archive includes their room polygons so you can run the checks without training a generator.',
    authors: ['Yiliang Shao'], pdf: 'https://arxiv.org/pdf/2611.00063v2',
    links: [['Read the preprint','https://arxiv.org/abs/2611.00063v2'],['Run floorcheck','https://github.com/yiliangs/floorcheck'],['Code and data · v0.1.1','https://doi.org/10.5281/zenodo.23129970']],
    related: 'resibench'
  },
  {
    slug: 'resibench', title: 'ResiBench: A benchmark of whole-floor residential layout on three sources of rules',
    year: '2026', label: 'AI agents in architecture', status: 'Dataset and software · v1.0.0',
    authors: ['Yiliang Shao','Shulin Shang','Sidian Tu','Wenzhuo Cai'],
    question: 'Can a coding agent draw an apartment floor that architects would approve?',
    summary: 'ResiBench gives a coding agent a floor outline, cores and an apartment program. The agent draws walls and doors and labels rooms. A grader reconstructs the rooms and evaluates the plan.',
    finding: 'On the same 90 floors, Codex produced 27 plans that passed all three verdicts in one attempt with rules unstated and 67 with rules stated. The built plans passed all three on 62 floors. The benchmark evaluates regulations, practice and architectural judgment.',
    use: 'Explore 2,280 runs by Claude, Codex and Qwen across 150 residential floors. The archive includes prompts, drawings, grades and evaluation code. The results table identifies which floors each comparison covers.',
    doi: '10.5281/zenodo.24880378',
    links: [['Browse the benchmark','https://github.com/yiliangs/resibench'],['Compare results','https://github.com/yiliangs/resibench/blob/v1.0.0/RESULTS.md'],['Download the archive','https://doi.org/10.5281/zenodo.24880378']],
    related: 'floorcheck'
  },
  {
    slug: 'floor-types', paper: 'Deciding How Many Floor Types', label: 'Residential tower planning',
    status: 'Accepted · International Journal of Architectural Computing', authors: ['Yiliang Shao'],
    question: 'How many different floor plans does a residential tower actually need?',
    summary: 'A developer specifies the number of apartments of each type. A contractor wants as few different floor plans as possible. An exact optimization method tests which combinations of unit mix, floor area and repetition can coexist.',
    finding: 'In the 55-story example, three floor types cannot deliver the requested mix of 814 apartments. A feasible arrangement with four establishes the minimum. A search that runs out of time leaves the question open.',
    use: 'The reference solver uses count vectors and mixed-integer linear programming. The manuscript links to v1.2.0. The later release adds experiments on varying the program and minimum repetition.',
    image: 'fig-02.png', alt: 'Iterative unit planning compared with an exact feasibility test.',
    links: [['Reference solver','https://github.com/yiliangs/unit-mix-stacking'],['Experiments · v1.3.0','https://doi.org/10.5281/zenodo.24491690'],['Earlier archive · v1.2.0','https://doi.org/10.5281/zenodo.20652807']],
    related: 'floorcheck'
  },
  {
    slug: 'prototype-to-massing', paper: 'From Prototype to Massing', label: 'Façade modeling',
    status: 'Accepted full paper · ACADIA 2026', authors: ['Yiliang Shao'],
    question: 'How can an architect carry a façade detail from one bay to a whole building?',
    summary: 'An architect models a representative section of façade in Rhino. A graph neural network uses each element’s neighbors to match parts of that sample to the building, including bays with similar shapes but different surroundings.',
    finding: 'On held-out pairs from the synthetic design corpus, the network’s first choice matched the intended building segment 96.5% of the time, compared with 76.5% for direct geometric matching. The test measured the search from sample to building.',
    use: 'The Rhino demonstrator reverses the search to place details. The paper illustrates that step on four building models and shows what happens when the prototype omits a needed condition.',
    image: 'fig-01.jpg', alt: 'Building models paired with graphs representing their façades.',
    links: [['Read on arXiv','https://arxiv.org/abs/2610.14098']], related: 'floor-types'
  },
  {
    slug: 'notra', paper: 'Notra:', label: 'Timber fabrication', status: 'ACADIA 2025 · Project track',
    authors: ['Yulun Liu','Yiliang Shao','Yicheng Zhang','Yao Lu'],
    question: 'How can flat plywood form the curved joints of a timber frame?',
    summary: 'Notra uses cuts in plywood to form curved connections. A coffee table serves as a working prototype for a timber space frame.',
    finding: 'The team combined polyhedral graphic statics with kerf bending. Varying the spacing and depth of cuts let the team fabricate different joint curvatures from flat stock.',
    use: 'The project paper follows the geometry from form-finding through fabrication and assembly. Yulun Liu and Yiliang Shao share first authorship.',
    image: 'fig-01.jpg', alt: 'Notra, a table built as a prototype for a kerf-bent timber frame.',
    links: [], related: 'timber-stm'
  },
  {
    slug: 'timber-stm', paper: 'Application of Graphic Statics', label: 'Structural design',
    status: 'Buildings · 13(12), 2946', authors: ['Yuanben Gao','Yiliang Shao','Masoud Akbarzadeh'],
    question: 'How can the path of a load guide the design of a timber structure?',
    summary: 'This study combines graphic statics and topology optimization to design timber structures around the forces their members carry.',
    finding: 'The method starts from loads, support conditions and a maximum span. It searches for a strut-and-tie model that minimizes the load path, separating compression members from tension ties.',
    use: 'The article connects the optimization procedure to a timber structure. The diagrams trace how the force system shapes the geometry.',
    image: 'hero.jpg', alt: 'Timber design study using graphic statics and strut-and-tie optimization.',
    doi: '10.3390/buildings13122946', links: [['Publisher’s article','https://doi.org/10.3390/buildings13122946']], related: 'notra'
  }
];
