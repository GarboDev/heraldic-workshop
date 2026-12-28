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
      const one = at.length === 1, homes = R.measure(d); at.forEach((p, k) => p.forEach((v, a) => R.moveTo(d, key, i, one ? null : k, a, v, homes)));
    });
  }
  // Arms without charges for an inescutcheon
  const plainCoat = (t, ords, f) => { const c = M.coat(t[0], t[1]); Object.assign(c.field, f); c.ords = ords; return c; };
  let group = '';
  const list = [], mk = (name, note, en, set, coat, quarter) => { const d = M.design(Object.assign({ name }, set)); build(d, 'coat', coat); if (quarter) build(d, 'quarter', quarter); list.push({ group, note, en, design: d }); };
  const col3 = { n: 3, arr: 'col' };
  const france = () => field('azure', [], [ch('lily', 'or', { n: 3, scale: 1.2 })]);
  const england = () => field('gules', [], [ch('leopard', 'or', { ...col3, scale: 1.25, parts: parts('azure') })]);

  group = 'Norden';
  mk('Danmark', 'Kongevåbnet kendes fra slutningen af 1100-tallet, og farverne fra Gelres våbenbog ca. 1370-86. Antallet af søblade varierede i middelalderen; her er de ni, som er fast i dag.', 'Or, nine seeblätter Gules, three lions passant crowned in pale Azure, armed and langued Gules, the crown Or.',
    { period: 'p3', region: 'nor' }, field('or', [], [
      ch('seablatt', 'gules', { n: 9, size: 25, at: [[-74, -60], [74, -60], [-74, -12], [74, -12], [-67, 34], [67, 34], [-27, 79], [27, 79], [0, 95]] }),
      ch('liondenmark', 'azure', { ...col3, size: 106, at: [[0, -52], [0, -4], [0, 44]], parts: { ...parts('gules'), crown: 'or' } })]));
  mk('Dannebrog', 'Hvidt kors på rødt. Flaget har de officielle mål: korset er 4 dele bredt på en højde af 28, og det er forskudt mod stangen.', 'Gules, a cross Argent.', { shape: 'crossflag', period: 'p4', region: 'nor' }, field('gules', [od('cross', 'argent', { w: 0.65, free: true })]));
  mk('Slesvig', 'Hertugdømmets to løver, taget fra det danske kongevåben. De kendes fra midten af 1200-tallet.', 'Or, two lions passant in pale Azure, langued Gules.', { period: 'p3', region: 'nor' },
    field('or', [], [ch('lionplong', 'azure', { n: 2, arr: 'col', size: 144, at: [[0, -44], [0, 24]], parts: { tongue: 'gules' } })]));
  mk('Holsten', 'De schauenburgske grevers nældeblad fra 1200-tallet. Det er måske opstået af en takket skjoldkant.', 'Gules, a nesselblatt Argent.', { period: 'p3', region: 'nor' }, field('gules', [], [ch('nesselblatt', 'argent', { scale: 1.3 })]));
  mk('Norge', 'Løven fik krone og økse, da Eirik Magnusson blev konge i 1280. Øksen er Sankt Olavs. Tegnet efter kongevåbnet fra 1900-tallet; øksens skaft er af guld i virkeligheden.', 'Gules, a lion rampant crowned, holding an axe Or, armed and langued Or, the crown Or, the axe Argent.', { period: 'p3', region: 'nor' },
    field('gules', [], [ch('lionnorway', 'or', { scale: 1.2, at: [[0, 2]], parts: { ...parts('or'), crown: 'or', axe: 'argent' } })]));
  mk('Sverige, Tre Kroner', 'Kongevåben siden 1300-tallet.', 'Azure, three crowns Or.', { period: 'p3', region: 'nor' }, field('azure', [], [ch('crown', 'or', { n: 3, scale: 1.2 })]));
  mk('Folkungaætten', 'Den svenske kongeslægts løve fra 1200-tallet. Den står stadig i Sveriges store rigsvåben.', 'Azure, three bendlets sinister wavy Argent, over all a lion rampant crowned Or, armed and langued Gules, the crown Or.', { period: 'p3', region: 'nor' },
    field('azure', [od('bends', 'argent', { n: 3, line: 'wavy', w: 1.3 })], [ch('lionrampc', 'or', { place: 'over', scale: 1.2, at: [[0, 3]], parts: { ...parts('gules'), crown: 'or' } })]));
  mk('Brahe', 'Den skånske adelsslægt, som astronomen Tycho Brahe tilhørte.', 'Sable, a pale Argent.', { period: 'p4', region: 'nor' }, field('sable', [od('pale', 'argent', { w: 1.35 })]));
  mk('Ravnebanner', 'Fri rekonstruktion efter omtaler i skriftlige kilder. Udseendet er ikke kendt.', 'Argent, a raven Sable.', { period: 'p1', region: 'nor', shape: 'raven' }, field('argent', [], [ch('raven', 'sable', { scale: 1.05 })]));

  group = 'De Britiske Øer';
  mk('England', 'Tre leoparder, kendt fra Richard Løvehjertes segl i 1190\'erne.', 'Gules, three lions passant guardant in pale Or, armed and langued Azure.', { period: 'p3', region: 'eng' }, england());
  mk('England 1406-1603', 'Frankrig og England firdelt, et politisk krav på den franske trone.', 'Quarterly, 1 and 3: Azure, three fleurs-de-lis Or; 2 and 4: Gules, three lions passant guardant in pale Or, armed and langued Azure.', { period: 'p4', region: 'eng' }, france(), england());
  mk('Skotland', 'Løven kendes fra Alexander II\'s segl i 1220\'erne, liljeborten fra midten af 1200-tallet.', 'Or, a lion rampant Gules, armed and langued Azure, a double tressure flory-counter-flory Gules.', { period: 'p3', region: 'sco' },
    field('or', [od('tressureflory', 'gules')], [ch('lion', 'gules', { size: 122, parts: parts('azure') })]));
  mk('Irland', 'Harpen blev Irlands våben under Henrik VIII. De virkelige strenge er af sølv; her er de sorte streger.', 'Azure, a harp Or, garnished Or.', { period: 'p5', region: 'eng' }, field('azure', [], [ch('harp', 'or', { accent: 'or', scale: 1.15 })]));
  mk('Gwynedd (Wales)', 'Llywelyn den Stores slægt. Løverne skifter farve med felterne.', 'Quarterly, 1 and 3: Or, a lion passant guardant Gules, armed and langued Azure; 2 and 4: Gules, a lion passant guardant Or, armed and langued Azure.', { period: 'p3', region: 'eng' },
    field('or', [], [ch('leopard', 'gules', { size: 168, parts: parts('azure') })]), field('gules', [], [ch('leopard', 'or', { size: 168, parts: parts('azure') })]));
  mk('William Marshal', 'Ridderen, der endte som Englands regent, død 1219.', 'Per pale Or and Vert, a lion rampant Gules.', { period: 'p2', region: 'eng' }, field(['or', 'vert'], [], [ch('lionplain', 'gules', { scale: 1.2, at: [[0, 3]] })], { div: 'perpale' }));
  mk('Warenne', 'Jarlerne af Surrey. Et af de ældste våben i England, fra midten af 1100-tallet.', 'Chequy Or and Azure.', { period: 'p2', region: 'eng' }, field(['or', 'azure'], [], [], { div: 'chequy' }));
  mk('Hastings', 'Slægtens hængeærme, tegnet i 1200-tallets rene form.', 'Or, a maunch Gules.', { period: 'p3', region: 'eng' }, field('or', [], [ch('maunch_s', 'gules', { scale: 1.15 })]));
  mk('Douglas', 'Hjertet minder om Robert Bruces hjerte, som James Douglas tog med mod Det Hellige Land i 1330.', 'Argent, a heart Gules, on a chief Azure three mullets Argent.', { period: 'p3', region: 'sco' },
    field('argent', [od('chief', 'azure')], [ch('heart', 'gules', { size: 92 }), ch('mullet', 'argent', { place: 'chief', n: 3 })]));
  mk('Campbell', 'Skotsk klan. Feltet er delt i otte trekanter.', 'Gyronny of eight Or and Sable.', { period: 'p3', region: 'sco' }, field(['or', 'sable'], [], [], { div: 'gyronny' }));
  mk('Richard III\'s vildsvin', 'Kongens personlige mærke, båret af hans folk. Det er et mærke uden skjold.', 'A boar passant Argent, unguled and tusked Or.', { period: 'p4', region: 'eng', shape: 'badge' }, field('azure', [], [ch('boar', 'argent', { parts: { teeth: 'or', hoof: 'or' } })]));
  mk('Tudorrosen', 'Lancasters røde rose med Yorks hvide i midten, efter at slægterne blev forenet i 1486. Støvdragerne i midten er af guld.', 'A rose Gules charged with a rose Argent charged with a roundel Or.', { period: 'p4', region: 'eng', shape: 'badge' }, field('azure', [], [ch('rose_s', 'gules'), ch('rose_s', 'argent', { place: 'over', on: 0, at: [0, 0], size: 54 }), ch('roundel', 'or', { place: 'over', on: 1, at: [0, 0], size: 26 })]));

  group = 'Frankrig og Nederlandene';
  mk('Frankrig, ældre', 'Liljerne strøet over feltet, før antallet blev sat til tre i slutningen af 1300-tallet.', 'Azure, semy of fleurs-de-lis Or.', { period: 'p3', region: 'fra' }, field('azure', [], [ch('lily', 'or', { arr: 'semy', scale: 1.2 })]));
  mk('Frankrig, yngre', 'Tre liljer, almindeligt fra slutningen af 1300-tallet.', 'Azure, three fleurs-de-lis Or.', { period: 'p4', region: 'fra' }, france());
  mk('Geoffroy af Anjou', 'Et af de første kendte våben, fra anden fjerdedel af 1100-tallet. På gravpladen i Le Mans ses kun den halve skjoldflade; antallet på seks er den almindelige tydning.', 'Azure, six lions rampant Or.', { period: 'p2', region: 'fra', shape: 'almond' },
    field('azure', [], [ch('lionplain', 'or', { n: 6, size: 56, at: [[-55, -34], [-3, -34], [49, -34], [-33, 20], [28, 20], [-2, 76]] })]));
  mk('Bretagne', 'Rent hermelin fra 1316.', 'Ermine.', { period: 'p3', region: 'fra' }, field('ermine'));
  mk('Bourgogne, ældre', 'De ældre hertuger af Bourgogne.', 'Bendy of six Or and Azure, a bordure Gules.', { period: 'p3', region: 'fra' }, field(['or', 'azure'], [od('bordure', 'gules')], [], { div: 'bendy', n: 6, free: true, dx: -28, dy: 0 }));
  mk('Toulouse', 'Grevernes kors med tolv kugler, kendt fra segl fra anden halvdel af 1100-tallet.', 'Gules, a cross of Toulouse Or.', { period: 'p2', region: 'fra' }, field('gules', [], [ch('crosstoulouse', 'or', { scale: 1.15 })]));
  mk('Flandern', 'Den flamske løve, ført af greverne siden 1160\'erne.', 'Or, a lion rampant Sable, armed and langued Gules.', { period: 'p3', region: 'fra' }, field('or', [], [ch('lion', 'sable', { scale: 1.2, parts: parts('gules') })]));
  mk('Luxembourg', 'Greverne af Luxembourg, siden både konger af Bøhmen og kejsere.', 'Barry of ten Argent and Azure, a lion rampant queue fourchée crowned Gules, armed and langued Or, the crown Or.', { period: 'p3', region: 'hre' },
    field(['argent', 'azure'], [], [ch('lionbohemiac', 'gules', { scale: 1.2, parts: { ...parts('or'), crown: 'or' } })], { div: 'barry', n: 10 }));

  group = 'Det Tysk-Romerske Rige';
  mk('Det Tysk-Romerske Rige', 'Dobbeltørnen med glorier som kejserens våben fra 1433. Tegnet efter Wernigeroder Wappenbuch.', 'Or, a double-headed eagle displayed Sable, nimbed Or, armed, beaked, langued and membered Gules.', { period: 'p4', region: 'hre', shape: 'tartsche' },
    field('or', [], [ch('eagleimperial', 'sable', { scale: 1.35, accent: 'or', parts: parts('gules', 'claws', 'beak', 'tongue', 'legs') })]));
  mk('Maximilian 1. som kejser', 'Den kejserlige dobbeltørn med et hjerteskjold, hvor Østrig og det ældre Bourgogne deler pladsen. Maximilian giftede sig i 1477 med Maria af Bourgogne og kaldte sig kejser fra 1508.', 'Or, a double-headed eagle displayed Sable, nimbed Or, armed, beaked, langued and membered Gules, an inescutcheon (impaled, 1: Gules, a fess Argent; 2: Bendy of six Or and Azure, a bordure Gules).', { period: 'p5', region: 'hre' },
    field('or', [od('escutcheon', 'gules', { w: 0.95, dy: 8, inner: { coat: plainCoat(['gules', 'or'], [od('fess', 'argent', { w: 1.6 })]), quarter: plainCoat(['or', 'azure'], [od('bordure', 'gules')], { div: 'bendy', n: 6 }), join: 'pale' } })], [ch('eagleimperial', 'sable', { scale: 1.35, accent: 'or', parts: parts('gules', 'claws', 'beak', 'tongue', 'legs') })]));
  mk('Østrig', 'Bindenschild, kendt fra 1200-tallet. Bjælken fylder en tredjedel af skjoldet.', 'Gules, a fess Argent.', { period: 'p2', region: 'hre' }, field('gules', [od('fess', 'argent', { w: 1.6 })]));
  mk('Bayern (Wittelsbach)', 'Skrå ruder i sølv og blåt, overtaget fra greverne af Bogen i 1242.', 'Lozengy in bend Argent and Azure.', { period: 'p3', region: 'hre' }, field(['argent', 'azure'], [], [], { div: 'lozbend' }));
  mk('Bøhmen', 'Den hvide løve med krone og kløvet hale, som den tegnes i det tjekkiske våben.', 'Gules, a lion rampant queue fourchée crowned Argent, armed and langued Or, the crown Or.', { period: 'p3', region: 'hre' },
    field('gules', [], [ch('lionbohemiac', 'argent', { scale: 1.2, parts: { ...parts('or'), crown: 'or' } })]));
  mk('Brandenburg', 'Markgrevernes røde ørn. De gyldne kløverstængler på vingerne er udeladt.', 'Argent, an eagle displayed Gules, beaked and membered Or.', { period: 'p3', region: 'hre' }, field('argent', [], [ch('eagle13', 'gules', { scale: 1.2, parts: parts('or', 'beak', 'legs') })]));
  mk('Mecklenburg', 'Tyrehovedet fra Werle og Mecklenburg, kendt fra 1200-tallet.', 'Or, a bull\'s head caboshed Sable, armed Argent, langued Gules, crowned Or.', { period: 'p3', region: 'hre' }, field('or', [], [ch('bullhead', 'sable', { size: 146, at: [[0, 8]], parts: { horn: 'argent', tongue: 'gules' } }), crown(0, 0, -0.47, 40)]));
  mk('Pommern', 'Hertugernes grif, kendt fra omkring 1200.', 'Argent, a griffin segreant Gules, armed, beaked and membered Or.', { period: 'p3', region: 'hre' }, field('argent', [], [ch('griffin', 'gules', { scale: 1.15, at: [[-5, 0]], parts: parts('or', 'claws', 'beak', 'legs') })]));
  mk('Schlesien', 'De schlesiske hertugers sorte ørn med halvmåne og kors af sølv, kendt fra 1220\'erne.', 'Or, an eagle displayed, a crescent across its breast and wings Sable, the crescent Argent, beaked and membered Gules.', { period: 'p3', region: 'pol' }, field('or', [], [ch('eagle17', 'sable', { scale: 1.2, accent: 'argent', parts: parts('gules', 'beak', 'legs') })]));
  mk('Steiermark', 'Den ildspyende panter, kendt fra segl fra 1160\'erne.', 'Vert, a continental panther rampant Argent, incensed Gules.', { period: 'p3', region: 'hre' }, field('vert', [], [ch('panther', 'argent', { scale: 1.2, accent: 'gules' })]));
  mk('Württemberg', 'Tre hjortestænger, kendt fra 1200-tallet.', 'Or, three stag\'s attires in pale Sable.', { period: 'p3', region: 'hre' }, field('or', [], [ch('attire', 'sable', { ...col3, size: 84, at: [[0, -51], [0, 3], [0, 57]], rot: 20 })]));
  mk('Mainz', 'Ærkebispedømmets hjul.', 'Gules, a wheel Argent.', { period: 'p3', region: 'hre' }, field('gules', [], [ch('wheel', 'argent', { scale: 1.12 })]));
  mk('Bern', 'Byens talende våben. Bjørnen går op ad skråbjælken.', 'Gules, on a bend Or a bear passant Sable, armed and langued Gules.', { period: 'p4', region: 'hre' }, field('gules', [od('bend', 'or', { w: 2 })], [ch('bear', 'sable', { place: 'ord', size: 132, rot: 90, parts: parts('gules') })]));
  mk('Zürich', 'Byens skrådelte skjold, kendt fra 1300-tallet.', 'Per bend Argent and Azure.', { period: 'p3', region: 'hre' }, field(['argent', 'azure'], [], [], { div: 'perbend' }));

  group = 'Den Iberiske Halvø';
  mk('Kastilien og León', 'Et af de tidligste firdelte våben, fra foreningen af rigerne i 1230. Borgen er tegnet efter en spansk våbenbog; dens port og vinduer er blå i virkeligheden.', 'Quarterly, 1 and 3: Gules, a castle triple-towered Or; 2 and 4: Argent, a lion rampant crowned Purpure, armed and langued Gules, the crown Or.', { period: 'p3', region: 'ibe', shape: 'iberian' },
    field('gules', [], [ch('castle3', 'or', { scale: 1.15 })]), field('argent', [], [ch('lionrampc', 'purpure', { scale: 1.2, parts: { ...parts('gules'), crown: 'or' } })]));
  mk('Aragonien', 'Fire røde pæle på guld.', 'Or, four pallets Gules.', { period: 'p3', region: 'ibe', shape: 'banner' }, field(['or', 'gules'], [], [], { div: 'paly', n: 9 }));
  mk('Navarra', 'Skjoldets jernbeslag blev til en stjerne af guld og siden til kæder, der også går langs kanten; her er kanten vist som en indre bort. Den grønne ædelsten i midten er en smaragd.', 'Gules, an escarbuncle of eight rays Or charged with a roundel Vert, an orle Or.', { period: 'p4', region: 'ibe', shape: 'iberian' }, field('gules', [od('orle', 'or')], [ch('escarbuncle', 'or', { size: 171 }), ch('roundel', 'vert', { place: 'over', on: 0, at: [0, 0], size: 13 })]));
  mk('Portugal, ældre', 'Fem små skjolde i kors, før den røde bort med borge kom til i midten af 1200-tallet. Antallet af kugler varierede. De to skjolde i siderne vendte dengang spidsen ind mod midten; her står de lodret.', 'Argent, five inescutcheons each charged with five roundels Azure, the roundels Argent.', { period: 'p2', region: 'ibe' },
    field('argent', [], [ch('quina', 'azure', { n: 5, size: 34, accent: 'argent', at: [[0, -50], [-50, 0], [0, 0], [50, 0], [0, 50]] })]));
  mk('Santiagoordenen', 'Ridderordenen, der blev grundlagt i 1170 for at beskytte pilgrimme og kæmpe mod maurerne.', 'Argent, a cross of Santiago Gules.', { period: 'p4', region: 'ibe', shape: 'banner' }, field('argent', [], [ch('crosssantiago', 'gules', { scale: 1.1 })]));

  group = 'Italien';
  mk('Medici', 'Firenzes bankslægt. Den blå kugle med Frankrigs liljer skal være givet af Ludvig XI i 1465. Før varierede antallet af kugler.', 'Or, five roundels Gules, a roundel Azure charged with three fleurs-de-lis Or.', { period: 'p4', region: 'ita', shape: 'horse' },
    field('or', [], [ch('roundel', 'gules', { n: 5, size: 38, at: [[-50, -30], [50, -30], [-46, 20], [46, 20], [0, 50]] }), ch('roundel', 'azure', { size: 46, at: [[0, -56]] }), ch('lily_s', 'or', { n: 3, place: 'over', size: 13, at: [[-9, -63], [9, -63], [0, -47]] })]));
  mk('Barberini', 'Pave Urban VIII\'s slægt. Bierne ses over hele Rom fra 1600-tallet.', 'Azure, three bees volant Or.', { period: 'p5', region: 'ita', shape: 'scrollwork' }, field('azure', [], [ch('bee', 'or', { n: 3, scale: 1.35, at: [[-44, -34], [44, -34], [0, 34]] })]));
  mk('Venedig', 'Evangelisten Markus\' vingede løve, republikkens tegn siden middelalderen. Tegningen er en fri udgave: Venedigs egen løve ser frem, har glorie og holder en bog.', 'Gules, a winged lion passant regardant Or.', { period: 'p4', region: 'ita', shape: 'banner' }, field('gules', [], [ch('lionwinged', 'or', { scale: 1.2 })]));
  mk('Genova', 'Sankt Georgs røde kors på hvidt, bystatens banner og våben.', 'Argent, a cross Gules.', { period: 'p3', region: 'ita', shape: 'banner' }, field('argent', [od('cross', 'gules', { w: 0.9 })]));
  mk('Firenze', 'Byens lilje med støvdragere. Farverne skal være byttet om i midten af 1200-tallet, da guelferne tog magten; før var liljen hvid på rødt.', 'Argent, a fleur-de-lis florencée Gules.', { period: 'p3', region: 'ita' }, field('argent', [], [ch('lilyflorence', 'gules', { scale: 1.2 })]));
  mk('Siena', 'Byens Balzana, hvidt over sort, kendt fra 1300-tallet. Forklaringerne på farverne er sagn.', 'Per fess Argent and Sable.', { period: 'p3', region: 'ita' }, field(['argent', 'sable'], [], [], { div: 'perfess' }));
  mk('Savoyen', 'Grevernes og siden hertugernes hvide kors på rødt. Slægten blev konger af Italien i 1861.', 'Gules, a cross Argent.', { period: 'p3', region: 'ita' }, field('gules', [od('cross', 'argent')]));
  mk('Montferrat', 'Markgreverne, hvis slægt også omfattede Konrad, der blev valgt til konge af Jerusalem og dræbt i 1192.', 'Argent, a chief Gules.', { period: 'p3', region: 'ita' }, field('argent', [od('chief', 'gules')]));
  mk('Sicilien under Hohenstauferne', 'Kejserslægtens sorte ørn på sølv blev tegn for Kongeriget Sicilien. Den forbindes især med kong Manfred, der faldt i 1266.', 'Argent, an eagle displayed Sable.', { period: 'p3', region: 'ita' }, field('argent', [], [ch('eagle', 'sable', { scale: 1.2 })]));
  mk('Anjou-Napoli', 'Karl af Anjou førte Frankrigs liljer med en rød turnerkrave, fordi han var en yngre kongesøn. Han blev konge af Sicilien i 1266. Turnerkraven har ofte fire eller fem flige; her er der tre.', 'Azure, semy of fleurs-de-lis Or, a label of three points Gules.', { period: 'p3', region: 'ita' }, field('azure', [od('label', 'gules')], [ch('lily', 'or', { arr: 'semy', scale: 1.2 })]));
  mk('Della Scala', 'Veronas herrer i 1200- og 1300-tallet. Stigen er et talende våben: scala betyder stige eller trappe.', 'Gules, a ladder Argent.', { period: 'p3', region: 'ita' }, field('gules', [], [ch('ladder', 'argent', { scale: 0.95 })]));
  mk('Este', 'Herrer og siden hertuger af Ferrara og Modena. Den hvide ørn er slægtens gamle våben, før flere felter kom til.', 'Azure, an eagle displayed crowned Argent, beaked and membered Or, the crown Or.', { period: 'p4', region: 'ita', shape: 'horse' }, field('azure', [], [ch('eaglec', 'argent', { scale: 1.2, parts: parts('or', 'beak', 'legs', 'crown') })]));
  mk('Gonzaga, ældre', 'Slægtens første våben, brugt fra 1328, da den tog magten i Mantova, til 1394. Senere blev det en del af et større våben med fire ørne.', 'Barry of ten Or and Sable.', { period: 'p3', region: 'ita' }, field(['or', 'sable'], [], [], { div: 'barry', n: 10 }));
  mk('Colonna', 'Romersk adelsslægt med et talende våben: colonna betyder søjle. Søjlens fod og hoved er af guld i virkeligheden.', 'Gules, a column Argent, over all a crown Or.', { period: 'p4', region: 'ita', shape: 'horse' }, field('gules', [], [ch('column', 'argent', { at: [[0, 14]], size: 60 }), crown(0, 0, -0.5, 85)]));
  mk('Della Rovere', 'Slægten til paverne Sixtus IV og Julius II. Rovere betyder eg. På deres våben er grenene flettet sammen som et andreaskors; her er træet tegnet frit.', 'Azure, an oak tree fructed and eradicated Or.', { period: 'p4', region: 'ita', shape: 'horse' }, field('azure', [], [ch('oak', 'or', { scale: 1.15 })]));
  mk('Chigi', 'Bankslægt fra Siena, som pave Alexander VII tilhørte. Stjernen har seks eller otte takker i kilderne.', 'Gules, a mount of six hillocks Or, a mullet of eight points Or.', { period: 'p5', region: 'ita', shape: 'scrollwork' }, field('gules', [], [ch('sixmount', 'or', { size: 110, at: [[0, 28]] }), ch('mullet8', 'or', { size: 44, at: [[0, -52]] })]));

  group = 'Øst- og Centraleuropa';
  mk('Polen', 'Den hvide ørn, kongevåben siden 1295. Tegnet i ældre stil til Kongeriget Polen 1916-1918.', 'Gules, an eagle displayed crowned Argent, beaked, langued and membered Or, the crown Or.', { period: 'p4', region: 'pol', shape: 'tartsche' },
    field('gules', [], [ch('eaglepolandc', 'argent', { scale: 1.25, at: [[0, 2]], parts: parts('or', 'beak', 'tongue', 'legs', 'crown') })]));
  mk('Strzemię', 'Polsk slægtsvåben, der blev delt af mange familier.', 'Gules, a stirrup Or.', { period: 'p4', region: 'pol' }, field('gules', [], [ch('stirrup', 'or')]));
  mk('Ungarn (Árpád)', 'Árpád-kongernes striber, kendt fra 1202.', 'Barry of eight Gules and Argent.', { period: 'p2', region: 'hun' }, field(['gules', 'argent'], [], [], { div: 'barry', n: 8 }));
  mk('Ungarn, dobbeltkorset', 'Dobbeltkorset ses på mønter fra Béla III omkring 1190 og i skjold på Béla IV\'s segl før 1241. Den grønne høj under korset kom til senere.', 'Gules, a patriarchal cross Argent.', { period: 'p2', region: 'hun' }, field('gules', [], [ch('crosspatriarchal', 'argent', { scale: 1.15 })]));
  mk('Kroatien', 'De røde og hvide tern kendes fra slutningen af 1400-tallet, bl.a. fra et maleri i Innsbruck fra 1495. Antallet af tern og farven på det første varierer.', 'Chequy Gules and Argent.', { period: 'p4', region: 'pol', shape: 'iberian' }, field(['gules', 'argent'], [], [], { div: 'chequy' }));
  mk('Dalmatien', 'Tre kronede leopardhoveder. De stod for hele Kongeriget Kroatien og Dalmatien i Gelres våbenbog fra slutningen af 1300-tallet.', 'Azure, three leopard\'s faces Or, crowned Or.', { period: 'p3', region: 'pol' }, field('azure', [], [ch('leophead', 'or', { n: 3, size: 62, at: [[-46, -34], [46, -34], [0, 42]] }), crown(0, 0, -0.55, 60)]));
  mk('Serbien', 'Den hvide dobbeltørn forbindes med Nemanjić-slægten og despot Stefan Lazarević. Richentals krønike fra Konzilet i Konstanz viser den af guld.', 'Gules, a double-headed eagle displayed Argent, beaked and membered Or.', { period: 'p4', region: 'pol' }, field('gules', [], [ch('eagle2', 'argent', { scale: 1.2, parts: parts('or', 'beak', 'legs') })]));
  mk('Palaiologos', 'Den sidste kejserslægt i Byzans. De fire tegn læses som ildstål eller som det græske bogstav B. Ildstålene her er tegnet efter en tysk våbenbog.', 'Gules, a cross Or between four furisons Or.', { period: 'p4', region: 'pol', shape: 'banner' }, field('gules', [od('cross', 'or', { w: 0.7 })], [ch('furison', 'or', { n: 4 })]));
  mk('Moldavien', 'Uroksens hoved med stjerne, sol og måne. Farverne varierer i kilderne; her er de efter fyrstens banner fra slutningen af 1400-tallet med guld på rødt.', 'Gules, a bison\'s head caboshed Or, a mullet Or, a sun Or, a crescent Or.', { period: 'p4', region: 'pol' }, field('gules', [], [ch('bisonhead', 'or', { size: 104, at: [[0, 16]] }), ch('mullet', 'or', { size: 34, at: [[0, -56]] }), ch('sun_s', 'or', { size: 36, at: [[-66, -18]] }), ch('crescent', 'or', { size: 32, at: [[66, -18]] })]));
  mk('Halytj-Volhynien', 'Rutheniens gyldne løve. En løve ses på kong Jurijs segl fra begyndelsen af 1300-tallet; farverne kendes fra senere våbenbøger.', 'Azure, a lion rampant Or, armed and langued Gules.', { period: 'p3', region: 'pol' }, field('azure', [], [ch('lion', 'or', { scale: 1.15, parts: parts('gules') })]));
  mk('Leliwa', 'Polsk slægtsvåben, kendt fra et segl fra 1324 og delt af mange familier, bl.a. Tarnowski.', 'Azure, a crescent Or, a mullet of six points Or.', { period: 'p3', region: 'pol' }, field('azure', [], [ch('crescent', 'or', { size: 110, at: [[0, 20]] }), ch('estoile', 'or', { size: 50, at: [[0, -22]] })]));
  mk('Topór', 'Et af de ældste polske slægtsvåben, kendt fra et segl fra 1282. Topór betyder økse. Skaftet er undertiden af guld.', 'Gules, an axe Argent.', { period: 'p3', region: 'pol' }, field('gules', [], [ch('axe', 'argent', { scale: 1.15 })]));

  group = 'Korstog og ridderordener';
  mk('Jerusalem', 'Det klassiske eksempel på et våben, der bryder farvereglen: guld på sølv.', 'Argent, a cross potent between four crosslets Or.', { period: 'p3', region: 'fra' }, field('argent', [], [ch('jerusalem', 'or', { scale: 1.08 })]));
  mk('Tempelherrerne', 'Ordenens krigsbanner, Beauséant, sort over hvidt. Andelen af sort varierer i kilderne; her er den omkring en tredjedel.', 'Per fess Sable and Argent.', { period: 'p2', region: 'fra', shape: 'banner' }, field(['sable', 'argent'], [], [], { div: 'perfess', free: true, dx: 0, dy: -32 }));
  mk('Den Tyske Orden', 'Sort kors på hvidt, siden brugt af Preussen.', 'Argent, a cross Sable.', { period: 'p3', region: 'hre' }, field('argent', [od('cross', 'sable', { w: 0.8 })]));
  mk('Johanniterne', 'Hospitalsordenens hvide kors på rødt. I 1259 tillod paven ridderne at bære det på våbenkjolen i krig. Ordenen findes i dag som Malteserordenen.', 'Gules, a cross Argent.', { period: 'p3', region: 'fra', shape: 'banner' }, field('gules', [od('cross', 'argent', { w: 0.8 })]));
  mk('Lazarusordenen', 'Ordenen for spedalske riddere i Jerusalem. Det grønne kors er nævnt i en ordensregel fra 1314.', 'Argent, a cross Vert.', { period: 'p3', region: 'fra' }, field('argent', [od('cross', 'vert', { w: 0.8 })]));
  mk('Cypern (Lusignan)', 'Slægten Lusignan købte Cypern i 1192 og regerede øen til 1489. Striberne er slægtens gamle våben, og den røde løve kom til senere.', 'Barry of ten Argent and Azure, a lion rampant crowned Gules, armed and langued Or, the crown Or.', { period: 'p3', region: 'fra' }, field(['argent', 'azure'], [], [ch('lionrampc', 'gules', { scale: 1.2, parts: { ...parts('or'), crown: 'or' } })], { div: 'barry', n: 10 }));
  mk('Det armenske Kilikien', 'Det kristne kongerige i det sydlige Tyrkiet, korsfarernes allierede indtil 1375. Løven ses også med krone.', 'Or, a lion rampant Gules.', { period: 'p3', region: 'fra' }, field('or', [], [ch('lion17', 'gules', { scale: 1.2 })]));
  mk('Courtenay (Edessa)', 'Slægten Courtenay var de sidste grever af Edessa. Grevskabet faldt omkring 1150, før våbnet er kendt, så det er den senere slægts skjold.', 'Or, three roundels Gules.', { period: 'p2', region: 'fra' }, field('or', [], [ch('roundel', 'gules', { n: 3, scale: 0.92 })]));
  mk('Ibelin', 'En af de mægtigste slægter i Jerusalem og på Cypern. Joinville beskriver skjoldet hos Johan af Ibelin, greve af Jaffa, på det syvende korstog i 1249.', 'Or, a cross pattée Gules.', { period: 'p2', region: 'fra' }, field('or', [], [ch('crosspattee', 'gules')]));
  mk('Brienne', 'Slægten til Johan af Brienne, konge af Jerusalem 1210-1225 og siden kejser i Konstantinopel. Våbnet er slægtens; hvad Johan selv førte, er ikke sikkert.', 'Azure, semy of billets Or, a lion rampant Or.', { period: 'p2', region: 'fra' }, field('azure', [], [ch('billet', 'or', { arr: 'semy', scale: 0.6 }), ch('lionplain', 'or', { scale: 1.2 })]));
  mk('Achaia (Villehardouin)', 'Fyrsterne af Achaia på Peloponnes, en af staterne efter det fjerde korstog i 1204. Kilderne beskriver korsets ender som mere krøllede end her.', 'Or, a cross moline Sable.', { period: 'p2', region: 'fra' }, field('or', [], [ch('crossmoline', 'sable', { scale: 1.2 })]));
  return list;
})();
