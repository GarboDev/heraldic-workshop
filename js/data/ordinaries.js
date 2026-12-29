// Divisions, lines of partition, ordinaries and cotises. The geometry is in render.js.
window.H = window.H || {};

H.lines = {
  straight:  { da: 'lige', en: '', from: 500 },
  wavy:      { da: 'bølget', en: 'wavy', from: 1200 },
  engrailed: { da: 'tunget udad', en: 'engrailed', from: 1230 },
  invected:  { da: 'tunget indad', en: 'invected', from: 1400 },
  indented:  { da: 'tandet', en: 'indented', from: 1200 },
  dancetty:  { da: 'stortandet', en: 'dancetty', from: 1200 },
  embattled: { da: 'tinnet', en: 'embattled', from: 1250 },
  nebuly:    { da: 'skydelt', en: 'nebuly', from: 1230 },
  raguly:    { da: 'grenet', en: 'raguly', from: 1450 },
  // Mostly German. The years are estimates
  grady:     { da: 'trappeformet', en: 'embattled grady', from: 1300, weight: 0.05 },
  potenty:   { da: 'krykkeformet', en: 'potenty', from: 1350, weight: 0.05 },
  sapine:    { da: 'granformet', en: 'sapiné', from: 1400, weight: 0.05 },
  linden:    { da: 'lindebladsformet', en: 'of linden leaves', from: 1300, weight: 0.05 }
};

// two: uses two tinctures (three: also a third), lines: can have a patterned line of partition, n: number of stripes
// The weights of the pallets and pales are low on purpose: in medieval arms they are far rarer than fesses and bars, see `ords` and `divs` in periods.js for the exceptions
H.divisions = {
  plain:    { da: 'Ensfarvet', from: 500, weight: 20 },
  perpale:  { da: 'Kløvet (lodret delt)', bda: 'Kløvet', en: 'Per pale', two: true, lines: true, from: 1100, weight: 3 },
  perfess:  { da: 'Delt (vandret)', bda: 'Delt', en: 'Per fess', two: true, lines: true, from: 1100, weight: 3 },
  tierfess: { da: 'To gange delt (tre vandrette dele)', bda: 'To gange delt', en: 'Tierced per fess', two: true, three: true, lines: true, from: 1250, weight: 0.4 },
  tierpale: { da: 'To gange kløvet (tre lodrette dele)', bda: 'To gange kløvet', en: 'Tierced per pale', two: true, three: true, lines: true, from: 1250, weight: 0.25 },
  tierpall: { da: 'Gaffeldelt (tre dele)', bda: 'Gaffeldelt', en: 'Tierced per pall', two: true, three: true, from: 1300, weight: 0.12 },
  perbend:  { da: 'Skrådelt', bda: 'Skrådelt', en: 'Per bend', two: true, lines: true, from: 1130, weight: 1.5 },
  perbends: { da: 'Venstre skrådelt', bda: 'Venstre skrådelt', en: 'Per bend sinister', two: true, lines: true, from: 1130, weight: 0.7 },
  perchev:  { da: 'Sparredelt', bda: 'Sparredelt', en: 'Per chevron', two: true, lines: true, from: 1250, weight: 1 },
  quarterly:{ da: 'Firdelt', bda: 'Firdelt', en: 'Quarterly', two: true, lines: true, from: 1130, weight: 2 },
  persalt:  { da: 'Skråfirdelt', bda: 'Skråfirdelt', en: 'Per saltire', two: true, lines: true, from: 1200, weight: 0.8 },
  gyronny:  { da: 'Gyronné (otte trekanter)', bda: 'Ottedelt i gyroner', en: 'Gyronny of eight', two: true, from: 1200, weight: 1 },
  paly:     { da: 'Lodrette striber', bda: 'Pælevis stribet', en: 'Paly', two: true, lines: true, n: [4, 12, 6], from: 1130, weight: 0.25 },
  barry:    { da: 'Vandrette striber', bda: 'Bjælkevis stribet', en: 'Barry', two: true, lines: true, n: [4, 12, 6], from: 1130, weight: 3 },
  bendy:    { da: 'Skrå striber', bda: 'Skråstribet', en: 'Bendy', two: true, n: [4, 12, 6], from: 1130, weight: 1.5 },
  chequy:   { da: 'Skakternet', bda: 'Skakternet', en: 'Chequy', two: true, from: 1130, weight: 1.5 },
  lozengy:  { da: 'Rudet', bda: 'Rudet', en: 'Lozengy', two: true, from: 1150, weight: 1 },
  lozbend:  { da: 'Skrårudet (som Bayern)', bda: 'Skrårudet', en: 'Lozengy in bend', two: true, from: 1200, weight: 0 },
  vairy:    { da: 'Gråværk i valgfrie farver', bda: 'Gråværk', en: 'Vairy', two: true, from: 1200, weight: 0.15 },
  fretty:   { da: 'Gitterværk', bda: 'Gitterværk', en: 'Fretty', two: true, from: 1200, weight: 0.3 } // the first tincture is the field and the second the interlaced strips
};

