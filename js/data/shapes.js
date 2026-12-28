// `crossX` = where a movable cross stands initially on the cross flag, closer to the pole as in the Dannebrog. Everything else is centred.
// Shapes. `area` = [x, y, width, height] where charges can stand. `mount` = how flags are hung.
// `even` = the lower half is as wide as the upper one, so charges need not get smaller towards the base.
// `tails` = where the tails begin, measured from the top. Bordures in divided arms stop there.
// `half` = where charges can stand in the right half of impaled arms, measured from the middle line. Only for shapes that narrow to the right; otherwise it is found from `area`.
window.H = window.H || {};

H.shapes = {
  almond:   { cat: 'shield', da: 'Mandelskjold', from: 1000, to: 1250, w: 180, h: 270, area: [30, 34, 120, 156],
              d: 'M90 0C150 0 180 40 178 90C174 160 130 225 90 270C50 225 6 160 2 90C0 40 30 0 90 0Z' },
  round:    { cat: 'shield', even: true, da: 'Rundskjold', from: 500, to: 1130, w: 220, h: 220, area: [36, 36, 148, 148],
              d: 'M110 0A110 110 0 0 1 110 220A110 110 0 0 1 110 0Z' },
  heater:   { cat: 'shield', da: 'Trekantskjold', from: 1200, to: 1700, w: 200, h: 240, area: [22, 16, 156, 172],
              d: 'M0 0H200V70C200 150 160 205 100 240C40 205 0 150 0 70Z' },
  iberian:  { cat: 'shield', da: 'Rundbundet skjold', from: 1250, to: 1700, regions: ['ibe', 'fra', 'ita', 'pol', 'hun'], w: 200, h: 240, area: [20, 16, 160, 192],
              d: 'M0 0H200V140A100 100 0 0 1 0 140Z' },
  tartsche: { cat: 'shield', da: 'Tartsche (med lansehak)', from: 1380, to: 1700, regions: ['hre', 'nor', 'pol', 'ita', 'hun'], w: 200, h: 240, area: [36, 26, 130, 172],
              d: 'M30 6Q110 -8 196 10Q184 70 192 130C194 190 150 232 96 236C40 232 4 190 8 130Q10 104 14 92A20 20 0 0 0 18 54Q8 50 8 40Q8 14 30 6Z' },
  horse:    { cat: 'shield', da: 'Hestehovedskjold', from: 1400, to: 1700, regions: ['ita'], w: 200, h: 250, area: [36, 30, 128, 168],
              d: 'M100 0C112 14 140 8 156 4C180 10 186 36 176 62C168 84 190 96 188 130C184 186 140 214 100 250C60 214 16 186 12 130C10 96 32 84 24 62C14 36 20 10 44 4C60 8 88 14 100 0Z' },
  tudor:    { cat: 'shield', da: 'Renæssanceskjold', from: 1450, to: 1700, w: 200, h: 240, area: [28, 26, 144, 168],
              d: 'M0 18Q20 12 24 0Q62 14 100 2Q138 14 176 0Q180 12 200 18Q188 60 194 110C198 175 150 205 100 240C50 205 2 175 6 110Q12 60 0 18Z' },
  french:   { cat: 'shield', da: 'Firkantet skjold med spids', from: 1500, to: 1700, w: 200, h: 240, area: [20, 14, 160, 196],
              d: 'M0 0H200V205Q200 222 183 222H125Q105 222 100 240Q95 222 75 222H17Q0 222 0 205Z' },
  scrollwork:{ cat: 'shield', even: true, da: 'Kartouche', from: 1530, to: 1700, w: 190, h: 240, area: [32, 32, 126, 172], frame: 'scrolls',
              d: 'M95 0C160 0 190 60 190 120C190 180 160 240 95 240C30 240 0 180 0 120C0 60 30 0 95 0Z' },
  cartouche:{ cat: 'shield', even: true, da: 'Kartouche (simpel)', from: 1530, to: 1700, w: 190, h: 240, area: [32, 32, 126, 172], frame: 'simple',
              d: 'M95 0C160 0 190 60 190 120C190 180 160 240 95 240C30 240 0 180 0 120C0 60 30 0 95 0Z' },

  raven:    { cat: 'flag', da: 'Rundskåret banner med frynser', from: 800, to: 1130, regions: ['nor', 'eng'], w: 240, h: 210, area: [16, 14, 160, 130], half: [10, 14, 62, 104], mount: 'side', fringe: true,
              d: 'M0 0H240C236 110 130 190 0 210Z' },
  gonfanon: { cat: 'flag', da: 'Gonfanon', from: 800, to: 1700, w: 200, h: 280, area: [18, 14, 164, 178], tails: 204, mount: 'top',
              d: 'M0 0H200V280L174 262L148 280V204H126V280L100 262L74 280V204H52V280L26 262L0 280Z' },
  pennon:   { cat: 'flag', da: 'Vimpel (pennon)', from: 1000, to: 1700, w: 320, h: 160, area: [12, 34, 150, 92], half: [8, 57, 64, 46], mount: 'side',
              d: 'M0 0L320 80L0 160Z' },
  banner:   { cat: 'flag', da: 'Heraldisk banner', from: 1150, to: 1700, w: 200, h: 230, area: [14, 14, 172, 202], mount: 'side',
              d: 'M0 0H200V230H0Z' },
  swallow:  { cat: 'flag', da: 'Svalehaleflag', from: 1000, to: 1700, w: 320, h: 200, area: [18, 14, 214, 172], half: [10, 14, 64, 172], mount: 'side',
              d: 'M0 0H320L240 100L320 200H0Z' },
  crossflag:{ cat: 'flag', da: 'Korsflag', from: 1200, to: 1700, w: 370, h: 280, area: [26, 22, 318, 236], crossX: 140, mount: 'side',
              d: 'M0 0H370V280H0Z' },
  standard: { cat: 'flag', da: 'Standart', from: 1350, to: 1700, w: 460, h: 160, area: [14, 26, 320, 108], half: [14, 40, 120, 80], mount: 'side',
              d: 'M0 0L390 40Q450 44 460 60Q425 66 405 80Q425 94 460 100Q450 116 390 120L0 160Z' },

  roundel:  { cat: 'emblem', even: true, da: 'Rundt emblem', from: 500, to: 1700, w: 220, h: 220, area: [36, 36, 148, 148],
              d: 'M110 0A110 110 0 0 1 110 220A110 110 0 0 1 110 0Z' },
  square:   { cat: 'emblem', even: true, da: 'Kvadratisk emblem', from: 500, to: 1700, w: 220, h: 220, area: [16, 16, 188, 188],
              d: 'M0 0H220V220H0Z' },
  badge:    { cat: 'emblem', da: 'Fri figur uden felt', from: 500, to: 1700, w: 200, h: 200, area: [4, 4, 192, 192], bare: true,
              d: 'M0 0H200V200H0Z' }
};
H.shapeCats = { shield: 'Skjolde', flag: 'Flag og bannere', emblem: 'Emblemer' };
