// English versions of the text in the data files. Loaded after charges.js and examples.js.
// Everything is collected in H.words with the Danish text as key and looked up with H.tr. tests.html reports missing texts.
window.H = window.H || {};

(function () {
  const W = H.words, clash = H.wordClash = []; // the same Danish text must not have two translations
  const add = (da, en) => { if (!da || !en) return; if (W[da] && W[da] !== en) clash.push(da); W[da] = en; };
  const lines = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));

  // Danish | English
  lines(`
guld|Or (gold)
sølv|Argent (silver, white)
rød|Gules (red)
blå|Azure (blue)
sort|Sable (black)
grøn|Vert (green)
purpur|Purpure (purple)
blodrød|Sanguine (blood red)
orange|Tenné (orange)
hermelin|Ermine
kontrahermelin|Ermines
gråværk (vair)|Vair
Et af heraldikkens to metaller, almindeligt fra begyndelsen.|One of the two metals of heraldry, common from the beginning.
Et af heraldikkens to metaller; gengives ofte som hvidt.|One of the two metals of heraldry; often shown as white.
Den hyppigste farve i mange middelalderlige våbenruller.|The most frequent colour in many medieval rolls of arms.
Særligt udbredt i Frankrig, hvor kongen førte blåt felt.|Especially common in France, where the king bore a blue field.
Hyppig i tyske og nederlandske områder.|Frequent in German and Dutch areas.
Forholdsvis sjælden i middelalderens våben.|Fairly rare in medieval arms.
Sjælden; kendt fra bl.a. løven i León.|Rare; known from the lion of León, among others.
Bruges mest i sen, især britisk heraldik.|Mostly used in late, especially British, heraldry.
Meget sjælden; optræder mest i sene kilder og livréfarver.|Very rare; found mostly in late sources and livery colours.
Pelsværk; hele våbnet for hertugerne af Bretagne fra 1316.|A fur; the entire arms of the dukes of Brittany from 1316.
Sort variant af hermelin, forholdsvis sjælden.|A black variant of ermine, fairly rare.
Pelsværk efter egernskind; tidligt og udbredt i Frankrig og Flandern.|A fur based on squirrel skins; early and widespread in France and Flanders.
kontragråværk|Counter-Vair
krykkeværk (potent)|Potent
kürsch (brunt pelsværk)|Kürsch (brown fur)
Gråværk, hvor klokker i samme farve står fod mod fod. Sjældent.|Vair in which bells of the same colour stand base to base. Rare.
Variant af gråværk med former som krykker. Sjælden.|A variant of vair with shapes like crutches. Rare.
Tysk pelsværk, der vises som brun, lodden pels.|A German fur, shown as brown, hairy skin.
Klar|Bright
Dæmpet|Muted
Pergament|Parchment
Mandelskjold|Kite shield
Rundskjold|Round shield
Trekantskjold|Heater shield
Rundbundet skjold|Round-bottomed shield
Tartsche (med lansehak)|Targe (with lance notch)
Hestehovedskjold|Horse-head shield
Renæssanceskjold|Renaissance shield
Firkantet skjold med spids|Square shield with point
Kartouche|Cartouche
Kartouche (simpel)|Cartouche (Simple)
Rundskåret banner med frynser|Rounded banner with fringe
Gonfanon|Gonfanon
Vimpel (pennon)|Pennon
Heraldisk banner|Heraldic banner
Svalehaleflag|Swallow-tailed flag
Korsflag|Cross flag
Standart|Standard
Rundt emblem|Round emblem
Kvadratisk emblem|Square emblem
Fri figur uden felt|Charge without a field
Skjolde|Shields
Flag og bannere|Flags and banners
Emblemer|Emblems
Præ-heraldisk, ca. 500-1130|Pre-heraldic, c. 500-1130
Tidlig heraldik, 1130-1250|Early heraldry, 1130-1250
Klassisk heraldik, 1250-1400|Classic heraldry, 1250-1400
Senmiddelalder, 1400-1500|Late Middle Ages, 1400-1500
Tidlig moderne tid, 1500-1700|Early modern period, 1500-1700
Der fandtes endnu ikke arvelige våben eller faste farveregler. Designet er en fri rekonstruktion af periodens tegn og bannere.|Hereditary arms and fixed colour rules did not exist yet. The design is a free reconstruction of the signs and banners of the period.
Få farver, enkle inddelinger og gerne kun én hovedfigur.|Few colours, simple divisions and often just one main charge.
Våbenruller, pelsværk og slægtsmærker bliver almindelige.|Rolls of arms, furs and marks of cadency become common.
Firdelte skjolde, standarter og flere figurer vinder frem.|Quartered shields, standards and multiple charges gain ground.
Kartoucher og mere sammensatte våben bliver moderne.|Cartouches and more complex arms come into fashion.
England|England
Frankrig|France
Det Tysk-Romerske Rige|Holy Roman Empire
Norden|Nordic countries
Den Iberiske Halvø|Iberian Peninsula
Italien|Italy
Polen|Poland
Skotland|Scotland
Ungarn|Hungary
I England kunne sønnerne kendes på små mærker, f.eks. en halvmåne eller en stjerne.|In England, sons could be told apart by small marks, such as a crescent or a mullet.
I Skotland deler et slægtsnavn ét grundvåben, og grenene kendes især på forskellige borter.|In Scotland, one surname shares one basic coat of arms, and the branches are mainly told apart by different bordures.
I Frankrig fik yngre linjer ofte en turnerkrave eller en bort.|In France, younger lines were often given a label or a bordure.
I de tyske lande beholdt grenene gerne skjoldet og skiftede i stedet hjelmtegn eller farver.|In the German lands, branches tended to keep the shield and change the crest or the colours instead.
I Norden var der ingen fast skik for at skelne slægtens grene. Skjoldet var ofte uændret, mens hjelmtegn eller farver kunne skifte.|The Nordic countries had no fixed custom for telling branches apart. The shield was often unchanged, while the crest or colours could vary.
I Spanien og Portugal ses borter ofte, og firdelte våben viser, hvilke slægter man stammer fra.|In Spain and Portugal, bordures are common, and quartered arms show which families a person descends from.
I Italien viste et tilføjet skjoldhoved ofte, om slægten holdt med paven eller kejseren.|In Italy, an added chief often showed whether the family sided with the pope or the emperor.
I Polen førte hele klaner samme våben, også uden at være i familie. Mærker for yngre linjer var næsten ukendte, så resten af serien viser varianter af klanens våben.|In Poland, whole clans bore the same arms, even without being related. Marks of cadency were almost unknown, so the rest of the series shows variants of the clan arms.
I Ungarn var mærker for yngre linjer sjældne. Slægter med fælles ophav kunne føre samme våben eller en variant af det.|In Hungary, marks of cadency were rare. Families of common descent could bear the same arms or a variant of them.
Alle temaer|All themes
Krig|War
Tro|Faith
Søfart|Seafaring
Handel|Trade
Magt|Power
Natur|Nature
lige|straight
bølget|wavy
tunget udad|engrailed
tunget indad|invected
tandet|indented
stortandet|dancetty
tinnet|embattled
skydelt|nebuly
grenet|raguly
trappeformet|embattled grady
krykkeformet|potenty
granformet|sapiné
lindebladsformet|of linden leaves
To gange delt (tre vandrette dele)|Tierced per fess (three horizontal parts)
To gange kløvet (tre lodrette dele)|Tierced per pale (three vertical parts)
Gaffeldelt (tre dele)|Tierced per pall (three parts)
Ensfarvet|Plain
Kløvet (lodret delt)|Per pale (split vertically)
Delt (vandret)|Per fess (split horizontally)
Skrådelt|Per bend
Venstre skrådelt|Per bend sinister
Sparredelt|Per chevron
Firdelt|Quarterly
Skråfirdelt|Per saltire
Gyronné (otte trekanter)|Gyronny (eight triangles)
Lodrette striber|Paly (vertical stripes)
Vandrette striber|Barry (horizontal stripes)
Skrå striber|Bendy (diagonal stripes)
Skakternet|Chequy
Rudet|Lozengy
Skrårudet (som Bayern)|Lozengy in bend (as Bavaria)
Gråværk i valgfrie farver|Vairy (vair in any tinctures)
Gitterværk|Fretty (interlaced strips)
Kløvet (side om side)|Impaled (side by side)
Ørne|Eagles
Løver|Lions
Bjørne|Bears
Svin|Boars
Andre dyr|Other animals
Fabeldyr|Mythical creatures
Liljer|Fleurs-de-lis
Andre planter|Other plants
Våben og jagt|Weapons and hunting
Kroner|Crowns
Bygninger og genstande|Buildings and objects
Kors|Crosses
Stjerner og andre tegn|Stars and other signs
Geometriske former|Geometric shapes
Simple|Simple
Komplekse|Complex
øjne|eyes
tænder|teeth
stødtænder|tusks
horn|horns
kløer|claws
næb|beak
tunge|tongue
ben|legs
klove|cloven hooves
hove|hooves
kam og hagelapper|comb and wattles
halsbånd|collar
øksen|the axe
kors og fane|cross and banner
glorier|haloes
bjælder|bells
man|mane
fæste|hilt
vinduer|windows
indre kors|inner cross
blade|leaves
blomster|flowers
bog|book
sværd og bog|sword and book
kroner|crowns
kæde|chain
port og vinduer|port and windows
sejl og skjolde|sail and shields
ædelsten|gems
beslag|fittings
kugler|roundels
skaft|haft
kjole|dress
ild|fire
stilk og blade|stalk and leaves
stamme|trunk
hånd|hand
løb|barrel
tag og dør|roof and door
hver anden tunge|alternate tongues
for|lining
perler og sten|pearls and stones
kløverstængler|trefoiled wing-bars
glorie og skriftbånd|halo and scroll
svøb|swaddling
fisken|the fish
barn|child
sejr|victory
horn, man og klove|horn, mane and hooves
horn og klove|horns and hooves
bånd|band
økse og remme|axe and straps
I feltet|On the field
På heroldsbilledet|On the ordinary
På skjoldhovedet|On the chief
På borten|On the bordure
Med toppen udad|Tops outwards
Over det hele|Over everything
Lille mærke øverst|Small mark at the top
Automatisk|Automatic
På række|In a row
Over hinanden|One above another
På skrå|Diagonally
På skrå (modsat)|Diagonally (other way)
Som en sparre|In a chevron
I kors|In a cross
I andreaskors|In a saltire
I kreds|In a circle
Langs kanten|Along the edge
Langs kanten, toppen udad|Along the edge, tops outwards
Strøet over feltet|Strewn over the field
Alle former|All shapes
Enkel|Simple
Middel|Medium
Rig|Rich
Form|Shape
Inddeling|Division
Farver|Colours
Heroldsbilleder|Ordinaries
Stykket|Compony
Dobbelt stykket|Counter-compony
Figurer|Charges
ældste søn|eldest son
anden søn|second son
anden søns arving|second son's heir
tredje søn|third son
fjerde søn|fourth son
datterens linje|daughter's line
sidelinje|collateral line
sidelinjens yngre gren|younger branch of the collateral line
fjern gren|distant branch
De Britiske Øer|British Isles
Frankrig og Nederlandene|France and the Low Countries
Øst- og Centraleuropa|Eastern and Central Europe
Korstog og ridderordener|Crusades and orders of knighthood
gavmildhed og ophøjethed|generosity and elevation
renhed og fred|purity and peace
mod og krigerånd|courage and martial spirit
troskab og sandhed|loyalty and truth
standhaftighed eller sorg|constancy or grief
håb og glæde|hope and joy
kongelighed og retfærdighed|royalty and justice
tålmodighed i kamp|patience in battle
ærgerrighed|ambition
værdighed|dignity
rang|rank
mod og styrke|courage and strength
årvågenhed|vigilance
mod|courage
rådsnilde|wise counsel
vagtsomhed|watchfulness
kongelig magt|royal power
hvilende styrke|strength at rest
mod og årvågenhed|courage and vigilance
evangelisten Markus|Mark the Evangelist
råstyrke|brute strength
udholdenhed|endurance
frygtløshed|fearlessness
fred og årvågenhed|peace and vigilance
jagt|hunting
klogskab frem for styrke|wisdom over strength
lederskab|leadership
tapperhed|bravery
mandighed|manliness
evangelisten Markus|Mark the Evangelist
gavmildhed|generosity
pavens myndighed|the authority of the pope
styrke|strength
snilde|cunning
troskab og hurtighed|loyalty and speed
troskab|loyalty
flid|industry
fredsommelighed|peacefulness
styrke og klogskab|strength and wisdom
Kristus|Christ
krigsberedskab|readiness for war
vildskab|ferocity
forsvar|defence
tålmodighed|patience
herredømme|dominion
stræben|aspiration
skarpsyn|keen sight
slagkraft|striking power
skakternet halvmåne over brystet|chequered crescent on the breast
halvmåne og kors over brystet|crescent and cross on the breast
hat og dragt|hat and clothes
ærme|sleeve
hænder og ring|hands and ring
fjer og snore|plumes and strings
besætning|trimmings
magt|power
kejsermagt|imperial power
jagtens adel|the nobility of the hunt
visdom og krigslykke|wisdom and fortune in war
ynde og fuldkommenhed|grace and perfection
Kristi offer|the sacrifice of Christ
visdom|wisdom
udødelighed|immortality
omsorg|care
den landløse yngre søn|the landless younger son
tro og rigdom fra havet|faith and riches from the sea
snarrådighed|resourcefulness
hjælpsomhed|helpfulness
klogskab|wisdom
digtning og ry|poetry and renown
havets magt|the power of the sea
vogter af skatte|guardian of treasure
renhed|purity
dødbringende blik|a deadly gaze
veltalenhed|eloquence
renhed og Jomfru Maria|purity and the Virgin Mary
kærlighed og tavshed|love and secrecy
kærlighed|love
vand og søfart|water and seafaring
treenigheden og held|the Trinity and good luck
lykke|good fortune
håb|hope
ælde og styrke|age and strength
vækst|growth
rigdom og høst|wealth and harvest
frugtbarhed|fertility
modstand|resistance
ret og krigerstand|justice and the warrior class
pligt og kamp|duty and battle
myndighed|authority
beredskab|readiness
kampberedskab|readiness for battle
krigerstand|the warrior class
skarpsindighed|acumen
jagt og varsel|hunting and warning
ridderskab|knighthood
værn og fasthed|protection and steadfastness
værn og herredømme|protection and dominion
forbindelse|connection
værn|protection
ophøjethed|elevation
kløgt i kamp|shrewdness in battle
sikkerhed|security
pragt|splendour
lærdom|learning
arbejde|labour
høst|harvest
tro under prøvelse|faith under trial
tillid og kontrol|trust and control
kongemagt|royal power
handel og rejser|trade and travel
togt og rejser|raids and voyages
pilgrimsfærd|pilgrimage
lykkens omskiftelighed|the changeability of fortune
ed og troskab|oath and loyalty
kærlighed og oprigtighed|love and sincerity
held|good luck
kald til bøn|the call to prayer
nadveren|the Eucharist
kristent herredømme|Christian dominion
kong David|King David
retfærdighed|justice
ridderdåd|knightly deeds
ledelse og guddommeligt lys|guidance and divine light
glans og hæder|glory and honour
håb om fremgang|hope of advancement
overbevisning|conviction
ærlighed|honesty
mønter og rigdom|coins and wealth
kristen tro|the Christian faith
tro og korstog|faith and crusade
Kristi fem sår|the five wounds of Christ
tro og ridderskab|faith and knighthood
tro|faith
treenigheden|the Trinity
troens udbredelse|the spread of the faith
Occitanien|Occitania
ærkebispens værdighed|the dignity of an archbishop
Sankt Jakob|Saint James
guddommeligt lys|divine light
trofasthed|fidelity
tæmmet råstyrke|tamed strength
beskyttelse|protection
ædelmod|magnanimity
gengældelse|retribution
betænksomhed|deliberation
Guds sendebud|messenger of God
kamplyst|eagerness for battle
mod til søs|courage at sea
kampmod|fighting spirit
troskab mod kronen|loyalty to the crown
sandhed|truth
sejr og berømmelse|victory and fame
Holsten|Holstein
fasthed|steadfastness
krigsdåd|feats of war
udfordring|challenge
herredømme over havet|dominion over the sea
øen Man|the Isle of Man
handel|trade
uld- og klædehandel|the wool and cloth trade
hofembede|court office
samhørighed|solidarity
ridderlig kærlighed|courtly love
kongelig myndighed|royal authority
kald til kamp|the call to battle
forsyning til hæren|supplying the army
iver|zeal
varsel|omen
fremgang|advancement
troens forsvar|defence of the faith
Sankt Antonius|Saint Anthony
frygtløshed og gæstfrihed|fearlessness and hospitality
selvstændighed|independence
mildhed|gentleness
troskab mod den faldne|loyalty to the fallen
genopstandelse|resurrection
angelsakserne|the Anglo-Saxons
falkejagt|falconry
gæstfrihed|hospitality
høj værdighed|high dignity
lægekunst|the art of medicine
håb og fred|hope and peace
Kristi lidelse|the Passion of Christ
de otte saligprisninger|the eight Beatitudes
tro, håb og kærlighed|faith, hope and charity
ortodoks kristendom|Orthodox Christianity
ridderordenens tro|the faith of the order
Lothringen|Lorraine
sejr i troens tegn|victory in the sign of the faith
byens værn|the defence of the city
gammel herskermagt|ancient sovereignty
fortjeneste|merit
Firenze|Florence
evangelisten Johannes|John the Evangelist
forsyn|providence
hengivenhed|devotion
søvn og hvile|sleep and rest
Plantagenet|Plantagenet
nøjsomhed|frugality
ære og glæde|honour and joy
vindyrkning|winegrowing
fred|peace
udholdenhed|endurance
Helligånden|the Holy Spirit
ridderlighed|chivalry
forsigtighed|caution
forvandling|transformation
list|guile
grumhed|fierceness
gådefuldhed|mystery
byens frihed|the freedom of the city
standhaftighed|constancy
overvundet modstand|resistance overcome
handlekraft|vigour
den stille oplysning|quiet guidance
det guddommelige skjult|the divine concealed
omtanke|prudence
opstigning|ascent
tidens gang|the passing of time
harmoni|harmony
hyrdegerning|pastoral care
Basel|Basel`).forEach(([da, en]) => add(da, en));

  // id | name in the charge picker (empty = the English blazon) | historical information
  lines(`
lion||The most used beast in medieval arms.
lionqueue|lion rampant with forked tail|The drawing is from an English armorial of the Tudor period. See also the Bohemian lion.
lionbohemia|Bohemian lion with forked tail|Drawn after the arms of Bohemia in the Portuguese Livro do Armeiro-Mor of 1509. The crown is not included.
lionplain||Modern drawing with clean lines. Does not belong to any particular arms.
lionshaggy|lion rampant with shaggy fur|Modern drawing in a late medieval style with tufts on the legs. Does not belong to any particular arms.
lionslender|slender lion rampant|Modern drawing with a slender body and large claws. Does not belong to any particular arms.
lionplumed|lion rampant with plumed tail|Drawn after the manuscript Lambeth MS 774. The tail is divided into long tufts like a feather.
lionpplain||Modern drawing of a sturdy walking lion. Does not belong to any particular arms.
lionpshaggy|lion passant with shaggy fur|Modern drawing in a late medieval style with tufts on the legs and tail. Does not belong to any particular arms.
lionpfrench|lion passant, French style|Modern drawing from the heraldic art of the French Wikipedia. In French the walking lion is called lion léopardé.
lionplong|long lion passant|Modern drawing with a long, low body, well suited to several lions one above the other. Does not belong to any particular arms.
lion17|lion rampant, Catalan style|After the arms of the Camos family in a Catalan armorial.
lionguardant||Rampant like the lion, but with its face turned towards the viewer.
lionsalient||Both hind paws on the ground, ready to leap.
lionsejant||Rare on shields, but used as a crest and badge.
lionsejanterect||Seated with its forepaws raised to fight.
lionstatant||Known as the crest of the kings of England, there with a crown.
lionnowed|lion rampant with knotted tail|The tail is tied in a knot, one of many ways to tell lions apart.
lioncouchant||Lying down with its head raised, and therefore awake.
lionregardant||One of the oldest ways to distinguish one lion from another.
lionp||Borne in the arms of the Danish kings from the late 12th century, among others.
leopard||A walking lion facing the viewer, called a leopard in early heraldry; known from the royal arms of England.
leophead||Often seen in English arms, commonly three together.
lionwinged||The winged lion is the sign of Mark the Evangelist and known from Venice. This is a free version; the lion of Venice itself faces the viewer and holds a book.
bear||Often seen in canting arms, such as those of the city of Bern.
wolf||Especially common in Spanish and Basque heraldry.
boar||An early heraldic beast; Richard III used a white boar as his badge.
stag||Associated with hunting and the forests of the nobility.
staghead||The head seen from the front without the neck.
goat||Often in canting arms that play on the name.
ram||Associated with sheep farming and the wool trade.
bull||Found in many canting arms, such as those of Turin.
bullhead||Known from Mecklenburg and the Polish coat of arms Wieniawa.
fox||Fairly rare and often canting.
greyhound||The hunting dog of the nobility; also a badge of the Tudor kings.
talbot|talbot statant (hound)|English heraldic hunting dog.
squirrel||Known from the arms of the French minister Fouquet.
rabbit||Fairly rare, often in canting arms.
elephant|elephant and tower|The elephant with a castle on its back is known from medieval bestiaries.
lamb||A lamb with a cross or banner; one of the oldest Christian signs.
horse||The drawing is English. The famous white horse of Saxony, by contrast, is leaping.
wolframp||Known from the red wolf of the city of Passau, among others.
bearramp||Drawn after Jérôme de Bara's French treatise from the 16th century.
beaver||Rare, mostly in canting arms. Drawn after a printed natural history, Ortus Sanitatis.
antelope||A mythical creature with serrated horns, known as a badge of the English Lancastrian kings.
hedgehog||Canting arms of the Herries family (French hérisson).
tortoise||Rare and mostly in later arms.
bee||Known from the Roman Barberini family, who bore three bees.
eagle||A common version that does not belong to any particular arms. The eagle is widespread in the Holy Roman Empire, Poland and Italy.
eagle13|eagle displayed, German style|After a manuscript collection of German armorials. The single-headed eagle was the sign of the king and, before 1433, also of the emperor.
eagle19|eagle displayed, Polish style|After a Polish armorial, Herby Rycerstwa Polskiego of 1584. The white eagle became the royal arms of Poland in 1295.
eagle17|Silesian eagle with crescent|After Duke Konrad's banner in Banderia Prutenorum, about the Battle of Grunwald (Tannenberg) in 1410. The crescent marks the eagle of the Silesian dukes.
eagle14|eagle displayed, Spanish style|After the Spanish armorial Armas de los Condes.
eagle23|eagle displayed, Flemish style|After an armorial from Ghent in Flanders.
eagle21|eagle displayed, English style|After an English armorial. The wings point downwards, as was usual in England.
eaglerising||An eagle taking flight, seen from the side. The drawing is from an English treatise of 1572.
eaglehead||Erased means that the neck ends in ragged tufts instead of a clean cut.
eagleleg||The leg of an eagle with its talons, used alone or several together.
eagle2||A common double-headed eagle, drawn after a French armorial. It was borne by many families and cities; the emperor's own has haloes.
eagleimperial|imperial double-headed eagle (Holy Roman)|The eagle of the Holy Roman Emperor from 1433, drawn after the Wernigerode Armorial from the late 15th century. The haloes show the sanctity of the Empire.
falcon||The bells on its legs show that it is a hunting falcon.
raven||Raven banners are mentioned in sources on the Viking Age.
cock||Frequent in canting arms, for example for names such as Hahn.
swan||The swan from the legend of the Swan Knight; a badge of the Bohun family, among others.
pelican||The pelican feeding its young with its own blood.
owl||Always shown facing the viewer.
peacock||After a French manuscript of Richard de Fournival's bestiary from the 13th century.
stork|stork with a snake in its beak|The stork with the snake is known from the city of The Hague, among others.
martlet|martlet (footless swallow)|A bird without feet, much used in England and France.
fish||Frequent for towns and families connected with fishing, and in canting arms.
lucy|lucy naiant (pike)|Canting arms of the English Lucy family.
dolphin||The arms of the Dauphiné and later of the heir to the French throne.
serpent||The serpent is often shown tied in a knot.
griffin||The heraldic beast of the dukes of Pomerania, among others.
griffinp||The griffin on all four legs. Drawn after English banners.
pegasus||From Greek mythology. Enters heraldry only with the Renaissance.
seahorse|heraldic sea-horse|The forepart of a horse and the tail of a fish; not like the real animal.
dragon||Dragon standards are known from late Roman times and the Middle Ages.
dragonseg||The four-legged dragon is distinguished from the wyvern in later English heraldry.
unicorn||Scotland's supporter in the late Middle Ages.
cockatrice||A mythical creature with a cock's head and a serpent's tail.
mermaid||Often shown with a mirror and comb.
lily|fleur-de-lis with shading|A richly hatched drawing by Graham Johnston for A. C. Fox-Davies' treatise of 1909. Does not belong to any particular arms.
rose||A five-petalled wild rose; famous from Lancaster and York.
roseslip|rose with stalk|A naturalistic variant of the rose, mostly in later arms.
seablatt|seeblatt (water-lily leaf)|A water-lily leaf; known from the arms of Denmark, among others, where it was later taken for a heart.
clover||A simple charge used in several countries.
quatrefoil||A stylised flower without a stalk.
cinquefoil||An early charge, associated with the earls of Leicester, among others.
oak|oak tree with roots|Known from the della Rovere family, among others.
acorn|acorn|Used alone or three together.
garb|garb (wheatsheaf)|A sheaf of corn; the sign of the earls of Chester.
grapes||Frequent in wine-growing regions.
pomegranate|pomegranate|The canting sign of Granada, included in the arms of Spain after 1492.
thistle||The plant badge of Scotland since the late Middle Ages.
sword||Also the attribute of the apostle Paul.
axe||A common weapon in the Viking Age; also the attribute of Saint Olaf.
mace||Also a sign of dignity for holders of office.
crossbow||Used by shooting guilds, among others.
bow||Often in canting arms.
arrow||Frequent in Polish coats of arms.
spear||The most common weapon of the early Middle Ages.
pheon|pheon (arrowhead)|A broad arrowhead, known from the arms of the Sidney family.
horn||Associated with hunting and forest offices.
helm||The knight's closed helmet from the 13th and 14th centuries.
stirrup|stirrup, Polish style|After the Polish coat of arms Strzemię in Arma Regni Poloniae.
tower||Common in the arms of towns and nobles.
castle||A castle with two towers. The castle of Castile has three and is a separate charge.
castle3|Castilian castle with three towers|After the arms of Castile in Nobleza del Andaluzia of 1588. The arms of Castile are canting: castillo means castle.
bridge|bridge with two towers|Seen especially for towns at important bridges.
portcullis|portcullis with chains|The badge of the Beaufort family, later adopted by the Tudor kings.
sixmount||An Italian form, here after the Stemmario Trivulziano from 15th-century Milan. Pope Alexander VII of the Chigi family also bore a mount of six hillocks.
rook||The medieval chess rook had two outward-curving horns.
fetterlock||Known as a badge of the House of York, there together with a falcon.
buckle||Known from the English Pelham family, among others.
escarbuncle|escarbuncle with eight rays|Developed from the iron fittings of the shield; known from Cleves and Navarre.
book||Seen for universities and clergy, such as Oxford.
plow||Mostly in later arms and for farming families and villages.
scythe||Mostly in canting arms or for agriculture.
catherine||A wheel with blades, from the martyrdom of Saint Catherine of Alexandria.
key||The sign of Saint Peter; used by the pope, dioceses and towns.
crown||Three crowns have been the arms of Sweden since the 14th century.
ship|lymphad with oars shipped (galley)|Especially known from the west coast of Scotland.
drakkar||The ship type of the Viking Age; ships are seen on Nordic coins and picture stones.
escallop|escallop (scallop shell)|The pilgrim's sign of Saint James in Santiago de Compostela.
wheel||Known from the archbishopric of Mainz.
anchor||Mostly in later arms and for port towns.
hand||The hand of God is seen on coins from the early Middle Ages.
heart||The Douglas family bore a heart in memory of Robert the Bruce.
horseshoe||Very common in Polish coats of arms.
bell||A church bell; often in canting arms.
chalice||A communion cup; the arms of Galicia contain a chalice.
orb|globus cruciger (orb)|One of the regalia of the emperor and of kings.
ring||A finger ring; also a sign of a bishop.
harp||The arms of Ireland; the drawing is after the Codex Manesse.
millrind||The iron that supported the upper millstone.
mullet|mullet (five-pointed star)|The English mullet is often understood as a spur rowel.
mulletpierced||With a hole in the middle, the star is often read as a spur rowel.
estoile||The usual star in German and Nordic heraldry.
sun||Edward IV of England used the sun as a badge.
crescent||Common throughout Europe; the horns point upwards.
mascle|mascle (voided lozenge)|Known from the Quincy family, among others.
lozenge||One of the oldest geometric charges.
annulet|annulet (ring)|A simple ring, common from the early rolls of arms onwards.
roundel||In English blazon, roundels have special names by colour, such as bezant for gold.
billet||A small upright rectangle; often strewn over the field.
crossplain||A simple cross seen on coins and banners throughout the period.
crosspattee||This type of cross is already seen in early medieval art.
crosspotent||A cross with crossbars at the ends; seen on Byzantine coins.
jerusalem|Jerusalem cross|The arms of the Kingdom of Jerusalem.
crossflory||A cross with ends shaped like fleurs-de-lis.
crossmoline||The shape is named after the millrind, which supported the millstone.
crossbottony||A cross with trefoil ends.
crosscrosslet||Each arm of the cross has its own crossbar; often strewn over the field.
crosstoulouse||The arms of the counts of Toulouse; also called the Occitan cross.
crosspatriarchal||A cross with two crossbars, of Byzantine origin; known from Hungary and Lorraine.
crosssantiago||The sign of the Order of Santiago, a cross shaped like a sword. The order was founded in 1170.
delf|delf (square)|A square. A rare charge, known mainly from English treatises.
delfvoid||A square with the field showing through the middle.
billetfess|billet fesswise (horizontal)|A billet lying on its side.
triangle||Rare in the Middle Ages, but found in a few arms.
triangleinv||A triangle pointing downwards.
trianglevoid||A triangle with the field showing through the middle.
fusil|fusil (narrow lozenge)|A tall, narrow lozenge. Known from the arms of the Montagu family, where three stand side by side.
rustre|rustre (lozenge with round hole)|A lozenge with a round hole. The mascle has a lozenge-shaped hole.
ringroundel|ring around a roundel|A ring and a roundel combined.
halfround|half roundel|The upper half of a roundel.
oval||Not an established charge in older heraldry.
goutte|goutte (drop)|Mostly strewn over the field. In English blazon, drops have special names by colour.
pentagon||Not an established charge in older heraldry.
hexagon||Not an established charge in older heraldry.
hexagonvoid||Not an established charge in older heraldry.
octagon||Not an established charge in older heraldry.
mullet4||Rare; stars usually have five, six or eight points.
mullet8||Seen especially in Southern Europe.
pentagram||Sir Gawain's shield device in the English poem about the Green Knight from the late 14th century.
hexagram||Two triangles laid over each other. An old decorative and protective sign, used on seals, among other things.
quina|Portuguese shield with roundels|The small shields of Portugal, quinas, arranged in a cross. Drawn for this program.
quina10|Portuguese shield with ten roundels|The small shields of Portugal, quinas. The number of roundels varied in the oldest arms before it was fixed at five. Drawn for this program.
cowbell|cow with collar and bell|Cows with bells are known from the arms of Béarn and, through them, of Andorra. Modern drawing.
crosschrist||The sign of the Order of Christ. The order was founded in Portugal in 1319 and took over the property of the Templars there.
moorcrowned|Moor's head with a crown and headband|After the Cross of Alcoraz, a cross with four Moors' heads, which belongs to Aragon and is also known from Sardinia. Here the heads are crowned.
keychain|key on a chain (Gibraltar)|After the arms of Gibraltar of 1502, where the key hangs from the gate of the castle.
castilla|castle with three towers, masonry and windows|Modern drawing of the castle of Castile, where the port and windows can have their own colour, often blue.
granadamotto|motto of Granada in Arabic|The motto of the Nasrids, "There is no victor but God". The Nasrids ruled Granada until 1492. The motto stands on a bend in their arms.
eaglesicily|eagle displayed, Aragonese-Sicilian style|After the arms of the Aragonese kings of Sicily. They combined the black eagle of the Hohenstaufen with the pales of Aragon. Modern drawing.
eaglescroll|eagle with foliage in the tail|Modern drawing. Does not belong to any particular arms.
knightmounted||The armoured horseman is known from the Biandrate family of Piedmont and from the arms of Lithuania. The armour is late medieval. After Guillim's English treatise.
bullramp||A bull on its hind legs, as borne by the counts of Ardenghesca in Tuscany. The bull of Turin is also rampant. Modern drawing.
carriageframe|carriage frame (Carrara)|The underside of a wagon with four wheels. Canting arms of the da Carrara family, lords of Padua, for carro means wagon. After the Stemmario Trivulziano from 15th-century Milan.
testicles|pair of testicles (Colleoni)|Canting arms of the commander Bartolomeo Colleoni, whose name resembles the Italian word for testicles. Stylised after the arms on his equestrian statue in Venice of about 1496.
fivemount||A mount with five tops, as in the arms of the town of Gubbio. After the equestrian armorial of the Golden Fleece from the 15th century.
chainpale|chain of five links, palewise|A length of chain with five links. Theodor von Neuhoff, King of Corsica in 1736, bore a broken chain. Modern drawing.
ombrellino|papal umbrella (ombrellino)|The umbrella is a sign of the Church and stands above the crossed keys while the papal throne is vacant. The Farnese bore it as standard-bearers of the Church. Modern drawing.
quince||The Sforza family of Cotignola bore a lion holding a quince; the name of the town resembles cotogna, which means quince. Modern drawing.
breadloaf||Canting arms of the Roman Frangipani family, whose name means those who break the bread. Modern drawing.
thorntree|dry thorn tree with roots|The bare thorn, spino secco, was the sign of one branch of the Malaspina family. Drawn after the arms of the Spin family in the Stemmario Trivulziano from 15th-century Milan.
spinofiorito|flowering thorn branch (Malaspina)|Spino fiorito, the sign of the branch of the Malaspina family that received the lands east of the river Magra at the division of 1221. Modern drawing.
tiara|papal tiara|The crown of the pope with three crowns above each other; the third was added in the early 14th century. In the arms of the Vatican it stands above the crossed keys. Modern drawing.
lionmark|lion of Saint Mark with halo and book (Venice)|The lion of Saint Mark the Evangelist, the sign of Venice. The book reads "Pax tibi Marce evangelista meus": Peace be with you, Mark, my evangelist. Seen from the front with its wings around it, it is called leone in moeca, the crab lion. Drawn after the arms of the city of Venice.
lionmarkbook|lion of Saint Mark standing with halo and book|The lion of Saint Mark on all fours with its paw on the book. Modern drawing from a reconstruction of the fortress flag of Venice.
lionmarksword|lion of Saint Mark standing with halo, sword and book|The lion of Saint Mark with a raised sword. Modern drawing after the arms of Venice in the Crusades rooms at Versailles.
lionmarksej|lion of Saint Mark sejant without a book|The winged lion is the sign of Mark the Evangelist, also without halo and book. After A. C. Fox-Davies' English treatise of 1909.
dragondemi|demi-dragon (Boncompagni)|The dragon of the Boncompagni family, without its lower half. It was borne by Pope Gregory XIII, who gave his name to the Gregorian calendar. Modern drawing.
spearsergius|spear of Saint Sergius (Trieste)|Trieste bears the spear of the saint. According to legend it fell from the sky over the town when Sergius was martyred. Modern drawing.
axeolav|Saint Olaf's axe|Saint Olaf's axe, held by the Norwegian lion since 1280. Drawn for this program.
ass||Mostly in canting arms. Drawn after Guillim's English treatise from the 17th century.
camel||Rare. Drawn after Guillim's English treatise from the 17th century.
goatramp|goat clymant (rampant)|The rampant position is called clymant when the animal is a goat.
otter||Fairly rare, mostly in British arms.
bearhead||The bear is often shown muzzled in English heraldry. Drawn after the crest of the Brereton family.
wolfhead||After a coat of arms in a French collection, Recueil de Grand Nombre d'Écussons.
attire|stag's attire (antler)|Three antlers are the arms of Württemberg. The drawing is after the arms of the Hornstain family in a Silesian armorial.
lionjambe|lion's jambe erased (paw)|The foreleg of a lion, used alone or several together.
jessant|leopard's face with fleur-de-lis|Known from the Cantilupe family and the diocese of Hereford.
crane|crane holding a stone|According to the bestiaries, the crane holds a stone that falls and wakes it if it falls asleep on watch.
wing||A single wing, common in German arms and crests.
vol|pair of wings, tips downwards|Two conjoined wings, known from the English Seymour family.
feathers||Ostrich feathers were a badge of Edward the Black Prince and later of the Prince of Wales. The drawing is after the banner of the Warburton family.
chabot|chabot (upright bullhead fish)|Canting arms of the French Chabot family. Always shown with the head upwards.
crab||Rare, mostly in canting arms. Drawn after Jérôme de Bara's French treatise.
scorpion||Drawn after Jérôme de Bara's French treatise.
snail||Rare and mostly in canting arms.
serpenterect||After a manuscript collection of German armorials. The serpent of the Visconti family of Milan is also swallowing a human.
angel||Mostly a supporter, but also seen on shields. Drawn after Guillim's English treatise.
centaur|sagittarius (centaur with bow)|Half human, half horse. Later armorials attributed this sign to King Stephen of England.
sealion||A lion with a fish tail and webbed feet; not like the real animal.
melusine|melusine (two-tailed mermaid)|After an Italian armorial, the arms of the Avogara family. Melusine is a legendary figure whom several princely families regarded as their ancestress.
panther|heraldic panther (Styria)|A mythical creature of the German lands with fire from its mouth, known as the arms of Styria. Drawn by Otto Hupp after the armorials of the Arlberg.
panthermodern|heraldic panther, modern style (Styria)|The panther as it is drawn in the arms of the state of Styria today.
panthersteyr|heraldic panther (city of Steyr)|After the arms of the city of Steyr in Upper Austria. The panther is seen on the city's seal from 1304, and Styria is named after the city.
pantherlandhaus|heraldic panther, angular style (Graz)|After a painting on the gate of the Landhaus in Graz, where the parliament of Styria meets.
ravenring|raven with a ring in its beak|The sign of the Hunyadi family, after the arms of John Hunyadi from 1453. His son Matthias was given the byname Corvinus after the raven.
ravenbanner|raven in Viking style (raven banner)|Modern drawing after the raven on a coin associated with Olaf Cuaran, Viking king in York and Dublin in the 10th century.
lionholding|lion rampant holding up a crown|From the arms of John Hunyadi. The lion with the crown was added in 1453, because he had guarded the crown of Hungary.
wolfdemi|demi-wolf|Only the upper half of the animal is seen. After the arms of the Zápolya family, where the wolf rises from a mount.
eagledemi|demi-eagle|Only the upper half of the bird is seen. After the arms of Transylvania, where the eagle rises from a fess.
wolfteeth|wolf's teeth|The sign of the Báthory family. The teeth issue from the edge of the shield. After the seal of Kristóf Báthory from 1578.
trimount||A mount with three tops, usually green and at the foot of the shield. Common in Hungary, Italy and Germany.
biscione|serpent swallowing a child (Visconti)|The sign of the Visconti family of Milan, after a mosaic of their arms. Through marriage it also came to France, for example in the County of Vertus.
houndramp||After an English book on heraldic badges, drawn after Prince Arthur's Book.
squirrelramp||Stands on its hind legs with the forepaws raised. Modern drawing.
lucyembowed||After the Lewis Armorial, an English armorial. Turned upright, it resembles the barbels that the County of Bar bore back to back.
unicornpass||Walks on three legs with one foreleg raised. Modern drawing.
moorband|Moor's head with a headband|After Vigil Raber's armorial of the Arlberg brotherhood, around 1548.
crequier||A stylised wild plum tree with seven leaves, the canting arms of the Créquy family. After Jérôme de Bara's French textbook from the 16th century.
palm||Often a memory of the Holy Land. Modern drawing.
pinecone||After the arms of the town of Zellhausen.
lilydemi||Only the upper part of the fleur-de-lis. In French it is called fleur de lis au pied coupé. After the Navarre Roll.
hornstringed||Known from the Principality of Orange. After Vigil Raber's armorial of the Arlberg brotherhood, around 1548.
mortar||A short cannon. After the arms of the von Brösicke family in Siebmacher's armorial of 1605.
axehead||After the arms of the von Franckenstein family in Siebmacher's armorial of 1605. Broad axe blades are also known from the French family of Renty.
fasces||A bundle of rods with an axe, the sign of the power of Roman magistrates. Known from the emblem of the French Republic. Drawn by Graham Johnston for A. C. Fox-Davies' textbook of 1909.
battlements||Seen in several French arms. After an English manuscript book of heraldry.
bridgeplain||A bridge without towers, common in canting arms. Modern drawing.
ewer||An open jug with a spout and a foot. Modern drawing.
rakehead||The counts of Rethel bore three rake-heads. After Jérôme de Bara's French textbook from the 16th century.
ark||The chest of the Israelites with the tablets of the law. After a German Bible printed in Nuremberg in 1670.
crossrecercely||The ends are rolled up into spirals. Common in French arms, for example those of the Aubusson family. After the Fenwick Roll, an English roll of arms.
mullet16||Known from the lords of Baux in Provence. Drawn for the program.
shieldplain||A plain shield used as a charge, often several together. Drawn for the program.
eaglereich|eagle displayed, Hohenstaufen style|The eagle of the German king as it looked in the 13th century. Modern drawing after old models.
eagleklee|eagle with trefoiled wing-bars|Trefoiled bars on the wings are typical of German eagles, for example in Brandenburg and Tyrol. Modern drawing after old models.
eaglekrain|eagle with a chequered crescent on the breast|After the arms of the Duchy of Carniola. The crown is not included.
eaglesilesia|crowned eagle with crescent and cross on the breast|The dukes of Silesia bore a black eagle on gold with a crescent and a cross. The drawing follows the arms of Czech Silesia.
eaglestaufen|eagle displayed, Sicilian style|After the eagle of the Hohenstaufen in Sicily, a kingdom they gained in 1194.
bearpaw||The counts of Hoya bore two bear's paws. After a Baltic calendar of arms.
donkeyhead||The Zeppelin family bears an ass's head. After an English banner.
goatdemi||The front half of a goat. After a German armorial of the high nobility.
bullhorns||The horns with a piece of the forehead. After an armorial from the Arlberg.
antlers||The Kaltental, Mirbach and Dassel families bore antlers. After a German armorial.
antlerssaltire||Known from the Dohna family. After the Donaueschingen Armorial from the 15th century.
antlerring|stag's attire bent into a ring|After the arms of the Summerau family in the Zurich Roll of Arms, painted around 1340.
swanhead||Head and neck. After the Zurich Roll of Arms, painted around 1340.
ravenhead||Raven's heads are known from the Hoheneck family among others. The neck ends in tufts. Modern drawing.
wingedleg||A bird's leg that turns into a wing. Drawn by Otto Hupp after the armorials from the Arlberg.
salmon||The counts of Salm bore two salmon, as canting arms. After the Zurich Roll of Arms, painted around 1340.
barbel||A freshwater fish with barbels at the mouth. The counts of Bar and Montbéliard bore two barbels. Modern drawing.
lady||Figure of a woman without feet. After an armorial from the Arlberg.
ladyhead||The Abbey of Kempten bore a woman's head. The drawing is after an English banner.
hatman|bearded man's head with a hat|Resembles the bearded head in the arms of the town of Heidenheim. After an armorial from the Arlberg.
foot||The Barfuss family bore three feet, as canting arms ("barefoot"). The drawing is after an English armorial of the Tudor period.
legarmour||A bent leg in armour with a spur. After a reference work by A. C. Fox-Davies from 1904.
armring||The hand holds a ring with a stone. After the Beyeren Armorial from around 1400.
armblessing||Known from the Bishopric of Seckau. After Valvasor's armorial from the 17th century.
armsring||The Oertzen family bears two arms holding a ring. The drawing is after an English armorial.
lindenthree||Three linden leaves on joined stalks. After the arms of the von Linden family in Siebmacher's armorial of 1605.
vine||A stock with leaves and no grapes. After the stall plate of a German knight of the Order of the Garter.
nesselblatt3|nesselblatt with three nails (nettle leaf)|The sign of the House of Schauenburg, used in Holstein and Pinneberg. After the Bellenville Armorial from the late 14th century.
wolftrap|fer-de-loup (wolf-iron)|One half of a wolf trap. Known from Swabian families such as Stadion and Stain. After an armorial from the Arlberg.
crampon|crampon (Wolfsangel)|A hook for catching wolves, borne by the Galen family and several German towns. The sign was misused by Nazi units in the 20th century. After the Gelre Armorial from the 14th century.
kettlehook||A hook for hanging the pot over the fire. The Kettler family, later dukes of Courland, bore a red kettle-hook. After a Baltic armorial.
anille|anille with scrolled arms|The iron that carries the upper millstone. Known from the Hatzfeldt and Plessen families. After an armorial from the Arlberg.
plowshare||The cutting iron of the plough. Seen in the arms of many German families. After the Neustift Armorial.
coulter||The knife that cuts the soil in front of the ploughshare. After the arms of the Bissing family in Siebmacher's armorial of 1605.
pruningknife||A curved knife for vines. The Dietrichstein family bears two pruning-knives. After Valvasor's armorial from the 17th century.
cleaver||A broad knife for meat. After an armorial from southern Germany.
tongs||The smith's tool, common in the arms of guilds and burghers. After a tinsmith in the house books of the Nuremberg foundations.
candlestick||A stand for a single candle. After John Bossewell's English textbook of 1572.
tankard||A tankard with a lid and a handle. Modern drawing.
hat|hat with strings|Resembles the hat in the arms of the Windic March. After an armorial from the Arlberg.
mitre||The headdress of bishops and abbots, seen in the arms of Ellwangen among others. After an English armorial.
toweropen||After the arms of the von Niederthor family in the Scheibler Armorial, a German book from the 15th century.
stone||Used in canting arms. After the arms of the Pedrosa family in the Portuguese Livro do Armeiro-Mor of 1509.
pentagramknot|interlaced pentagram|A five-pointed star made of an interlaced band. After the arms of the Degelin von Wangen family in Siebmacher's armorial of 1605.
columbine||After a banner of the Care family.
holly||Used especially in Scotland, by the Irvine family among others.
laurel||The victor's wreath of antiquity; mostly in later arms.
linden|linden tree with roots|A stylised tree with a few large leaves, as was usual in the Middle Ages. After the Bellenville Armorial from the late 14th century.
pine||After the armorial of the brotherhood on the Arlberg.
nesselblatt|nesselblatt of Holstein (nettle leaf)|The sign of the County of Holstein, developed from a serrated shield mount. Entered the arms of the Danish kings with Christian I.
raggedstaff||A badge of the earls of Warwick and, as a saltire, of Burgundy. Drawn after the Arlberg armorial.
armarmour||The armour is of 15th- and 16th-century type. Used both on shields and as a crest.
gauntlet||The glove of a suit of armour. Drawn after Guillim's English treatise.
dagger||After the Zurich Roll of Arms from c. 1340.
caltrop||Thrown out against cavalry, it always has one spike pointing up. Known from the Scottish Drummond family.
cannon|cannon on its carriage|After the Portuguese armorial Livro de Nobreza from the 16th century.
spur|spur with strap|Gilded spurs were the mark of a knight.
trident||After the Wernigerode Armorial from the late 15th century.
triskelion||The arms of the Isle of Man, here after an English armorial of the Tudor period.
barrel|tun (barrel)|Called a tun in English and used in puns on names ending in -ton.
church||Mostly for towns. Drawn after the arms of the town of Krainburg (Kranj) in Valvasor's armorial from the 17th century.
windmill||After the Donaueschingen armorial from the 15th century.
comb||After John Dunstall's arms in an English armorial of the Tudor period.
shears||After the arms of the Zangberg family in the Scheibler Armorial.
cupcovered||The Butler family bore three as a sign of their office as the king's cupbearer.
cushion||Known from the Scottish Randolph family, earls of Moray, who bore three.
knotstafford||The badge of the Stafford family, worn by their retainers.
maunch|maunch (hanging sleeve)|The long sleeve of a lady's dress from the 12th century; known from the Hastings family.
scepter||After the Zurich Roll of Arms from c. 1340.
trumpet||After Ulrich von Richental's chronicle of the Council of Constance.
waterbouget|water-bouget (pair of water bags)|Two leather bags on a pole for carrying water. Known from the Ros and Bourchier families.
flame||Mostly together with other charges, such as a salamander or phoenix.
comet||An Italian form with a straight tail, after the Beneditti family in an armorial from Padua.
increscent||The horns point towards heraldic right (dexter), that is, to the viewer's left.
estoilewavy|estoile (star with wavy rays)|The English estoile, distinguished from the straight-rayed mullet. After the treatise The Accedence of Armorie.
erminespot||The single spot from ermine, the fur of Brittany.
fret||Two batons interlaced through a voided lozenge. Developed from the latticed field.
crossfitchy||Often strewn over the field, as for the Howard family. Drawn after Conrad Grünenberg's armorial.
crosstau||Shaped like the letter T and used by the Order of Saint Anthony.
crosspatonce||Something between the cross pattée and the cross flory.
crosspomelly||A cross with a ball at the end of each arm. After Jérôme de Bara's French treatise.
badger||Called a brock in old English and used in canting arms, for example for the name Brooke.
boarhead||Very common in Scotland, for the Gordon and Campbell families among others.
boarramp||The rampant position is rarer than the passant one.
giraffe|camelopard statant (giraffe)|Called a camelopard in English heraldry because it was thought to be a cross between a camel and a leopard. Very rare.
cat|cat-a-mountain sejant guardant (wildcat)|The wildcat is especially associated with Scotland and the Chattan clan confederation.
dolphinup||The dolphin upright, as if surfacing to breathe.
ewe||Associated with sheep farming and the wool trade.
leopardstat||The real, spotted animal. In medieval heraldry a leopard is instead a walking lion facing the viewer.
monkey||Rare. A chained monkey is known as a supporter and crest of the FitzGerald family.
ostrich||Often shown with a horseshoe in its beak because, according to legend, it could digest iron.
poppinjay|popinjay (parrot)|Common in Scotland, for the Hume and Pepdie families among others, who bore green parrots.
rabbitcouch||Called a coney in old English and used in canting arms.
ramhead||The head seen from the front without the neck; associated with sheep farming.
stagtrip|stag trippant (walking)|The stag walks with one foreleg raised; for deer the position is called trippant, not passant.
whelk||Known from the English Shelley family, who bore three as canting arms.
lionwingedsej||The lion with wings is the sign of Mark the Evangelist. The drawing is English and not the lion of Venice.
cockatricesej||A cock's head on the body of a wyvern.
dragonramp|dragon segreant (rampant)|The four-legged English dragon on its hind legs. The position is called segreant, as for the griffin.
enfield||An Irish mythical creature with a fox's head, a bird's talons and a wolf's body, associated with the O'Kelly family.
pegasuspass||The walking form of the winged horse. Enters heraldry only with the Renaissance.
tyger||A mythical creature with a hooked snout and a lion's body; not like the real tiger.
wyvernramp||The wyvern has only two legs and is otherwise almost always shown sitting.
phoenix|phoenix in flames|The bird that rises again from its own flames. Queen Elizabeth I used it as a badge.
savagehead||The wild man is a legendary figure of the forests, best known as a supporter, for example of the Danish royal arms.
axedouble||A battle-axe with a blade on both sides.
lance||The lance of the knightly tournament. Shakespeare's arms of 1596 have a tilting-spear on a bend.
scimitar||Associated with the wars against the Turks; mostly in later arms.
seax|seax (Essex)|A broad, curved sword with a notch in the back. Three of them were later attributed to the East Saxon kings and are today the arms of Essex.
hawkbell||The round bell from the leg of a hunting falcon.
house||After Jérôme de Bara's French treatise.
capmaintenance||A cap with an ermine brim. Also called a chapeau; it often sits below the crest in the arms of the high nobility.
clarion||An old wind instrument or organ; opinions differ as to which. Known from the Clare and Granville families.
flask||After Jérôme de Bara's French treatise.
fleshpot|flesh-pot (three-legged cauldron)|Cauldrons are especially known from Spain, where they were a sign of the right to raise and feed an army. The drawing is after Guillim's English treatise.
apeclog||A wooden block with a chain that held a tame ape. A badge of William de la Pole, Duke of Suffolk.
fleam|fleam (bloodletting knife)|The knife of physicians and barbers for bloodletting.
hammer||Mostly in canting arms and for crafts and mining.
rainbow|rainbow between clouds|Mostly in later arms and crests.
merman||Mostly used as a supporter. Modern drawing.
crosslatin||A cross with an extended foot; also called the Passion cross. The most widespread Christian symbol, but rarer on shields than the equal-armed cross.
crossmalta||The eight-pointed cross of the Order of Saint John. The sharp points became standard in the 16th century; before that the shape was softer.
crossbottonylatin||The cross bottony with an extended foot.
crosspatteefitchy||A cross pattée whose lowest arm is a spike, so that it can be stuck in the ground.
crosscalvary|cross Calvary (on three steps)|A Latin cross on three steps. Crosses on steps are already seen on Byzantine coins.
crossceltic||The shape of the Irish and Scottish stone crosses. Very rare in medieval arms.
crossorthodox||A cross with three crossbars, the lowest of them slanted. Belongs to the Eastern Church and is rare in Western arms.
crossfourchy|cross fourchy (forked ends)|Each arm ends in a fork.
crossclechy|cross clechy (broad, pointed ends)|The arms widen and end in a point. The basic shape of the Occitan cross.
crosspointed||An equal-armed cross with each arm cut to a point.
crossswallow||Each arm has a V-shaped notch and therefore ends in two points.
crosscalatrava_s||The sign of the Order of Calatrava, drawn after one of the order's banners. The order was founded in Spain in 1158.
crosslorraine||The double cross came from the House of Anjou to Lorraine with Duke René in the 15th century. In 1940 it became the sign of Free France.
crossasturias|cross of Asturias (Victory Cross)|The Victory Cross, Cruz de la Victoria, which King Alfonso III gave to the cathedral of Oviedo in 908. Today it is on the flag and arms of Asturias, from which the drawing is taken.
liondenmark|Danish lion, passant and crowned|One of the three lions in the royal arms of Denmark, known from the late 12th century.
lionnorway|Norwegian lion with crown and axe|The lion of Norway with Saint Olaf's axe. The drawing follows the Norwegian royal arms of the 20th century.
lionengland|English royal lion with crown|The crest of the kings of England, here after the British royal arms. The crown is the later royal crown with arches.
lionbohemiac|Bohemian lion with crown|The lion of Bohemia with a crown and double tail, as drawn in the Czech arms.
lionrampc||A common crowned lion in the French style that does not belong to any particular arms.
eaglepolandc|Polish eagle with crown|The eagle of Poland as drawn in an older style for the Kingdom of Poland 1916-1918. Closed crown.
eaglec||A common crowned eagle after A. C. Fox-Davies' treatise of 1909.
serpentc|serpent glissant with mural crown|A serpent on the ground. The mural crown looks like a city wall with battlements.
crownmural||A crown shaped like a city wall. For the Romans, an honour for the first man over the wall; later placed above the arms of towns.
crownlow|low crown with flowers, German style|After a German armorial in the state library in Munich (Cgm 8030).
crownflat|crown with flat base|An open crown with trefoils and a straight lower edge. Does not belong to any particular arms.
crownpearl||A coronet of rank with balls on its points. The number of balls later showed the rank of nobility.
crownantique||A crown with pointed rays, also called an Eastern crown.
crownrose|crown with large and small flowers|An open crown whose points end in flowers. Does not belong to any particular arms.
crownoak||The oak leaves recall the Roman civic crown, awarded for saving a fellow citizen. The drawing is from London.
crownrays|antique crown with shading|After Jérôme de Bara's French treatise from the 16th century.
crownvallary|crown vallary (palisade crown)|A crown of pointed stakes. For the Romans, an honour for the first man over the enemy's palisade.
crownroyal|royal crown with arches|A crown with arches, used by European kings from the 16th century. Drawn in a later style.
lilynavarre|fleur-de-lis, early French style|The sign of the French king, but also used by many others. After the Armorial de Navarre, a French armorial from the 14th century.
lilybergs|fleur-de-lis, Flemish style|After the Bergshammar Armorial, a Flemish book from the 15th century that is now in Sweden.
lilybeyeren|fleur-de-lis with triangular foot|After the Beyeren Armorial, made in Holland around 1400.
lilytudor|fleur-de-lis, English style|After an English armorial of the Tudor period.
lilygorrevod|fleur-de-lis with twisted tips|After the Gorrevod Armorial from Burgundy and Savoy.
lilybara|fleur-de-lis with bold lines|After Jérôme de Bara's French treatise from the 16th century.
lilyscheibler|tall fleur-de-lis, German style|After the Scheibler Armorial, a German book from the 15th century.
lilyscroll|fleur-de-lis with curled leaves|A richly shaped fleur-de-lis in a late style. Does not belong to any particular arms.
lilyflorence|Florentine fleur-de-lis|A fleur-de-lis with stamens between the petals, as in the arms of the city of Florence.
lilymilan|Florentine fleur-de-lis, ornate|After the Stemmario Trivulziano, an armorial from Milan from the 15th century. The petals are filled with foliage.
eagleswept|eagle with swept wings|Modern drawing in an older style with straight flight feathers. Does not belong to any particular arms.
eagleslim|slender eagle with long wings|Modern drawing in an older style. Does not belong to any particular arms.
eaglefleur|eagle with scale-shaped feathers|Modern drawing with a richly shaped tail. Does not belong to any particular arms.
eaglewide|eagle with broad wings|Modern drawing with horizontal wings; suits wide fields. Does not belong to any particular arms.
eaglezurich|eagle displayed, Swiss style|After the Zurich Roll of Arms, painted in Switzerland around 1340.
eagletirol|eagle displayed, late German style|After Anton Tirol's armorial, a German book from around 1540.
eaglespread|eagle with raised talons|After The Art of Heraldry, a reference work by A. C. Fox-Davies from 1904.
eagle2berry|double-headed eagle with long necks, French style|After the Armorial de Berry, painted in France around 1455.
eagle2rays|double-headed eagle with trefoiled wing-bars|Modern drawing. Trefoiled bars on the wings are known mainly from German eagles. The emperor's own double-headed eagle has haloes.
eagle3||Very rare. After the Codex Manesse, a German song manuscript from the early 14th century. Two of the heads sit on the wings.
eaglestat|eagle standing with wings displayed|After a banner in Banderia Prutenorum, a Polish book of 1448 about the banners of the Teutonic Order. The halo and scroll have been left out.
eaglejohn|eagle of Saint John with halo and scroll|An eagle with a halo is the sign of John the Evangelist. After a banner in Banderia Prutenorum, a Polish book of 1448 about the banners of the Teutonic Order.
eaglerisingj|eagle rising with strong wings|An eagle taking flight, seen from the side. Drawn by Graham Johnston for A. C. Fox-Davies' treatise of 1909.
eaglechild|eagle and child|A badge of the Lathom and Stanley families in England. A legend tells of a child found in an eagle's nest. The drawing is from a book on English trade signs.
eagleheadc||After the Scheibler Armorial, a German book from the 15th century. Couped means that the neck ends in a clean cut.
eagleheadt|eagle's head erased, English style|After an English armorial of the Tudor period.
eaglelegfish|eagle's leg grasping a fish|After Banners, Standards and Badges, drawn after an English manuscript from around 1531.
apple||Mostly in canting arms. After Joseph Foster's English book on medieval arms from 1902.
pear||Warden Abbey in England bore three. After Guillim's treatise.
gardenlily||The garden flower, as opposed to the fleur-de-lis. After Guillim's English treatise.
gillyflower||An old English name for the carnation. Modern drawing.
marigold||After the English treatise The Accedence of Armorie of 1562.
poppy||The seed head of the poppy. After Hermann Bote's Schichtbuch from Brunswick, early 16th century.
wheatear||A single ear; a whole bundle is called a garb. After an English treatise.
broom||Broom is planta genista in Latin and was a badge of the English royal house of Plantagenet.
turnip||Mostly in canting arms. After Guillim's English treatise.
chaplet||Known from the English Greystoke family, who bore three. After a seal of 1301.
oakleaf||Frequent in the arms of both families and towns. After a German armorial.
lindenleaf||Much used in German and Nordic heraldry. Modern drawing.
vineleaf||Used especially in wine-growing areas. Modern drawing.
olive||Belongs especially to southern Europe. The drawing is from an English book on design from 1905.
lynx||The tufted ears set the lynx apart from the other beasts of prey. Modern drawing.
ibex||The ibex is the heraldic beast of Graubünden in Switzerland. Modern drawing.
mouse||Rare, and mostly in canting arms. After a Venetian armorial from around 1555.
hind||The female deer, which has no antlers. Modern drawing.
bisonhead||Known in Poland from the Wieniawa arms, where the head has a ring through its nostrils. Modern drawing.
dove||In heraldry the dove often has a small crest on its head. Modern drawing.
dovevolant||After the armorial of the Arlberg brotherhood in Tyrol from the 14th century.
goose||Often in canting arms. Modern drawing.
heron||The English Heron family bore three as canting arms. Modern drawing.
chough||A crow-like bird with a red beak and red legs. Associated with Cornwall and with Thomas Becket. Modern drawing.
swallow||The Arundell family of Cornwall bore six, a pun on the French word hirondelle. Modern drawing.
feather||Edward the Black Prince bore three on his shield for peace. Modern drawing.
hawklure||The falconer's lure, two wings on a cord. Drawn by Graham Johnston for A. C. Fox-Davies' treatise of 1909.
eel||Mostly in canting arms. After Guillim's English treatise.
crayfish||Frequent in German arms of towns and families. After the book of nature Ortus Sanitatis of 1499.
whale||Drawn with scales and teeth, as people imagined it. After Jérôme de Bara's French treatise.
butterfly||After a French treatise on heraldry.
grasshopper||Known as the badge of Thomas Gresham, who founded the Royal Exchange in London. After Guillim's treatise.
stagbeetle||The beetle's jaws look like antlers. After the book of nature Ortus Sanitatis of 1499.
frog||Three frogs or toads were later attributed to the first Frankish kings. After Conrad Grünenberg's armorial.
crocodile||Only in late heraldry. After Jérôme de Bara's French treatise.
fleece||The sign of the Order of the Golden Fleece, founded in Burgundy in 1430. In England used for the wool trade.
buffalohorns||One of the most common crests in German and Nordic arms, rarer on the shield.
lionhead||Erased means that the neck ends in jagged tufts. Modern drawing.
horsehead||Modern drawing. Does not belong to any particular arms.
doghead||A long-eared hunting dog. Couped means that the neck ends in a clean cut. Modern drawing.
goathead||After the Scheibler Armorial, a German book from the 15th century.
cockhead||Modern drawing. Does not belong to any particular arms.
foxmask||Called a mask when the head is seen from the front without a neck.
elephanthead||Rarely seen from the front; as a crest the head is mostly shown from the side.
stagheadcouped||The head seen from the side. After an English manuscript from around 1531.
horseramp||The white horse is known from Saxony and Hanover, there mostly leaping. Modern drawing.
yale||A mythical beast whose horns can turn in different directions. Badge and supporter of the Beaufort family. Modern drawing.
keythong||A griffin without wings and with rays bursting from its body. Known as a badge of the Butlers, earls of Ormonde.
harpy||A bird with a woman's head from Greek legend. Drawn by John Vinycomb in 1906.
sphinx||Only in late heraldry. The winged Greek form, drawn by John Vinycomb in 1906.
frauenadler||An eagle with the head and body of a woman. Known from the Cirksena family of East Frisia and from the city of Nuremberg.
salamander||It was believed to live in fire. The badge of King Francis I of France.
hydra||A dragon with many heads. After John Bossewell's English treatise of 1572.
dragonhead||After an English manuscript from around 1531.
unicornhead||Modern drawing. Does not belong to any particular arms.
griffinhead||Told from the eagle by its pointed ears. After an English manuscript from around 1531.
cherub||In heraldry a child's head between two wings. Drawn by John Vinycomb in 1906.
moorhead||Known from the kings of Aragon, Sardinia and the bishopric of Freising. Drawn by Graham Johnston.
savage||The hairy wild man of the woods, best known as a supporter. After Jérôme de Bara's French treatise.
armembowed||A bare arm with a clenched fist. Drawn by Graham Johnston for A. C. Fox-Davies' treatise of 1909.
moonface||The full moon is shown with a face and is properly silver.
cloud||After Claude Paradin's French book of devices of 1551.
knotbourchier||The badge of the English Bourchier family, worn by their retainers.
knotbowen||The badge of the Welsh Bowen family. The same shape has been used in the Nordic countries since early times. Modern drawing.
cauldron||After the Scheibler Armorial, a German book from the 15th century.
pitcher||After Vigil Raber's armorial of the Arlberg brotherhood, around 1548.
anvil||The sign of the smith. After a northern Italian armorial from around 1555.
balance||Used by merchants and moneyers and as the sign of justice. After an English pattern book of the Tudor period.
bellows||After Aegidius Tschudi's armorial from Switzerland.
compasses||The tool of the master builder and the carpenter. After a German armorial.
ladder||The della Scala family of Verona bore a ladder as canting arms. The drawing is from the early 15th century.
nail||Often recalls the crucifixion of Christ. After a Venetian armorial from around 1555.
column||The Roman Colonna family bears a column as canting arms.
beacon||Gave warning of enemies. A badge of King Henry V of England. After an English manuscript from around 1531.
pavilion||Known from the Merchant Taylors' Company of London.
gate||Used in canting arms for the English name Yates.
hourglass||Only in late heraldry. After a French book on the Middle Ages.
lute||After a drawing in the Hungarian National Archives.
crozier||The sign of bishops and abbots. After a banner in Banderia Prutenorum, a Polish book of 1448.
baselstaff||The head of a crozier; the sign of the city and bishopric of Basel. Modern drawing.
beehive||Mostly in late heraldry. Modern drawing.
barnacles||A clamp for controlling restless horses. Known from the French Joinville family.
bucket||After an English seal of 1301.
harrow||A farming tool. After John Bossewell's English treatise of 1572.
millstone||The iron in the middle is the millrind, which is also used on its own in heraldry.
sickle||The badge of the English Hungerford family. After an English manuscript from around 1531.
spade||Modern drawing. Does not belong to any particular arms.
breastplate||The part of the armour that covers the chest. After a book of devices of 1699.
halberd||A weapon of the infantry, known especially from Switzerland. Modern drawing.
martel||Used against plate armour in the late Middle Ages. Modern drawing.
falchion||A broad sword with a single edge. After an English cyclopedia of costume.
banner||After a German armorial by Lucas Cranach the Younger of 1565.
gonfalon||Known from the counts of Montfort, Tübingen and Werdenberg. After the Zurich Roll of Arms from around 1340.
fishhook||After an English book on fish in heraldry.
firebrand||A lopped trunk with fire at the top. After Vigil Raber's armorial of the Arlberg brotherhood, around 1548.
padlock||After The Art of Heraldry, a reference work by A. C. Fox-Davies from 1904.
furison||Strikes sparks from flint. The badge of the dukes of Burgundy. After Conrad Grünenberg's armorial.
woolpack||The sign of the wool trade. Drawn by Graham Johnston for A. C. Fox-Davies' treatise of 1909.
batteringram||The English Bertie family bore three. After Guillim's English treatise.
club||Associated with Hercules and the wild man. Modern drawing.
lily_s||After the Dering Roll, an English roll of arms from the 13th century. Clean shape without shading.
rose_s||A five-petalled rose with few lines.
cinquefoil_s|cinquefoil with narrow petals|After Glover's Roll, an English roll of arms from the 13th century.
leopard_k||A walking lion facing the viewer, drawn after the English treatise The Elements of Armories of 1610.
eagle_k||After Jérôme de Bara's French treatise from the 16th century. Does not belong to any particular arms.
eagle2_k||A common double-headed eagle after an English treatise of 1572. The emperor's own has haloes.
martlet_s||After the arms of the Walcott family in an English armorial of the Tudor period.
fish_k||After an English treatise of 1572, with scales and fins.
unicorn_s||After the Bellenville Armorial from the late 14th century.
tower_s||After the Wernigerode Armorial from the late 15th century.
castle3_s|castle with three towers|After the Wernigerode Armorial. A common castle that does not belong to any particular arms.
escallop_s||After the Dering Roll, an English roll of arms from the 13th century.
bell_s||After the arms of the San Clementi family in an Italian armorial.
anchor_s|anchor without stock|After Thomas Jenyn's Book, an English armorial from the 15th century.
ship_s||After the arms of the Earl of Arran in a Scottish armorial.
sun_s||A sun without a face.
sword_k|sword with grooved grip|After Guillim's English treatise from the 17th century.
axe_k||A late medieval battle-axe with a spike.
wheel_k|wheel with studs|After the arms of the Florentine Nasi family, with studs in the rim.
maunch_s||After the Dering Roll, an English roll of arms from the 13th century. Clean shape without folds.
crossflory_s|cross flory, plain form|A slender cross flory with straight arms.
crossbottony_s|cross bottony, plain form|A cross with trefoil ends and straight arms.
crosspatonce_s|cross patonce, plain form|A more slender version with distinct three-part ends.
crosspomelly_s|cross pomelly, plain form|A cross with a ball at the end of each arm.
crossfitchy_s|cross crosslet fitchy, plain form|A cross crosslet with straight arms and a pointed foot.
crosstoulouse_s|Occitan cross|The Occitan cross with twelve balls, known from the counts of Toulouse and today the sign of Occitania.
crosslorraine_b|cross of Lorraine, broad|A sturdy double cross with a short upper arm. The shape is from the naval jack of Free France, 1940-1944, and is therefore modern.
crosslorraine_l|cross of Lorraine with arms of equal length|A double cross with two arms of equal length, equally far from the top and the foot.
crosslorraine_s|cross of Lorraine, slender|A slender double cross with both arms above the middle. The shape is from the flag of Alsace-Lorraine.
crosslorraine_f|cross of Lorraine, Free France|The shape from the flag of Free France, 1940-1944, and therefore modern.`).forEach(([id, lab, hist]) => { const C = H.charges[id]; if (!C) return; add(C.lab, lab || W[C.lab] || C.en[0]); add(C.hist, hist); });

  // Danish name | English name | note on the example
  if (H.examples) lines(`
Danmark|Denmark|The royal arms are known from the late 12th century, and the colours from the Gelre Armorial of c. 1370-86. The number of water-lily leaves varied in the Middle Ages; here are the nine that are standard today.
Dannebrog|Dannebrog|White cross on red. The flag has the official proportions: the cross is 4 parts wide on a height of 28, and it is offset towards the hoist.
Slesvig|Schleswig|The two lions of the duchy, taken from the Danish royal arms. They are known from the middle of the 13th century.
Holsten|Holstein|The nettle leaf of the counts of Schauenburg from the 13th century. It may have developed from a serrated shield border.
Norge|Norway|The lion was given its crown and axe when Eirik Magnusson became king in 1280. The axe is Saint Olaf's. Drawn after the royal arms of the 20th century; the shaft of the axe is actually gold.
Sverige, Tre Kroner|Sweden, Three Crowns|The royal arms since the 14th century.
Folkungaætten|House of Bjälbo (Folkung)|The lion of the Swedish royal house from the 13th century. It is still in the greater coat of arms of Sweden.
Brahe|Brahe|The Scanian noble family to which the astronomer Tycho Brahe belonged.
Ravnebanner|Raven banner|Free reconstruction from mentions in written sources. Its appearance is not known, nor is the shape of the banner. The raven is drawn after a coin from the Viking Age.
England|England|Three leopards, known from Richard the Lionheart's seal in the 1190s.
England 1406-1603|England 1406-1603|France and England quartered, a political claim to the French throne.
Skotland|Scotland|The lion is known from Alexander II's seal in the 1220s, the border of fleurs-de-lis from the middle of the 13th century.
Irland|Ireland|The harp became the arms of Ireland under Henry VIII. The actual strings are silver; here they are the black lines.
Gwynedd (Wales)|Gwynedd (Wales)|The house of Llywelyn the Great. The lions change colour with the quarters.
William Marshal|William Marshal|The knight who ended as regent of England, died 1219.
Warenne|Warenne|The earls of Surrey. One of the oldest coats of arms in England, from the middle of the 12th century.
Hastings|Hastings|The family's maunch, drawn in the clean shape of the 13th century.
Stewart|Stewart|The stewards of Scotland, who became the royal house in 1371. The chequy fess is found on some of the oldest surviving Scottish armorial seals.
Douglas|Douglas|The heart recalls that of Robert the Bruce, which James Douglas carried towards the Holy Land in 1330.
Campbell|Campbell|Scottish clan. The field is divided into eight triangles.
Richard III's vildsvin|Richard III's boar|The king's personal badge, worn by his men. The badge was used without a shield; here it stands on a banner in the colours of the house of York, dark red and blue.
Tudorrosen|Tudor rose|The red rose of Lancaster with the white rose of York in the middle, after the houses were united in 1486. The stamens in the middle are gold. The badge was used without a shield; here it stands on a banner in the Tudor colours, white and green.
Frankrig, ældre|France, ancient|The fleurs-de-lis strewn over the field, before their number was set at three in the late 14th century.
Frankrig, yngre|France, modern|Three fleurs-de-lis, common from the late 14th century.
Geoffroy af Anjou|Geoffrey of Anjou|One of the first known coats of arms. The picture on the tomb plaque in Le Mans dates from about 1160. It shows only half of the shield; six lions is the usual interpretation. The real shield is tall and almond-shaped.
Bretagne|Brittany|Plain ermine from 1316.
Bourgogne, ældre|Burgundy, ancient|The older dukes of Burgundy.
Toulouse|Toulouse|The counts' cross with twelve balls, known from seals from the second half of the 12th century.
Flandern|Flanders|The Flemish lion, borne by the counts since the 1160s.
Luxembourg|Luxembourg|The counts of Luxembourg, later both kings of Bohemia and emperors.
Normandiet|Normandy|The two leopards count as the arms of the duchy and are still used in Normandy.
Aquitanien|Aquitaine|A single gold leopard. It has later often been explained as one of the three in the arms of England.
Dauphiné|Dauphiné|The counts of Albon were called dauphin, and the dolphin is a pun on the name. The land passed to the French crown in 1349, and the heir to the throne took the title.
Auvergne|Auvergne|The red gonfalon of the counts on gold. The fringe is green in some versions.
Bauffremont|Bauffremont|A family from Lorraine and Burgundy. The vair is here in gold and red instead of silver and blue. Pierre de Bauffremont was among the first knights of the Golden Fleece in 1430.
Beaujeu|Beaujeu|The lords of Beaujeu, who gave their name to Beaujolais. The label has five points.
Dreux|Dreux|A branch of the royal house, descended from Robert, a son of Louis VI.
Boulogne|Boulogne|Three red roundels on gold, borne by the counts on the English Channel.
Valois|Valois|The fleurs-de-lis of France with a red bordure for Charles of Valois, a younger son of the king. His son became king in 1328.
Châtillon|Châtillon|One of the great families of Champagne. The pallets are of vair.
Montpensier|Montpensier|The fleurs-de-lis of France with an engrailed red bordure. The same arms were borne by John, Duke of Berry, a brother of Charles V.
Champagne|Champagne|The counts of Champagne. The potent cotises follow the bend on both sides and are still the emblem of the region.
Moÿ|Moÿ|A family from Picardy. The strips of the fretwork pass over and under each other in turn.
Donzy|Donzy|Three gold pine cones. Hervé of Donzy became count of Nevers by marriage around 1200.
Thouars|Thouars|Viscounts in Poitou. Blue fleurs-de-lis on gold, the reverse of the king's colours, with a red canton.
Rochechouart|Rochechouart|Viscounts in the Limousin. The lines of partition are nebuly, like billowing clouds.
Orange|Orange|The bugle-horn of the principality. It is linked to the legendary hero William of Orange, and the house of Nassau later took it over.
Vertus|Vertus|The county came to Gian Galeazzo Visconti of Milan when he married the French king's daughter Isabella in 1360. The serpent of the Visconti stands with the fleurs-de-lis of France.
Rethel|Rethel|A county in the Ardennes. Three gold rake-heads.
Créquy|Créquy|A family from Artois with canting arms: a créquier, a stylised wild plum tree.
Baux|Baux|The lords of Baux in Provence. According to family legend it is the star of Bethlehem, as they claimed descent from the wise man Balthazar.
Aubusson|Aubusson|The family of Pierre d'Aubusson, Grand Master of the Hospitallers, who defended Rhodes against the Ottomans in 1480.
Mathefelon|Mathefelon|Lords in Anjou. Six small shields on the shield.
Pontevès|Pontevès|A family from Provence with canting arms: the bridge plays on pont in the name.
Det Tysk-Romerske Rige|Holy Roman Empire|The double-headed eagle with haloes as the arms of the emperor from 1433. Drawn after the Wernigerode Armorial.
Maximilian 1. som kejser|Maximilian I as emperor|The imperial double-headed eagle with an inescutcheon shared by Austria and Burgundy ancient. Maximilian married Mary of Burgundy in 1477 and called himself emperor from 1508.
Østrig|Austria|The Bindenschild, known from the 13th century. The fess fills a third of the shield.
Bayern (Wittelsbach)|Bavaria (Wittelsbach)|Slanting lozenges in silver and blue, inherited from the counts of Bogen in 1242.
Bøhmen|Bohemia|The white lion with a crown and forked tail, as drawn in the Czech arms.
Brandenburg|Brandenburg|The red eagle of the margraves. The golden trefoiled bars on the wings are left out.
Mecklenburg|Mecklenburg|The bull's head of Werle and Mecklenburg, known from the 13th century.
Pommern|Pomerania|The griffin of the dukes, known from around 1200.
Schlesien|Silesia|The black eagle of the Silesian dukes with a silver crescent and cross, known from the 1220s.
Steiermark|Styria|The fire-breathing panther, known from seals from the 1160s.
Württemberg|Württemberg|Three antlers, known from the 13th century.
Mark|Mark|The county in Westphalia. The chequy fess recurs in the arms of many towns in the area, such as Hamm.
Mainz|Mainz|The wheel of the archbishopric.
Bern|Bern|The canting arms of the city. The bear walks up the bend.
Zürich|Zurich|The city's shield divided per bend, known from the 14th century.
Kastilien og León|Castile and León|One of the earliest quartered coats of arms, from the union of the kingdoms in 1230. The castle for Castile and the lion for León are both canting.
Aragonien|Aragon|Four red pallets on gold.
Navarra|Navarre|The iron fittings of the shield became a golden star and later chains, which also run along the edge. The green gem in the middle is an emerald.
Portugal, ældre|Portugal, ancient|Five small shields in a cross, before the red bordure with castles was added in the middle of the 13th century. The number of roundels varied. The two shields at the sides then pointed in towards the middle.
Santiagoordenen|Order of Santiago|The order of knighthood founded in 1170 to protect pilgrims and fight the Moors.
Kastilien|Castile|The castle is canting, for castillo means castle. Alfonso VIII adopted it in the late 12th century.
León|León|The lion is canting for the kingdom and the city. Alfonso VII is linked with the lion as early as the 12th century. The crown came later.
Galicien|Galicia|The cup appears in armorials from the late 13th century and is often explained as a play on the name. The crosses came later, and today there are seven.
Portugal|Portugal|The five blue shields, quinas, and the red bordure with castles. The bordure was added under Afonso III in the middle of the 13th century, and the shields at the sides were set upright in 1485. The number of castles long varied before it became seven.
Granada|Granada|The Nasrids, the last Muslim royal dynasty of the peninsula. The bend carries the motto of the dynasty: "There is no victor but God". The kingdom fell in 1492.
Alcoraz-korset|Cross of Alcoraz|The cross of Saint George with four Moors' heads was used by the kings of Aragon from the late 13th century. The name comes from a legend about the Battle of Alcoraz in 1096. The heads most often wear only a headband. The same sign later became that of Sardinia.
Barcelona|Barcelona|The arms of the city with the cross of Saint George and the pales of the counts, known since the 14th century. The number of pales has changed over time.
Béarn|Béarn|The viscounty north of the Pyrenees. The two cows with bells are also in the arms of Andorra, because Béarn was united with Foix in 1290.
Andorra|Andorra|The country has had two princes jointly since 1278: the Bishop of Urgell, shown by a mitre and crozier, and the Count of Foix, shown by three pales. Below are the four pales of Catalonia and the cows of Béarn.
Gibraltar|Gibraltar|Granted by Isabella and Ferdinand in 1502. The castle and the key show the town as the key to Spain.
Spanien|Spain|Castile, León, Aragon and Navarre with the pomegranate of Granada in the point at the base. The combination dates from 1868. The present arms of 1981 also have the fleurs-de-lis of the royal house in the middle. The stalk and leaves of the pomegranate are actually green.
Calatravaordenen|Order of Calatrava|The oldest order of knighthood in Castile, founded in 1158. The cross was first black and later became red.
Kristusordenen|Order of Christ|The Portuguese successor to the Templars, founded in 1319. The cross stood on the sails when the Portuguese found the sea route to India.
Haro|Haro|The lords of Biscay. The black wolves are canting, for lobo means wolf and Lope was the traditional first name of the family. The wolves often carry a lamb in their jaws; it is left out here.
Alba (Álvarez de Toledo)|Alba (Álvarez de Toledo)|The family of the dukes of Alba. The third duke led the army of Spain in the Netherlands from 1567. The shield actually has fifteen checks; the number here follows the pattern of the program.
Medici|Medici|The banking family of Florence. The blue ball with the fleurs-de-lis of France is said to have been granted by Louis XI in 1465. Before that, the number of balls varied.
Barberini|Barberini|The family of Pope Urban VIII. The bees are seen all over Rome from the 17th century.
Venedig|Venice|The winged lion of Saint Mark the Evangelist, the sign of the republic since the Middle Ages. The book wishes Mark peace. The lion is also seen from the front with its wings around it, and with a sword, and the field is blue or red.
Polen|Poland|The white eagle, the royal arms since 1295. Drawn in an older style for the Kingdom of Poland 1916-1918.
Strzemię|Strzemię|A Polish coat of arms shared by many families.
Ungarn (Árpád)|Hungary (Árpád)|The stripes of the Árpád kings, known from 1202.
Jerusalem|Jerusalem|The classic example of arms that break the rule of tincture: gold on silver.
Tempelherrerne|Knights Templar|The order's war banner, Beauséant, black over white. The proportion of black varies in the sources; here it is about a third.
Den Tyske Orden|Teutonic Order|Black cross on white, later used by Prussia.
Genova|Genoa|Saint George's red cross on white, the banner and arms of the city-state.
Firenze|Florence|The city's fleur-de-lis with stamens. The colours are said to have been swapped in the middle of the 13th century, when the Guelphs took power; before that the lily was white on red.
Siena|Siena|The city's Balzana, white over black, known from the 14th century. The explanations of the colours are legends.
Savoyen|Savoy|The white cross on red of the counts, later dukes. The family became kings of Italy in 1861.
Montferrat|Montferrat|The marquises, whose family also included Conrad, who was elected king of Jerusalem and killed in 1192.
Sicilien under Hohenstauferne|Sicily under the Hohenstaufen|The black eagle of the imperial house on silver became the sign of the Kingdom of Sicily. It is especially associated with King Manfred, who fell in 1266.
Anjou-Napoli|Anjou-Naples|Charles of Anjou bore the fleurs-de-lis of France with a red label because he was a younger son of a king. He became king of Sicily in 1266. The label often has four or five points; here there are three.
Della Scala|Della Scala|The lords of Verona in the 13th and 14th centuries. The ladder is a canting charge: scala means ladder or stairs.
Este|Este|Lords and later dukes of Ferrara and Modena. The white eagle is the family's old arms, before more quarters were added.
Gonzaga, ældre|Gonzaga, ancient|The family's first arms, used from 1328, when it took power in Mantua, until 1394. Later they became part of larger arms with four eagles.
Colonna|Colonna|A Roman noble family with canting arms: colonna means column. The base and capital of the column are actually gold.
Della Rovere|Della Rovere|The family of Popes Sixtus IV and Julius II. Rovere means oak. In their arms the branches are interlaced in a saltire; here the tree is drawn freely.
Chigi|Chigi|A banking family from Siena, to which Pope Alexander VII belonged. The star has six or eight points in the sources.
Milano (Visconti)|Milan (Visconti)|The serpent of the Visconti together with the eagle of the Empire, which was added when Gian Galeazzo Visconti became duke of Milan in 1395.
Perugia|Perugia|The white griffin of the city. It also stands in 13th-century bronze on the town hall, the Palazzo dei Priori.
Hauteville|Hauteville|The Norman family that conquered southern Italy and became kings of Sicily in 1130. The arms are attributed to the family in later sources.
Orsini|Orsini|One of the most powerful families of Rome and rivals of the Colonna. The eel on the golden bar, anguilla in Italian, alludes to the county of Anguillara.
Grimaldi|Grimaldi|The family from Genoa that took the castle of Monaco in 1297 and still reigns there as princes.
Doria|Doria|One of the leading families of Genoa. Admiral Andrea Doria was the real ruler of the republic from 1528.
Carrara|Carrara|Lords of Padua in the 14th century, until Venice took the city in 1405. The carriage frame is a canting charge: carro means wagon.
Colleoni|Colleoni|The commander Bartolomeo Colleoni from Bergamo fought for Venice in the 15th century. The arms play on the name, which resembles the Italian word for testicles.
Malaspina, Spino Secco|Malaspina, Spino Secco|The family of Lunigiana divided its lands in 1221. This branch kept the dry thorn; Malaspina means evil thorn.
Malaspina, Spino Fiorito|Malaspina, Spino Fiorito|The other branch after the division of 1221. It put flowers on the thorn to be told apart from Spino Secco.
Boncompagni|Boncompagni|The family of Pope Gregory XIII, who introduced the Gregorian calendar in 1582.
Gubbio|Gubbio|The town in Umbria on the slope of Monte Ingino. The mount has five tops.
Biandrate|Biandrate|Counts in Piedmont. Oberto of Biandrate governed the Kingdom of Thessalonica for a time after the Fourth Crusade.
Pavestolen|The Papacy|The keys of Saint Peter, one of gold and one of silver, below the triple crown of the pope. The keys have been the sign of the popes since the Middle Ages. Vatican City bears the same arms today.
Ungarn, dobbeltkorset|Hungary, the double cross|The double cross is seen on coins of Béla III around 1190 and in a shield on Béla IV's seal before 1241. The green mount below the cross was added later.
Karl Robert af Anjou|Charles Robert of Anjou|King of Hungary 1308-1342. He combined the stripes of the Árpád kings with the French fleurs-de-lis of his own family, showing his descent from both.
Ungarn, rigsvåbnet|Hungary, arms of the kingdom|The stripes and the double cross side by side, known from coins of Vladislaus I in the 1440s. The cross stands on a crown and a green mount with three tops.
János Hunyadi|John Hunyadi|The commander who defeated the Ottomans at Belgrade in 1456. The raven with the gold ring is the family's old arms. In 1453 King Ladislaus V added the red lion with the crown, because Hunyadi had guarded the crown while the king was a child. The black raven on blue breaks the rule of tincture.
Matthias Corvinus|Matthias Corvinus|John Hunyadi's son, king of Hungary 1458-1490 and from 1469 also elected king of Bohemia. The double cross, the Árpád stripes and the lion of Bohemia stand with the family's raven, corvus in Latin, which gave him his byname. He used several versions; in some the raven is in an inescutcheon.
Szapolyai|Zápolya|The magnate family of King John I, who was elected after the defeat by the Ottomans at Mohács in 1526. The wolf rises from a green mount with three tops.
Báthory|Báthory|The family of the princes of Transylvania and of Stephen Báthory, king of Poland 1576-1586. The three wolf's teeth issue from the edge of the shield. A family legend says that they are the teeth of a dragon killed by an ancestor.
Transsylvanien|Transylvania|The arms of the principality, adopted by the Diet in 1659. The eagle stands for the Hungarian nobility, the sun and moon for the Székelys and the seven towers for the towns of the Saxons. The red fess was added later. The eagle rises from the fess.
Székelyerne|The Székelys|The people of eastern Transylvania who guarded the border. The sun and moon became their sign in the arms of the principality in 1659. Older arms showed an armoured arm with a sword on red.
Kroatien|Croatia|The red and white chequers are known from the late 15th century, for example from a painting in Innsbruck from 1495. The number of chequers and the colour of the first one vary.
Dalmatien|Dalmatia|Three crowned leopards' faces. They stood for the whole Kingdom of Croatia and Dalmatia in the Gelre Armorial from the late 14th century.
Serbien|Serbia|The white double-headed eagle is associated with the Nemanjić dynasty and Despot Stefan Lazarević. Richental's chronicle of the Council of Constance shows it in gold.
Palaiologos|Palaiologos|The last imperial dynasty of Byzantium. The four signs are read as firesteels or as the Greek letter B. The firesteels here are drawn after a German armorial.
Moldavien|Moldavia|The head of an aurochs with star, sun and moon. The colours vary in the sources; here they follow the prince's banner from the late 15th century, with gold on red.
Halytj-Volhynien|Galicia-Volhynia|The golden lion of Ruthenia. A lion is seen on the seal of King Yurii from the early 14th century; the colours are known from later armorials.
Leliwa|Leliwa|A Polish coat of arms known from a seal of 1324 and shared by many families, including Tarnowski.
Topór|Topór|One of the oldest Polish coats of arms, known from a seal of 1282. Topór means axe. The handle is sometimes gold.
Johanniterne|Knights Hospitaller|The white cross on red of the Hospitallers. In 1259 the pope allowed the knights to wear it on their surcoats in war. The order exists today as the Order of Malta.
Lazarusordenen|Order of Saint Lazarus|The order for knights with leprosy in Jerusalem. The green cross is mentioned in a rule of the order from 1314.
Cypern (Lusignan)|Cyprus (Lusignan)|The Lusignan family bought Cyprus in 1192 and ruled the island until 1489. The stripes are the family's old arms, and the red lion was added later.
Det armenske Kilikien|Armenian Cilicia|The Christian kingdom in what is now southern Turkey, an ally of the crusaders, which lasted until 1375. The lion is also seen with a crown.
Courtenay (Edessa)|Courtenay (Edessa)|The Courtenay family were the last counts of Edessa. The county fell around 1150, before the arms are known, so this is the shield of the later family.
Ibelin|Ibelin|One of the most powerful families in Jerusalem and on Cyprus. Joinville describes the shield of John of Ibelin, count of Jaffa, on the Seventh Crusade in 1249.
Brienne|Brienne|The family of John of Brienne, king of Jerusalem 1210-1225 and later emperor in Constantinople. The arms are the family's; what John himself bore is not certain.
Achaia (Villehardouin)|Achaea (Villehardouin)|The princes of Achaea in the Peloponnese, one of the states founded after the Fourth Crusade in 1204. The sources describe the ends of the cross as more curled than here.`).forEach(([da, en, note]) => { const e = H.examples.find(x => x.design.name === da); if (!e) return; add(da, en); add(e.note, note); });
})();