// Narrow strips along both sides of a single ordinary marked `cotised`. The years are estimates
H.cotises = {
  plain:  { da: 'glatte', en: 'plain', from: 1180 },
  potent: { da: 'krykkeformede', en: 'potent-counter-potent', from: 1180 }
};

// Patterns in two tinctures on an ordinary marked `two`. rows: how many rows of pieces. A bordure can only be compony
H.patterns = {
  compony: { da: 'stykket', das: 'stykkede', en: 'compony', name: 'Stykket', rows: 1, from: 1200 },
  counter: { da: 'dobbelt stykket', das: 'dobbelt stykkede', en: 'counter-compony', name: 'Dobbelt stykket', rows: 2, from: 1200 },
  chequy:  { da: 'skakternet', das: 'skakternede', en: 'chequy', name: 'Skakternet', rows: 3, from: 1150 }
};

// central: runs through the centre of the field and divides the space. margin: lies along the edge.
// lax: the rule of tincture is traditionally applied less strictly (chief, bordure, label etc.)
H.ordinaries = {
  fess:    { central: true, cotised: true, two: true, da: ['en', 'bjælke', 'bjælker'], en: ['fess', 'bars'], lines: true, max: 4, from: 500, weight: 6 },
  pale:    { central: true, cotised: true, two: true, da: ['en', 'pæl', 'pæle'], en: ['pale', 'pallets'], lines: true, max: 4, from: 1100, weight: 0.5 },
  bend:    { central: true, cotised: true, two: true, da: ['en', 'skråbjælke', 'skråbjælker'], en: ['bend', 'bendlets'], lines: true, max: 4, from: 1130, weight: 5 },
  bends:   { central: true, cotised: true, two: true, da: ['en', 'venstre skråbjælke', 'venstre skråbjælker'], en: ['bend sinister', 'bendlets sinister'], lines: true, max: 4, from: 1130, weight: 1 },
  chevron: { central: true, cotised: true, two: true, da: ['en', 'sparre', 'sparrer'], en: ['chevron', 'chevronels'], lines: true, max: 3, from: 1130, weight: 5 },
  cross:   { central: true, two: true, da: ['et', 'gennemgående kors', 'kors'], en: ['cross', 'crosses'], lines: true, max: 1, from: 500, weight: 5 },
  saltire: { central: true, two: true, da: ['et', 'andreaskors', 'andreaskors'], en: ['saltire', 'saltires'], lines: true, max: 1, from: 1150, weight: 2.5 },
  pall:    { central: true, da: ['et', 'gaffelkors', 'gaffelkors'], en: ['pall', 'palls'], lines: true, max: 1, from: 1250, weight: 0.6 },
  pile:    { central: true, da: ['en', 'nedadvendt spids', 'spidser'], en: ['pile', 'piles'], lines: true, max: 1, from: 1200, weight: 0.8 },

  chief:   { lax: true, da: ['et', 'skjoldhoved', 'skjoldhoveder'], en: ['chief', 'chiefs'], two: true, lines: true, max: 1, from: 1130, weight: 4 },
  base:    { lax: true, da: ['en', 'skjoldfod', 'skjoldfødder'], en: ['base', 'bases'], lines: true, max: 1, from: 1300, weight: 0.7 },
  bordure: { lax: true, da: ['en', 'bort', 'borter'], en: ['bordure', 'bordures'], two: true, lines: true, max: 1, from: 1180, weight: 2.5 },
  orle:    { da: ['en', 'indre bort', 'indre borter'], en: ['orle', 'orles'], max: 1, from: 1180, weight: 0.8 },
  tressure:{ da: ['en', 'dobbelt smal inderbort', 'inderborter'], en: ['double tressure', 'tressures'], max: 1, from: 1230, regions: ['eng', 'sco'], weight: 0.3 },
  tressureflory: { da: ['en', 'dobbelt smal inderbort med liljer', 'inderborter med liljer'], en: ['double tressure flory-counter-flory', 'tressures flory-counter-flory'], max: 1, from: 1230, regions: ['eng', 'sco'], weight: 0 },
  // Chains, best known from Navarre. weight 0: never drawn by the generator, so old seeds still give the same arms. The years are estimates
  chain:   { da: ['en', 'kædebort', 'kædeborte'], en: ['orle of chain', 'orles of chain'], max: 1, from: 1200, weight: 0 },
  chains:  { da: ['en', 'kædebort med otte arme', 'kædeborte med otte arme'], en: ['cross, saltire and orle of chains', 'crosses, saltires and orles of chains'], max: 1, from: 1200, weight: 0 },
  canton:  { lax: true, da: ['en', 'kanton', 'kantoner'], en: ['canton', 'cantons'], max: 1, from: 1200, weight: 0.8 },
  escutcheon: { da: ['et', 'hjerteskjold', 'hjerteskjolde'], en: ['inescutcheon', 'inescutcheons'], max: 1, from: 1200, weight: 0.8 },
  label:   { lax: true, da: ['en', 'turnerkrave', 'turnerkraver'], en: ['label of three points', 'labels'], max: 1, from: 1200, weight: 0.4 }
};
