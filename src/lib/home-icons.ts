/** How many files the icons of Home are dealt into (`public/data/home-<n>.json`). A visit loads two of them. */
export const HOME_SETS = 12;

/** The icons that can show up in the moving rows on Home: clear shapes from every corner of the library, new ones included. */
export const HOME_ICONS =
  `
  agent brain-circuit chat-sparkle microchip robot sparkles wand-sparkle bird butterfly cat dog fish owl
  paw-print rabbit turtle buildings castle lighthouse store windmill gift handbag package shopping-bag
  shopping-cart tag chat-circle envelope megaphone paper-plane phone color-palette cube eye magic-wand
  paint-brush pen-tool stack-three bug code git-branch kanban puzzle-piece terminal-window webhook clipboard
  folder note paperclip pin scissors trash backpack book-open graduation smiley smiley-cool balloon confetti
  party-popper ticket crown sneaker sunglasses cake cherries coffee hamburger ice-cream pizza hand-heart
  handshake hand-waving brain dna heart stethoscope armchair lamp compass globe house map-trifold calculator
  chart-pie-slice infinity camera headphone image microphone music-notes play-circle vinyl-record credit-card
  piggy-bank wallet cactus flower-lotus leaf mountains palm-tree tree users fingerprint key lock shield-check
  astronaut atom flask planet telescope basketball game-controller medal soccer-ball trophy bell cloud-check
  gear laptop lightbulb lightning alarm calendar hourglass hammer toolbox airplane bicycle car hot-air-balloon
  rocket sailboat train cloud-sun moon-stars rainbow snowflake sun umbrella
`
    .trim()
    .split(/\s+/);

/** One file: icon → its drawing in Stroke, Solid and Twotone. */
export type HomeSet = Record<string, [stroke: string, solid: string, twotone: string]>;

/** "paper-plane" → "Paper Plane", as the library names it, without its list of all icons in the page. */
export const homeName = (slug: string) =>
  slug === "dna" ? "DNA" : slug.replace(/(^|-)([a-z])/g, (_, dash: string, letter: string) => (dash && " ") + letter.toUpperCase());

/** Deals the icons out one by one, so every file has a mix of subjects. */
export const homeSet = (index: number) => HOME_ICONS.filter((_, i) => i % HOME_SETS === index);
