export interface OccasionPhoto {
  src: string;
  alt: string;
  caption: string;
}

function scene(file: string, caption: string, alt: string): OccasionPhoto {
  return { src: '/images/occasions/' + file + '.webp', caption, alt };
}

const picnic = scene('travel-circular', 'Family picnic', 'A family enjoying lunch on round plates by the lake');
const road = scene('travel-3ct', 'Road trip', 'A family serving lunch in divided trays at a roadside stop');
const dinner = scene('meal-classic-3', 'Family dinner', 'A family sharing a meal at home with sugarcane tableware');
const lunch = scene('meal-classic-2', 'Community lunch', 'Guests serving lunch from an outdoor buffet');
const buffet = scene('meal-classic-1', 'Team buffet', 'An office lunch with sugarcane plates, bowls and cups');

const photos: Record<string, OccasionPhoto[]> = {
  'travel-3ct': [road, scene('road-meal', 'Place setting', 'A three-compartment tray with chapatis, potatoes and cucumber beside wooden cutlery')],
  'travel-circular': [picnic],
  prasad: [
    scene('distribution', 'Sharing prasad', 'A volunteer distributing prasadam in a temple courtyard'),
    scene('prasad', 'Offerings', 'Prasad served on a sugarcane plate with small bowls and cups'),
  ],
  pooja: [scene('pooja', 'Pooja ceremony', 'A family gathered for pooja with offerings and tableware in the foreground')],
  'snacks-classic': [scene('snacks-classic', 'Birthday party', 'Children enjoying snacks on sugarcane plates')],
  'snacks-elite': [scene('snacks-elite', 'Birthday party', 'Children enjoying snacks on palm leaf plates')],
  'meal-classic': [dinner, lunch, buffet],
  'meal-mixed': [
    scene('meal-mixed-1', 'Garden lunch', 'A garden gathering with palm leaf dinner plates and sugarcane bowls'),
    scene('meal-mixed-2', 'Family meal', 'Family dining with palm leaf plates and white side dishes'),
  ],
  'meal-elite': [scene('meal-elite-1', 'Outdoor feast', 'Guests dining outdoors with palm leaf plates and bowls')],
  family: [dinner],
  function: [lunch, buffet],
  individual: [scene('road-meal', 'Lunch for one', 'One three-compartment tray with wooden cutlery and tissues')],
};

export function occasionPhotos(view?: string): OccasionPhoto[] {
  return view ? photos[view] ?? [] : [];
}
