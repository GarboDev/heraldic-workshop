// Periods, regions and themes. The weights are estimates for the generator, not statistics.
window.H = window.H || {};

H.periods = {
  p1: { da: 'Præ-heraldisk, ca. 500-1130', short: '500-1130', start: 500, end: 1130, pre: true,
        note: 'Der fandtes endnu ikke arvelige våben eller faste farveregler. Designet er en fri rekonstruktion af periodens tegn og bannere.' },
  p2: { da: 'Tidlig heraldik, 1130-1250', short: '1130-1250', start: 1130, end: 1250, maxCharges: 1, note: 'Få farver, enkle inddelinger og gerne kun én hovedfigur.' },
  p3: { da: 'Klassisk heraldik, 1250-1400', short: '1250-1400', start: 1250, end: 1400, maxCharges: 2, note: 'Våbenruller, pelsværk og slægtsmærker bliver almindelige.' },
  p4: { da: 'Senmiddelalder, 1400-1500', short: '1400-1500', start: 1400, end: 1500, maxCharges: 3, note: 'Firdelte skjolde, standarter og flere figurer vinder frem.' },
  p5: { da: 'Tidlig moderne tid, 1500-1700', short: '1500-1700', start: 1500, end: 1700, maxCharges: 3, note: 'Kartoucher og mere sammensatte våben bliver moderne.' }
};

H.regions = {
  eng: { da: 'England',                  t: { or: 5, argent: 5, gules: 6, azure: 5, sable: 4, vert: 1.5, purpure: 0.3, ermine: 1 } },
  fra: { da: 'Frankrig',                 t: { or: 5, argent: 5, gules: 5, azure: 7, sable: 2.5, vert: 1, purpure: 0.2, ermine: 0.8, vair: 0.8 } },
  hre: { da: 'Det Tysk-Romerske Rige',   t: { or: 5, argent: 6, gules: 6, azure: 3, sable: 6, vert: 1, purpure: 0.1 } },
  nor: { da: 'Norden',                   t: { or: 5, argent: 5, gules: 6, azure: 6, sable: 2, vert: 0.8, purpure: 0.1 } },
  ibe: { da: 'Den Iberiske Halvø',       t: { or: 7, argent: 4, gules: 7, azure: 3, sable: 2, vert: 2.5, purpure: 0.6 } },
  ita: { da: 'Italien',                  t: { or: 5, argent: 5, gules: 6, azure: 6, sable: 2.5, vert: 1.5, purpure: 0.2 } },
  pol: { da: 'Polen',                    t: { or: 4, argent: 6, gules: 8, azure: 5, sable: 1, vert: 0.8, purpure: 0.1 } }
};

H.themes = { any: 'Alle temaer', krig: 'Krig', tro: 'Tro', soefart: 'Søfart', handel: 'Handel', magt: 'Magt', natur: 'Natur' };
