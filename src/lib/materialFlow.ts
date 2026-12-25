/** The five chapters of the Materials page, in the order they play. */
export type MaterialChapter = {
  /** Picks the 3D story and the still picture. */
  key: 'sugarcane' | 'areca' | 'paper' | 'wood' | 'tissue';
  /** Slug of the material in the database, also the anchor of its notes. */
  slug: string;
  word: string;
  tab: string;
  tone: string;
  text: string;
  /** What the finished picture shows. */
  shown: string;
  steps: { title: string; text: string }[];
};

export const materialFlow: MaterialChapter[] = [
  {
    key: 'sugarcane',
    slug: 'sugarcane-bagasse',
    word: 'Sugarcane',
    tab: 'Sugarcane',
    tone: '#c3d7b6',
    text: 'The juice goes into your glass. The fibre left behind becomes light, rigid plates, trays and bowls.',
    shown: 'Sugarcane plate, meal tray and bowl',
    steps: [
      {
        title: 'Press the cane',
        text: 'Juicing leaves a fibre called bagasse.',
      },
      {
        title: 'Loosen the fibre',
        text: 'The fibres are separated and mixed into a pulp.',
      },
      {
        title: 'Set the shape',
        text: 'Heat and pressure turn the pulp into tableware.',
      },
    ],
  },
  {
    key: 'areca',
    slug: 'areca-palm-leaf',
    word: 'Areca palm',
    tab: 'Areca',
    tone: '#efdcb9',
    text: 'No two plates match. The lines you see are the grain of a palm sheath that fell from the tree.',
    shown: 'Areca palm leaf plate and bowl',
    steps: [
      {
        title: 'Gather the sheaths',
        text: 'The base of each leaf falls from the areca palm.',
      },
      {
        title: 'Wash and dry',
        text: 'The sheaths are cleaned, opened out and dried.',
      },
      {
        title: 'Press with heat',
        text: 'A heated mould curves each sheath into a plate or bowl.',
      },
    ],
  },
  {
    key: 'paper',
    slug: 'paperboard-cups',
    word: 'Kraft paper',
    tab: 'Paper',
    tone: '#dcc4a8',
    text: 'Run a finger over the ridges. The ribbed sleeve gives the cup its grip and a layer of insulation.',
    shown: 'Ripple paper cup and double-wall paper cup',
    steps: [
      {
        title: 'Roll the cup',
        text: 'Flat paperboard wraps into a tapered wall.',
      },
      {
        title: 'Rib the sleeve',
        text: 'A second sheet of kraft paper is formed into ripples.',
      },
      {
        title: 'Wrap it round',
        text: 'The sleeve closes around the inner cup.',
      },
    ],
  },
  {
    key: 'wood',
    slug: 'wooden-cutlery',
    word: 'Natural wood',
    tab: 'Wood',
    tone: '#d3ddcd',
    text: 'A slim handle, a proper scoop and tines that hold. The grain runs the full length of each piece.',
    shown: 'Wooden spoon and wooden fork',
    steps: [
      { title: 'Start with wood', text: 'A log gives a thin, even board.' },
      {
        title: 'Form the pieces',
        text: 'The spoon and fork take shape from the board.',
      },
      {
        title: 'Smooth the edges',
        text: 'Handles and edges are finished for a comfortable hold.',
      },
    ],
  },
  {
    key: 'tissue',
    slug: 'paper-napkins',
    word: 'Soft tissue',
    tab: 'Tissue',
    tone: '#dfe4d6',
    text: 'The last thing on the table and the first one everyone reaches for. Two thin sheets, folded square.',
    shown: 'Folded paper napkins',
    steps: [
      {
        title: 'Start with a sheet',
        text: 'Thin, unscented tissue forms each ply.',
      },
      {
        title: 'Layer two plies',
        text: 'Together they add body and absorbency.',
      },
      {
        title: 'Fold it square',
        text: 'Folded to sit beside a plate or under cutlery.',
      },
    ],
  },
];
