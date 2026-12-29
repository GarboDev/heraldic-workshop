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

// Regional habits, used by the generator, the suggestions and the family series. Everything is relative to the normal weight (1), and what is not mentioned is normal.
// t: tinctures, metal: how often the field is a metal, plan: how often arms are built on an ordinary, an ordinary with charges or a division, edge: chiefs, bordures etc.,
// ords, divs, lines: weights by id (rest: all the others), furs: chance of a fur as the field and which ones, quarter: quartering, mount: chance of a green base,
// kin: how the branches of a family differ (the moves in family.js), custom: the same in words, crests: what stands on the helm.
H.regions = {
  eng: { da: 'England',                  t: { or: 5, argent: 5, gules: 6, azure: 5, sable: 4, vert: 1.5, purpure: 0.3, ermine: 1 }, metal: 0.45,
         ords: { chevron: 2, pile: 2, chief: 1.3 }, lines: { engrailed: 3 }, furs: { chance: 0.07, ermine: 6, ermines: 0.6, vair: 1.5, potent: 0.2 },
         kin: { mark: 2.5, bordure: 0.6, compony: 0.5, crest: 0.2 }, custom: 'I England kunne sønnerne kendes på små mærker, f.eks. en halvmåne eller en stjerne.',
         crests: { lionstatant: 4, lionhead: 3, eaglehead: 2, griffinhead: 2, stagheadcouped: 2, boarhead: 2, unicornhead: 1, dragonhead: 1.5, armarmour: 2, armembowed: 1, feathers: 1.5, wing: 1 } },
  sco: { da: 'Skotland',                 t: { or: 5, argent: 6, gules: 6, azure: 6, sable: 3, vert: 1.5, purpure: 0.2, ermine: 0.6 }, metal: 0.5,
         ords: { saltire: 3, chevron: 1.4, bordure: 1.8, chief: 1.3 }, lines: { engrailed: 3 }, furs: { chance: 0.04, ermine: 6, vair: 1 }, quarter: 1.2,
         kin: { bordure: 8, compony: 5, mark: 0.4, chief: 0.5, crest: 0.4, otherFigure: 0.3, otherOrd: 0.3, invert: 0.4 }, custom: 'I Skotland deler et slægtsnavn ét grundvåben, og grenene kendes især på forskellige borter.',
         crests: { boarhead: 4, stagheadcouped: 3, armarmour: 2, armembowed: 2, lionhead: 2, eaglehead: 1.5, horsehead: 1, unicornhead: 1 } },
  fra: { da: 'Frankrig',                 t: { or: 5, argent: 5, gules: 5, azure: 7, sable: 2.5, vert: 1, purpure: 0.2, ermine: 0.8, vair: 0.8 },
         ords: { pale: 1.5 }, divs: { paly: 1.5, vairy: 2, fretty: 2 }, furs: { chance: 0.06, ermine: 4, vair: 4, countervair: 0.5, potent: 0.4 },
         kin: { bordure: 1.8, compony: 1.8, mark: 0.4, crest: 0.2 }, custom: 'I Frankrig fik yngre linjer ofte en turnerkrave eller en bort.',
         crests: { lionhead: 3, eaglehead: 2, feathers: 2, wing: 2, stagheadcouped: 1.5, unicornhead: 1 } },
  hre: { da: 'Det Tysk-Romerske Rige',   t: { or: 5, argent: 6, gules: 6, azure: 3, sable: 6, vert: 1, purpure: 0.1 }, plan: { both: 0.7, div: 1.6 }, edge: 0.6,
         ords: { bordure: 0.5 }, divs: { tierfess: 2.5, tierpale: 2, tierpall: 4, perbends: 1.5 }, lines: { grady: 15, potenty: 12, sapine: 10, linden: 20, engrailed: 0.6, invected: 0.4 }, furs: { chance: 0.02, ermine: 2, vair: 2, kursch: 3 },
         kin: { crest: 9, fieldColour: 2, figureColour: 2.5, bordure: 0.2, compony: 0.1, mark: 0.1, canton: 0.2, orle: 0.2, onOrd: 0.4, chief: 0.5 }, custom: 'I de tyske lande beholdt grenene gerne skjoldet og skiftede i stedet hjelmtegn eller farver.',
         crests: { buffalohorns: 6, wing: 5, attire: 2, feathers: 2, eaglehead: 1, lionhead: 1, doghead: 1, goathead: 1, moorhead: 0.6, horsehead: 1 } },
  nor: { da: 'Norden',                   t: { or: 5, argent: 5, gules: 6, azure: 6, sable: 2, vert: 0.8, purpure: 0.1 }, plan: { both: 0.8, div: 1.2 }, edge: 0.6,
         ords: { bordure: 0.5 }, lines: { grady: 5, potenty: 4, sapine: 3, linden: 6 }, furs: { chance: 0.006, ermine: 2, vair: 2 },
         kin: { crest: 7, figureColour: 2, fieldColour: 2, bordure: 0.4, compony: 0.2, mark: 0.2, canton: 0.3 }, custom: 'I Norden var der ingen fast skik for at skelne slægtens grene. Skjoldet var ofte uændret, mens hjelmtegn eller farver kunne skifte.',
         crests: { buffalohorns: 8, wing: 4, feathers: 2.5, attire: 1.5, lionhead: 0.6, eaglehead: 0.6 } },
  ibe: { da: 'Den Iberiske Halvø',       t: { or: 7, argent: 4, gules: 7, azure: 3, sable: 2, vert: 2.5, purpure: 0.6 }, metal: 0.5, edge: 1.7,
         ords: { bordure: 5, pale: 4 }, divs: { paly: 5, quarterly: 2 }, furs: { chance: 0.02, ermine: 3, vair: 3 }, quarter: 1.6,
         kin: { bordure: 5, compony: 2, mark: 0.2, canton: 1.5, crest: 0.3 }, custom: 'I Spanien og Portugal ses borter ofte, og firdelte våben viser, hvilke slægter man stammer fra.',
         crests: { feathers: 6, castle: 2, lionhead: 2, eaglehead: 1, armarmour: 1.5, dragonhead: 1 } },
  ita: { da: 'Italien',                  t: { or: 5, argent: 5, gules: 6, azure: 6, sable: 2.5, vert: 1.5, purpure: 0.2 }, edge: 1.4,
         ords: { chief: 2.5 }, divs: { tierfess: 1.5 }, furs: { chance: 0.015, vair: 3, ermine: 2 },
         kin: { chief: 4, mark: 0.3, crest: 0.6 }, custom: 'I Italien viste et tilføjet skjoldhoved ofte, om slægten holdt med paven eller kejseren.',
         crests: { eaglehead: 2, lionhead: 2, wing: 2, dragonhead: 2, unicornhead: 1, moorhead: 1, horsehead: 1 } },
  pol: { da: 'Polen',                    t: { or: 4, argent: 6, gules: 8, azure: 5, sable: 1, vert: 0.8, purpure: 0.1 }, metal: 0.03, plan: { ord: 0.06, both: 0.03, div: 0.05 }, edge: 0.05, quarter: 0.15,
         kin: { figureColour: 4, fieldColour: 3, number: 2, crest: 2, bordure: 0.05, compony: 0.05, orle: 0.05, canton: 0.05, base: 0.05, chief: 0.05, onOrd: 0.05, line: 0.05, parted: 0.05, between: 0.05, otherOrd: 0.05, strewn: 0.1, mark: 0.3, label: 0, marriage: 0 },
         custom: 'I Polen førte hele klaner samme våben, også uden at være i familie. Mærker for yngre linjer var næsten ukendte, så resten af serien viser varianter af klanens våben.',
         crests: { feathers: 10, armarmour: 1.5, wing: 1, attire: 1, lionhead: 0.5 } },
  hun: { da: 'Ungarn',                   t: { or: 6, argent: 4, gules: 3, azure: 10, sable: 0.6, vert: 0.8, purpure: 0.1 }, metal: 0.08, plan: { ord: 0.1, both: 0.08, div: 0.25 }, edge: 0.15, mount: 0.4, quarter: 0.5,
         divs: { barry: 2, quarterly: 2 },
         kin: { figureColour: 3, fieldColour: 2, crest: 2, bordure: 0.1, compony: 0.05, orle: 0.05, canton: 0.1, chief: 0.2, onOrd: 0.1, line: 0.1, between: 0.05, otherOrd: 0.05, mark: 0.1 }, custom: 'I Ungarn var mærker for yngre linjer sjældne. Slægter med fælles ophav kunne føre samme våben eller en variant af det.',
         crests: { lionhead: 2, griffinhead: 3, armarmour: 4, crane: 2, wing: 1.5, feathers: 1 } }
};
// How common an ordinary, division or line is in a region. kind: 'ords', 'divs' or 'lines'
H.usage = function (kind, id, region) {
  const def = { ords: H.ordinaries, divs: H.divisions, lines: H.lines }[kind][id], own = H.regions[region][kind] || {};
  return (def.weight === undefined ? 1 : def.weight) * (own[id] === undefined ? 1 : own[id]);
};

H.themes = { any: 'Alle temaer', krig: 'Krig', tro: 'Tro', soefart: 'Søfart', handel: 'Handel', magt: 'Magt', natur: 'Natur' };
