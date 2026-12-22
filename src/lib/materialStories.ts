export const stories = [
  {
    sku: 'DD-BAG-10-PLT',
    model: 1,
    tab: 'Plate',
    title: 'Sugarcane',
    piece: 'plate',
    material: 'Sugarcane bagasse',
    tone: '#d3e1c8',
    text: 'The juice goes into your glass. The fibre left behind becomes a light, rigid plate with a raised rim.',
    steps: [
      [
        'Press the cane',
        'Juice extraction leaves a fibrous residue called bagasse.',
      ],
      ['Make the pulp', 'The fibres are separated and mixed into a pulp.'],
      ['Shape the rim', 'Heat and pressure set the pulp into a shallow plate.'],
    ],
  },
  {
    sku: 'DD-ARE-4-BWL',
    model: 2,
    tab: 'Bowl',
    title: 'Areca palm',
    piece: 'bowl',
    material: 'Fallen palm sheath',
    tone: '#f1e1c5',
    text: 'Every bowl carries a different pattern. Those fine lines follow the grain of the fallen palm sheath.',
    steps: [
      [
        'Gather the sheaths',
        'The base of the leaf falls naturally from the areca palm.',
      ],
      ['Wash and dry', 'The sheaths are cleaned and dried before pressing.'],
      [
        'Press into shape',
        'A heated mould curves the sheath into a small bowl.',
      ],
    ],
  },
  {
    sku: 'DD-CUP-210-RIP',
    model: 0,
    tab: 'Cup',
    title: 'Kraft paper',
    piece: 'ripple cup',
    material: 'Kraft paperboard',
    tone: '#e8d9c7',
    text: 'Run your fingers over the ridges. A corrugated outer sleeve gives this cup its grip and adds an insulating layer.',
    steps: [
      ['Form the body', 'The paperboard wraps into a tapered cup.'],
      ['Shape the sleeve', 'A second layer of kraft paper forms the ripples.'],
      [
        'Wrap the cup',
        'The ribbed sleeve sits around the inner wall. Lining details are pending.',
      ],
    ],
  },
  {
    sku: 'DD-BAG-10-3CT',
    model: 5,
    tab: 'Tray',
    title: 'Sugarcane',
    piece: 'meal tray',
    material: 'Moulded fibre',
    tone: '#d8e2c8',
    text: 'Rice, gravy and a dry side can travel together. The same sugarcane fibre used in our plates forms three separate wells.',
    steps: [
      [
        'Recover the fibre',
        'The stalks left after juicing supply the bagasse.',
      ],
      [
        'Fill the mould',
        'Pulp follows the contours of the three compartments.',
      ],
      [
        'Set the dividers',
        'Heat and pressure form the walls and rim in one piece.',
      ],
    ],
  },
  {
    sku: 'DD-CUT-SPN-140',
    model: 3,
    tab: 'Spoon',
    title: 'Natural wood',
    piece: 'spoon',
    material: 'Wood',
    tone: '#d8e2d5',
    text: 'A slim handle and a shallow scoop make room for the last spoonful of kheer. The wood grain runs along the handle.',
    steps: [
      ['Start with wood', 'Natural wood gives the handle its rigidity.'],
      ['Form the scoop', 'A curved head broadens from the narrow handle.'],
      [
        'Smooth the edges',
        'A smooth finish rounds off the handle and spoon edge.',
      ],
    ],
  },
  {
    sku: 'DD-CUT-FRK-PAP',
    model: 4,
    tab: 'Fork',
    title: 'Pressed paper',
    piece: 'fork',
    material: 'Compressed paper',
    tone: '#d9dfc3',
    text: 'Paper takes on a different role here. Compression gives this lightweight fork enough structure for fruit, pastries and snacks.',
    steps: [
      ['Start with paper', 'Paper forms the handle and the head of the fork.'],
      [
        'Compress the fibres',
        'Pressure brings the fibres together into a firmer sheet.',
      ],
      [
        'Shape the tips',
        'The fork narrows into short tines for picking up small bites.',
      ],
    ],
  },
  {
    sku: 'DD-NAP-TBL',
    model: 6,
    tab: 'Napkin',
    title: 'Soft paper',
    piece: 'napkin',
    material: 'Two-ply tissue',
    tone: '#e1e5d7',
    text: 'A light paper napkin finishes each place setting. Unfold it to see how two thin sheets work together.',
    steps: [
      ['Start with tissue', 'A thin sheet of unscented paper forms each ply.'],
      ['Layer the sheets', 'Two plies give the napkin body and absorbency.'],
      [
        'Fold for the table',
        'The folded square fits beside a plate or under cutlery.',
      ],
    ],
  },
];
export type Story = (typeof stories)[number] & {
  slug: string;
  size: string;
  price: string;
  photo: string;
  unit: string;
};
