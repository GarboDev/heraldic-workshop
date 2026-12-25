// Well-known arms as starting points. `en` is the expected English blazon and is also used in tests.html.
// Positions are written as [x, y], where 0,0 is the centre of the field and 200 is its full width or height (as in render.position).
window.H = window.H || {};

H.examples = (function () {
  const M = H.model, R = H.render, od = M.ord, round = v => Math.round(v * 100) / 100;
  // Charge. x: properties as in M.charge plus
  //   size: width as a percentage of half the field (200 = the whole field), at: position of each copy,
  //   on: the number of the charge this one belongs to. `at` is then one position measured in the host's width and height (0,0 = the centre), and size is relative to the host
  const ch = (id, t, x) => { const { size, at, on, ...rest } = x || {}; return { c: M.charge(id, t, rest), size, at, on }; };
  const field = (t, ords, charges, f) => ({ t: [].concat(t), ords: ords || [], charges: charges || [], f });
  // Claws, tongue etc. in the same colour
  const parts = (t, ...ks) => Object.fromEntries((ks.length ? ks : ['claws', 'tongue']).map(k => [k, t]));
  const crown = (on, x, y, size, t, rot) => ch('crown', t || 'or', { on, at: [x, y], size, rot: rot || 0, place: 'over' });

  function build(d, key, src) {
    const c = d[key] = M.coat(src.t[0], src.t[1]); Object.assign(c.field, src.f); c.ords = src.ords; c.charges = src.charges.map(q => q.c);
    src.charges.forEach((q, i) => {
      const x = q.c, host = q.on === undefined ? null : R.spots(d, key, q.on); if (host) x.n = host.length;
      if (q.size) x.scale = round(q.size * (host ? host[0][2] / 100 : 1) / R.spots(d, key, i)[0][2]);
      const at = host ? host.map(h => [h[0] + q.at[0] * h[2], h[1] + q.at[1] * h[3]]) : q.at; if (!at) return;
      const one = at.length === 1; at.forEach((p, k) => p.forEach((v, a) => R.moveTo(d, key, i, one ? null : k, a, v)));
    });
  }
  // Arms without charges for an inescutcheon
  const plainCoat = (t, ords, f) => { const c = M.coat(t[0], t[1]); Object.assign(c.field, f); c.ords = ords; return c; };
  let group = '';
  const list = [], mk = (name, note, en, set, coat, quarter) => { const d = M.design(Object.assign({ name }, set)); build(d, 'coat', coat); if (quarter) build(d, 'quarter', quarter); list.push({ group, note, en, design: d }); };
  const col3 = { n: 3, arr: 'col' };
  const france = () => field('azure', [], [ch('lily', 'or', { n: 3, scale: 1.1 })]);
  const england = () => field('gules', [], [ch('leopard', 'or', { ...col3, scale: 1.15, parts: parts('azure') })]);

  group = 'Norden';
  mk('Danmark', 'Kongevåbnet kendes fra slutningen af 1100-tallet, og farverne fra Gelres våbenbog ca. 1370-86. Antallet af søblade varierede i middelalderen; her er de ni, som er fast i dag.', 'Or, nine seeblätter Gules, three lions passant crowned in pale Azure, armed and langued Gules, the crown Or.',
    { period: 'p3', region: 'nor' }, field('or', [], [
      ch('seablatt', 'gules', { n: 9, size: 25, at: [[-74, -60], [74, -60], [-74, -12], [74, -12], [-67, 34], [67, 34], [-27, 79], [27, 79], [0, 95]] }),
      ch('liondenmark', 'azure', { ...col3, size: 106, at: [[0, -52], [0, -4], [0, 44]], parts: { ...parts('gules'), crown: 'or' } })]));
  mk('Dannebrog', 'Hvidt kors på rødt. Flaget har de officielle mål: korset er 4 dele bredt på en højde af 28, og det er forskudt mod stangen.', 'Gules, a cross Argent.', { shape: 'crossflag', period: 'p4', region: 'nor' }, field('gules', [od('cross', 'argent', { w: 0.65, free: true })]));
  mk('Slesvig', 'Hertugdømmets to løver, taget fra det danske kongevåben. De kendes fra midten af 1200-tallet.', 'Or, two lions passant in pale Azure, langued Gules.', { period: 'p3', region: 'nor' },
    field('or', [], [ch('lionp_s', 'azure', { n: 2, arr: 'col', size: 140, at: [[0, -40], [0, 24]], parts: { tongue: 'gules' } })]));
  mk('Holsten', 'De schauenburgske grevers nældeblad fra 1200-tallet. Det er måske opstået af en takket skjoldkant.', 'Gules, a nesselblatt Argent.', { period: 'p3', region: 'nor' }, field('gules', [], [ch('nesselblatt', 'argent', { scale: 1.12 })]));
  mk('Norge', 'Løven fik krone og økse, da Eirik Magnusson blev konge i 1280. Øksen er Sankt Olavs. Tegnet efter kongevåbnet fra 1900-tallet; øksens skaft er af guld i virkeligheden.', 'Gules, a lion rampant crowned, holding an axe Or, armed and langued Or, the crown Or, the axe Argent.', { period: 'p3', region: 'nor' },
    field('gules', [], [ch('lionnorway', 'or', { size: 146, at: [[0, 4]], parts: { ...parts('or'), crown: 'or', axe: 'argent' } })]));
  mk('Sverige, Tre Kroner', 'Kongevåben siden 1300-tallet.', 'Azure, three crowns Or.', { period: 'p3', region: 'nor' }, field('azure', [], [ch('crown', 'or', { n: 3, scale: 1.05 })]));
  mk('Folkungaætten', 'Den svenske kongeslægts løve fra 1200-tallet. Den står stadig i Sveriges store rigsvåben.', 'Azure, three bendlets sinister wavy Argent, over all a lion rampant crowned Or, armed and langued Gules, the crown Or.', { period: 'p3', region: 'nor' },
    field('azure', [od('bends', 'argent', { n: 3, line: 'wavy' })], [ch('lionrampc', 'or', { place: 'over', size: 136, at: [[0, 3]], parts: { ...parts('gules'), crown: 'or' } })]));
  mk('Brahe', 'Den skånske adelsslægt, som astronomen Tycho Brahe tilhørte.', 'Sable, a pale Argent.', { period: 'p4', region: 'nor' }, field('sable', [od('pale', 'argent', { w: 1.35 })]));
  mk('Ravnebanner', 'Fri rekonstruktion efter omtaler i skriftlige kilder. Udseendet er ikke kendt.', 'Argent, a raven Sable.', { period: 'p1', region: 'nor', shape: 'raven' }, field('argent', [], [ch('raven', 'sable', { scale: 1.05 })]));

  group = 'De Britiske Øer';
  mk('England', 'Tre leoparder, kendt fra Richard Løvehjertes segl i 1190\'erne.', 'Gules, three lions passant guardant in pale Or, armed and langued Azure.', { period: 'p3', region: 'eng' }, england());
  mk('England 1406-1603', 'Frankrig og England firdelt, et politisk krav på den franske trone.', 'Quarterly, 1 and 3: Azure, three fleurs-de-lis Or; 2 and 4: Gules, three lions passant guardant in pale Or, armed and langued Azure.', { period: 'p4', region: 'eng' }, france(), england());
  mk('Skotland', 'Løven kendes fra Alexander II\'s segl i 1220\'erne, liljeborten fra midten af 1200-tallet.', 'Or, a lion rampant Gules, armed and langued Azure, a double tressure flory-counter-flory Gules.', { period: 'p3', region: 'eng' },
    field('or', [od('tressureflory', 'gules')], [ch('lion', 'gules', { size: 112, parts: parts('azure') })]));
  mk('Irland', 'Harpen blev Irlands våben under Henrik VIII. De virkelige strenge er af sølv; her er de sorte streger.', 'Azure, a harp Or, garnished Or.', { period: 'p5', region: 'eng' }, field('azure', [], [ch('harp', 'or', { accent: 'or', scale: 1 })]));
  mk('Gwynedd (Wales)', 'Llywelyn den Stores slægt. Løverne skifter farve med felterne.', 'Quarterly, 1 and 3: Or, a lion passant guardant Gules, armed and langued Azure; 2 and 4: Gules, a lion passant guardant Or, armed and langued Azure.', { period: 'p3', region: 'eng' },
    field('or', [], [ch('leopard', 'gules', { size: 168, parts: parts('azure') })]), field('gules', [], [ch('leopard', 'or', { size: 168, parts: parts('azure') })]));
  mk('William Marshal', 'Ridderen, der endte som Englands regent, død 1219.', 'Per pale Or and Vert, a lion rampant Gules.', { period: 'p2', region: 'eng' }, field(['or', 'vert'], [], [ch('lion7', 'gules', { size: 118 })], { div: 'perpale' }));
  mk('Warenne', 'Jarlerne af Surrey. Et af de ældste våben i England, fra midten af 1100-tallet.', 'Chequy Or and Azure.', { period: 'p2', region: 'eng' }, field(['or', 'azure'], [], [], { div: 'chequy' }));
  mk('Hastings', 'Slægtens hængeærme, tegnet i 1200-tallets rene form.', 'Or, a maunch Gules.', { period: 'p3', region: 'eng' }, field('or', [], [ch('maunch_s', 'gules', { scale: 0.95 })]));
  mk('Douglas', 'Hjertet minder om Robert Bruces hjerte, som James Douglas tog med mod Det Hellige Land i 1330.', 'Argent, a heart Gules, on a chief Azure three mullets Argent.', { period: 'p3', region: 'eng' },
    field('argent', [od('chief', 'azure')], [ch('heart', 'gules', { size: 92 }), ch('mullet', 'argent', { place: 'chief', n: 3 })]));
  mk('Campbell', 'Skotsk klan. Feltet er delt i otte trekanter.', 'Gyronny of eight Or and Sable.', { period: 'p3', region: 'eng' }, field(['or', 'sable'], [], [], { div: 'gyronny' }));
  mk('Richard III\'s vildsvin', 'Kongens personlige mærke, båret af hans folk. Det er et mærke uden skjold.', 'A boar passant Argent, unguled and tusked Or.', { period: 'p4', region: 'eng', shape: 'badge' }, field('azure', [], [ch('boar', 'argent', { parts: { teeth: 'or', hoof: 'or' } })]));
  mk('Tudorrosen', 'Lancasters røde rose med Yorks hvide i midten, efter at slægterne blev forenet i 1486.', 'A rose Gules charged with a rose Argent.', { period: 'p4', region: 'eng', shape: 'badge' }, field('azure', [], [ch('rose_s', 'gules'), ch('rose_s', 'argent', { place: 'over', on: 0, at: [0, 0], size: 54 })]));

  group = 'Frankrig og Nederlandene';
  mk('Frankrig, ældre', 'Liljerne strøet over feltet, før antallet blev sat til tre i slutningen af 1300-tallet.', 'Azure, semy of fleurs-de-lis Or.', { period: 'p3', region: 'fra' }, field('azure', [], [ch('lily', 'or', { arr: 'semy', scale: 1.2 })]));
  mk('Frankrig, yngre', 'Tre liljer, almindeligt fra slutningen af 1300-tallet.', 'Azure, three fleurs-de-lis Or.', { period: 'p4', region: 'fra' }, france());
  mk('Geoffroy af Anjou', 'Et af de første kendte våben, fra anden fjerdedel af 1100-tallet. På gravpladen i Le Mans ses kun den halve skjoldflade; antallet på seks er den almindelige tydning.', 'Azure, six lions rampant Or.', { period: 'p2', region: 'fra', shape: 'almond' },
    field('azure', [], [ch('lion7', 'or', { n: 6, size: 54, at: [[-56, -34], [0, -34], [56, -34], [-29, 20], [29, 20], [0, 72]] })]));
  mk('Bretagne', 'Rent hermelin fra 1316.', 'Ermine.', { period: 'p3', region: 'fra' }, field('ermine'));
  mk('Bourgogne, ældre', 'De ældre hertuger af Bourgogne.', 'Bendy of six Or and Azure, a bordure Gules.', { period: 'p3', region: 'fra' }, field(['or', 'azure'], [od('bordure', 'gules')], [], { div: 'bendy', n: 6 }));
  mk('Toulouse', 'Grevernes kors med tolv kugler, kendt fra segl fra anden halvdel af 1100-tallet.', 'Gules, a cross of Toulouse Or.', { period: 'p2', region: 'fra' }, field('gules', [], [ch('crosstoulouse', 'or', { scale: 1.08 })]));
  mk('Flandern', 'Den flamske løve, ført af greverne siden 1160\'erne.', 'Or, a lion rampant Sable, armed and langued Gules.', { period: 'p3', region: 'fra' }, field('or', [], [ch('lion', 'sable', { size: 146, parts: parts('gules') })]));
  mk('Luxembourg', 'Greverne af Luxembourg, siden både konger af Bøhmen og kejsere.', 'Barry of ten Argent and Azure, a lion rampant queue fourchée crowned Gules, armed and langued Or, the crown Or.', { period: 'p3', region: 'hre' },
    field(['argent', 'azure'], [], [ch('lionbohemiac', 'gules', { size: 164, parts: { ...parts('or'), crown: 'or' } })], { div: 'barry', n: 10 }));

  group = 'Det Tysk-Romerske Rige';
  mk('Det Tysk-Romerske Rige', 'Dobbeltørnen med glorier som kejserens våben fra 1433. Tegnet efter Wernigeroder Wappenbuch.', 'Or, a double-headed eagle displayed Sable, nimbed Or, armed, beaked, langued and membered Gules.', { period: 'p4', region: 'hre', shape: 'tartsche' },
    field('or', [], [ch('eagleimperial', 'sable', { scale: 1.12, accent: 'or', parts: parts('gules', 'claws', 'beak', 'tongue', 'legs') })]));
  mk('Maximilian 1. som kejser', 'Den kejserlige dobbeltørn med et hjerteskjold, hvor Østrig og det ældre Bourgogne deler pladsen. Maximilian giftede sig i 1477 med Maria af Bourgogne og kaldte sig kejser fra 1508.', 'Or, a double-headed eagle displayed Sable, nimbed Or, armed, beaked, langued and membered Gules, an inescutcheon (impaled, 1: Gules, a fess Argent; 2: Bendy of six Or and Azure, a bordure Gules).', { period: 'p5', region: 'hre' },
    field('or', [od('escutcheon', 'gules', { w: 0.95, dy: 8, inner: { coat: plainCoat(['gules', 'or'], [od('fess', 'argent', { w: 1.6 })]), quarter: plainCoat(['or', 'azure'], [od('bordure', 'gules')], { div: 'bendy', n: 6 }), join: 'pale' } })], [ch('eagleimperial', 'sable', { scale: 1.12, accent: 'or', parts: parts('gules', 'claws', 'beak', 'tongue', 'legs') })]));
  mk('Østrig', 'Bindenschild, kendt fra 1200-tallet. Bjælken fylder en tredjedel af skjoldet.', 'Gules, a fess Argent.', { period: 'p2', region: 'hre' }, field('gules', [od('fess', 'argent', { w: 1.6 })]));
  mk('Bayern (Wittelsbach)', 'Skrå ruder i sølv og blåt, overtaget fra greverne af Bogen i 1242.', 'Lozengy in bend Argent and Azure.', { period: 'p3', region: 'hre' }, field(['argent', 'azure'], [], [], { div: 'lozbend' }));
  mk('Bøhmen', 'Den hvide løve med krone og kløvet hale, som den tegnes i det tjekkiske våben.', 'Gules, a lion rampant queue fourchée crowned Argent, armed and langued Or, the crown Or.', { period: 'p3', region: 'hre' },
    field('gules', [], [ch('lionbohemiac', 'argent', { size: 164, parts: { ...parts('or'), crown: 'or' } })]));
  mk('Brandenburg', 'Markgrevernes røde ørn. De gyldne kløverstængler på vingerne er udeladt.', 'Argent, an eagle displayed Gules, beaked and membered Or.', { period: 'p3', region: 'hre' }, field('argent', [], [ch('eagle13', 'gules', { size: 150, parts: parts('or', 'beak', 'legs') })]));
  mk('Mecklenburg', 'Tyrehovedet fra Werle og Mecklenburg, kendt fra 1200-tallet.', 'Or, a bull\'s head caboshed Sable, armed Argent, langued Gules, crowned Or.', { period: 'p3', region: 'hre' }, field('or', [], [ch('bullhead', 'sable', { size: 126, at: [[0, 8]], parts: { horn: 'argent', tongue: 'gules' } }), crown(0, 0, -0.47, 40)]));
  mk('Pommern', 'Hertugernes grif, kendt fra omkring 1200.', 'Argent, a griffin segreant Gules, armed, beaked and membered Or.', { period: 'p3', region: 'hre' }, field('argent', [], [ch('griffin', 'gules', { size: 140, parts: parts('or', 'claws', 'beak', 'legs') })]));
  mk('Schlesien', 'De schlesiske hertugers sorte ørn med halvmåne og kors af sølv, kendt fra 1220\'erne.', 'Or, an eagle displayed, a crescent across its breast and wings Sable, the crescent Argent, beaked and membered Gules.', { period: 'p3', region: 'pol' }, field('or', [], [ch('eagle17', 'sable', { size: 164, accent: 'argent', parts: parts('gules', 'beak', 'legs') })]));
  mk('Steiermark', 'Den ildspyende panter, kendt fra segl fra 1160\'erne.', 'Vert, a continental panther rampant Argent, incensed Gules.', { period: 'p3', region: 'hre' }, field('vert', [], [ch('panther', 'argent', { size: 134, accent: 'gules' })]));
  mk('Württemberg', 'Tre hjortestænger, kendt fra 1200-tallet.', 'Or, three stag\'s attires in pale Sable.', { period: 'p3', region: 'hre' }, field('or', [], [ch('attire', 'sable', { ...col3, size: 68, at: [[0, -50], [0, 2], [0, 54]], rot: 12 })]));
  mk('Mainz', 'Ærkebispedømmets hjul.', 'Gules, a wheel Argent.', { period: 'p3', region: 'hre' }, field('gules', [], [ch('wheel', 'argent')]));
  mk('Bern', 'Byens talende våben. Bjørnen går op ad skråbjælken.', 'Gules, on a bend Or a bear passant Sable, armed and langued Gules.', { period: 'p4', region: 'hre' }, field('gules', [od('bend', 'or', { w: 1.6 })], [ch('bear', 'sable', { place: 'ord', size: 84, rot: 90, parts: parts('gules') })]));
  mk('Zürich', 'Byens skrådelte skjold, kendt fra 1300-tallet.', 'Per bend Argent and Azure.', { period: 'p3', region: 'hre' }, field(['argent', 'azure'], [], [], { div: 'perbend' }));

  group = 'Den Iberiske Halvø';
  mk('Kastilien og León', 'Et af de tidligste firdelte våben, fra foreningen af rigerne i 1230. Borgen er tegnet efter en spansk våbenbog; dens port og vinduer er blå i virkeligheden.', 'Quarterly, 1 and 3: Gules, a castle triple-towered Or; 2 and 4: Argent, a lion rampant crowned Purpure, armed and langued Gules, the crown Or.', { period: 'p3', region: 'ibe', shape: 'iberian' },
    field('gules', [], [ch('castle3', 'or', { scale: 1.08 })]), field('argent', [], [ch('lionrampc', 'purpure', { parts: { ...parts('gules'), crown: 'or' } })]));
  mk('Aragonien', 'Fire røde pæle på guld.', 'Or, four pallets Gules.', { period: 'p3', region: 'ibe', shape: 'banner' }, field(['or', 'gules'], [], [], { div: 'paly', n: 9 }));
  mk('Navarra', 'Skjoldets jernbeslag blev til en stjerne af guld og siden til kæder. Den grønne ædelsten i midten er en smaragd.', 'Gules, an escarbuncle of eight rays Or charged with a roundel Vert.', { period: 'p3', region: 'ibe', shape: 'iberian' }, field('gules', [], [ch('escarbuncle', 'or', { size: 168 }), ch('roundel', 'vert', { place: 'over', on: 0, at: [0, 0], size: 13 })]));
  mk('Portugal, ældre', 'Fem små skjolde i kors, før den røde bort med borge kom til i midten af 1200-tallet. Antallet af kugler varierede.', 'Argent, five inescutcheons each charged with five roundels Azure, the roundels Argent.', { period: 'p2', region: 'ibe' },
    field('argent', [], [ch('quina', 'azure', { n: 5, size: 34, accent: 'argent', at: [[0, -50], [-50, 0], [0, 0], [50, 0], [0, 50]] })]));
  mk('Santiagoordenen', 'Ridderordenen, der blev grundlagt i 1170 for at beskytte pilgrimme og kæmpe mod maurerne.', 'Argent, a cross of Santiago Gules.', { period: 'p4', region: 'ibe', shape: 'banner' }, field('argent', [], [ch('crosssantiago', 'gules')]));

  group = 'Italien';
  mk('Medici', 'Firenzes bankslægt. Den blå kugle med Frankrigs liljer skal være givet af Ludvig XI i 1465. Før varierede antallet af kugler.', 'Or, five roundels Gules, a roundel Azure charged with three fleurs-de-lis Or.', { period: 'p4', region: 'ita', shape: 'horse' },
    field('or', [], [ch('roundel', 'gules', { n: 5, size: 38, at: [[-50, -30], [50, -30], [-46, 20], [46, 20], [0, 50]] }), ch('roundel', 'azure', { size: 46, at: [[0, -56]] }), ch('lily_s', 'or', { n: 3, place: 'over', size: 13, at: [[-9, -63], [9, -63], [0, -47]] })]));
  mk('Barberini', 'Pave Urban VIII\'s slægt. Bierne ses over hele Rom fra 1600-tallet.', 'Azure, three bees volant Or.', { period: 'p5', region: 'ita', shape: 'cartouche' }, field('azure', [], [ch('bee', 'or', { n: 3, scale: 1.25, at: [[-41, -32], [41, -32], [0, 34]] })]));

  group = 'Øst- og Centraleuropa';
  mk('Polen', 'Den hvide ørn, kongevåben siden 1295. Tegnet i ældre stil til Kongeriget Polen 1916-1918.', 'Gules, an eagle displayed crowned Argent, beaked, langued and membered Or, the crown Or.', { period: 'p4', region: 'pol', shape: 'tartsche' },
    field('gules', [], [ch('eaglepolandc', 'argent', { size: 148, at: [[0, 2]], parts: parts('or', 'beak', 'tongue', 'legs', 'crown') })]));
  mk('Strzemię', 'Polsk slægtsvåben, der blev delt af mange familier.', 'Gules, a stirrup Or.', { period: 'p4', region: 'pol' }, field('gules', [], [ch('stirrup', 'or')]));
  mk('Ungarn (Árpád)', 'Árpád-kongernes striber, kendt fra 1202.', 'Barry of eight Gules and Argent.', { period: 'p2', region: 'pol' }, field(['gules', 'argent'], [], [], { div: 'barry', n: 8 }));

  group = 'Korstog og ridderordener';
  mk('Jerusalem', 'Det klassiske eksempel på et våben, der bryder farvereglen: guld på sølv.', 'Argent, a cross potent between four crosslets Or.', { period: 'p3', region: 'fra' }, field('argent', [], [ch('jerusalem', 'or', { scale: 1.08 })]));
  mk('Tempelherrerne', 'Ordenens krigsbanner, Beauséant, sort over hvidt. Andelen af sort varierer i kilderne.', 'Per fess Sable and Argent.', { period: 'p2', region: 'fra', shape: 'banner' }, field(['sable', 'argent'], [], [], { div: 'perfess' }));
  mk('Den Tyske Orden', 'Sort kors på hvidt, siden brugt af Preussen.', 'Argent, a cross Sable.', { period: 'p3', region: 'hre' }, field('argent', [od('cross', 'sable', { w: 0.8 })]));
  return list;
})();
