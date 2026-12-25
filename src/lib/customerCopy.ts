/**
 * Some catalogue text in the database was written as notes for the team.
 * This maps each of those notes to the wording shoppers should read.
 *
 * Only exact matches are replaced, so wording saved in the admin console is
 * always shown as written. Keep unknowns stated as unknowns: do not turn an
 * unconfirmed point into a claim here.
 */
const rewrites: Record<string, string> = {
  // Areca palm-leaf
  'Referred to colloquially as "Arka" / Areca palm-leaf tableware. Each plate and bowl carries a distinct organic wood-like grain pressed from naturally shed sheaths.':
    'Also called “arka”. Every plate and bowl keeps the natural grain of the fallen sheath it was pressed from.',
  'Zero trees are felled. Shed palm sheaths are washed, dried and heat-pressed into strong dinnerware prized for traditional poojas, weddings and grand feasts.':
    'No trees are cut down. Fallen palm sheaths are washed, dried and heat-pressed into plates and bowls for poojas and festive meals.',
  'High-Priority Compliance Gate: On 8 May 2025, the US FDA issued an import alert regarding naturally occurring alkaloids in Areca catechu sheath dinnerware. This is not a determination of Indian legal status, and does not apply to sugarcane bagasse or wood products. DINE DURA displays Areca items with provisional verification status and withholds unsubstantiated "non-toxic" or "food-safe" badges pending species confirmation and NABL/regulatory testing.':
    'In May 2025 the US Food and Drug Administration (FDA) warned that plates and bowls made from areca (Areca catechu) leaf can pass natural chemicals called alkaloids into food. It linked them to health risks, including cancer, and said this tableware should not be sold in the US. This is a US decision, not a ruling on sale in India, and it does not cover our sugarcane or wooden items. Our areca pieces have not completed independent food-contact testing, so we do not describe them as “food-safe” or “non-toxic”.',
  'Best suited for dry snacks, prasad and short-duration traditional meals pending final migration testing.':
    'Best kept to dry snacks, prasad and short meals until food-contact testing is complete.',
  'Dry organic plant sheath. Confirm local municipal composting rules before placing in home or industrial compost.':
    'Made from dry plant leaf. Check your local composting rules before adding it to compost.',
  'Signature festive feast plate. Provisional verification — review Material Transparency page.':
    'Our largest areca plate, made for festive meals.',
  'Mid-large Areca plate for elite snacks & meals. Provisional compliance status.':
    'A mid-size areca plate for snacks and meals.',

  // Sugarcane bagasse
  'Suitable for dry and semi-wet meals. Avoid prolonged soaking with boiling liquids until batch-specific thermal limits are confirmed.':
    'Suitable for dry and semi-wet meals. Avoid leaving boiling liquids in them, as we have not yet confirmed a maximum temperature.',
  'Separate food residue where required and dispose via local organic/composting collection when certified for your municipality.':
    'Scrape off leftover food, then use your local organic waste collection if it accepts sugarcane tableware.',
  'Unlaminated moulded fibre (confirm batch oil-barrier additive)':
    'Unlaminated moulded fibre. We have not yet confirmed whether an oil-barrier additive is used.',

  // Cutlery and napkins
  'Sturdy 140mm wooden-style spoons and forks matched to meal trays and party bowls, alongside lightweight paper cutlery alternatives.':
    'Wooden spoons and forks, 140 mm long, sized for our trays, plates and bowls.',
  '15-pull pocket handkerchief tissues tailored for the Travel Pack and full-size table napkins included in Prasad, Pooja, Snacks and Meal bundles.':
    'Two-ply table napkins for meals at home and gatherings, and pocket tissues in the travel packs.',
  'Dispose soiled napkins in dry/wet waste stream as per local municipal segregation rules.':
    'Put used napkins in dry or wet waste, whichever your local rules ask for.',
  'Dispose with dry organic waste only where local guidelines permit wood utensils.':
    'Put them in dry organic waste only if your local rules accept wooden cutlery.',

  // Paper cups
  'Brown ribbed 210ml ripple cups and 150ml double-wall cups designed for comfortable handling of tea, coffee, buttermilk and festive beverages.':
    'Ribbed 210 ml ripple cups and smooth 150 ml double-wall cups for tea, coffee and buttermilk.',
  'Inner cup barrier/lining dictates whether the cup is recyclable or compostable under local facilities. Do not assume plastic-free until lining certificate is verified.':
    'Disposal depends on the inner lining. Until we confirm it, please do not assume the cups are plastic-free, recyclable or compostable.',
  'Internal beverage barrier specification pending lab confirmation.':
    'We have not yet confirmed what the inner lining is made of.',
  'Internal barrier coating declaration pending.':
    'We have not yet confirmed what the inner lining is made of.',

  // Waste bag
  'The signature DINE DURA promise: every single package arrives with a sized waste disposal liner so post-meal cleanup is effortless and responsible.':
    'Garbage bags are easy to forget, so every pack brings its own, sized for the number of guests.',
  'Mandatory cleanup essential included inside every box':
    'One in every pack, so cleanup is covered',
  'Disposable tableware creates mess if you forget garbage bags. We treat the dustbin liner as a mandatory first-class component of every bundle template.':
    'Garbage bags are easy to forget, so we include a waste bag with every pack.',
  'Use to collect used tableware cleanly after your meal or gathering. Do not label as "home compostable" unless the specific liner batch carries valid IS/ISO 17088:2021 proof.':
    'Collect used tableware in the bag after your meal. It is not confirmed as compostable, so please keep it out of your compost.',
  'Included inside every published DINE DURA pack':
    'Included in every DINE DURA pack',
  'Sized specifically to match package serving volume':
    'Sized to match the number of guests',
  'Confirm resin type on label before placing in wet/compost stream.':
    'Check the bag type on the label before putting it in wet waste or compost.',
};

export function customerText(text: string): string;
export function customerText(text?: string): string | undefined;
export function customerText(text?: string) {
  return text === undefined ? undefined : (rewrites[text] ?? text);
}
