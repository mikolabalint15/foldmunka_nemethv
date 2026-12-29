// A négy szolgáltatás: a kezdőlap kártyái és a négy aloldal ebből készül.
// A kártyákon (cardPhoto) a gépnek teljes egészében látszania kell: a képkivágást a
// src/styles/03-components.css „.svc--<id>” szabályai állítják be fotónként.
// A „Bontási munkák” szövege az ügyfél 2026. december 21-i Facebook-bejegyzését követi.
// A kulcsszavak az árajánlat 4.6 pontjának javaslatát követik (földmunka, fuvarozás,
// daruzás csoport). A „Ha Ön vállalja” csoport tételei (homok-, sóder-, termőföld-
// szállítás, gépszállítás) SZÁNDÉKOSAN nincsenek benne: csak az ügyfél megerősítése
// után kerülhetnek fel.
// A sitt elszállítását az ügyfél megerősítette, de csak „törmelék” néven szerepelhet:
// a „hulladék” szót NE használd, amíg nincs meg hozzá az engedélye.

export const services = [
  {
    id: 'foldmunka',
    slug: 'gepi-foldmunka',
    picto: 'kotro',
    name: 'Gépi földmunka',
    // Kezdőlap-kártya
    cardText: 'Árokásás, medenceásás, földkiemelés, tereprendezés és szorgalmi út építése minikotróval és rakodógéppel. Kompakt gépeinkkel a szűkebb helyeken is dolgozunk.',
    tags: ['Árokásás', 'Medenceásás', 'Szorgalmi út'],
    cardPhoto: 36,
    // Aloldal
    title: 'Gépi földmunka, árokásás – Tapolca | Németh Viktor E.V.',
    description: 'Árokásás, alapásás, medenceásás, tereprendezés és szorgalmi út építése minikotróval és Bobcat rakodógéppel Tapolcán, Keszthelyen és környékén.',
    h1: 'Gépi földmunka',
    h1Accent: 'Tapolcán és környékén',
    lead: 'Árokásás, alapásás, medenceásás, tereprendezés és szorgalmi út építése minikotróval és Bobcat rakodógéppel. A kisebb kerti munkáktól az építkezések előkészítéséig.',
    heroPhoto: 30,
    offerTitle: 'Milyen földmunkát vállalunk?',
    offers: [
      { name: 'Árokásás', text: 'Árkok kiásása minikotróval vezetékekhez, vízelvezetéshez vagy alapokhoz, előre egyeztetett méretben.' },
      { name: 'Alapásás', text: 'Alapok kiemelése családi házakhoz, melléképületekhez és kerítésekhez.' },
      { name: 'Medenceásás', text: 'Medence helyének kiásása és a munkagödör aljának elegyengetése, előre egyeztetett méretben.' },
      { name: 'Földkiemelés', text: 'Föld kitermelése és mozgatása. A kitermelt anyagot saját rakodógépünkkel teherautóra rakjuk.' },
      { name: 'Tereprendezés', text: 'Udvarok és telkek egyengetése, a terület előkészítése építkezés vagy kertépítés előtt.' },
      { name: 'Szorgalmi út építése', text: 'Zúzottköves út kialakítása építkezésekhez és telkekhez: az anyag odaszállítása, elterítése és tömörítése.' },
      { name: 'Föld kupacba rendezése', text: 'A kitermelt föld összegyűjtése és rendezett kupacba rakása, hogy ne legyen útban a további munkánál.' },
      { name: 'Minikotrós munka szűk helyen', text: 'Az 1,5 tonnás minikotró keskeny bejárón, szűk udvarban, akár épületen belül is dolgozik.' },
      { name: 'Bobcatos munka', text: 'Rakodás, anyagterítés és területrendezés Bobcat 753 rakodógéppel; gyökerek és növényi maradványok összegyűjtése.' },
    ],
    machines: ['kubota-kx101', 'kubota-kx36', 'bobcat-753'],
    machinesText: 'Két minikotró és egy kompakt rakodógép: a munka méretéhez és a hely szűkösségéhez választunk gépet.',
    galleryTitle: 'Földmunkáink képekben',
    faq: [
      { q: 'Szűk udvarba, keskeny bejárón is be tudnak állni?', a: 'Igen. Az 1,5 tonnás Kubota KX36-3 minikotró a szűkebb helyekre készült. Ajánlatkéréskor kérjük, adja meg a bejárat szélességét, így biztosan a megfelelő géppel érkezünk.' },
      { q: 'Mit érdemes előkészíteni az ajánlatkéréshez?', a: 'A helyszín címét, a feladat rövid leírását, a mozgatandó föld hozzávetőleges mennyiségét és a tervezett időpontot. Néhány helyszíni fotó sokat segít.' },
      { q: 'Mely településeken vállalnak földmunkát?', a: 'Tapolcai székhellyel Veszprém, Zala és Somogy megyében dolgozunk. Előzetes egyeztetéssel, egyedi díjszabás mellett más helyszíneken is vállalunk munkát.' },
    ],
  },
  {
    id: 'fuvarozas',
    slug: 'fuvarozas',
    picto: 'billencs',
    name: 'Fuvarozás',
    cardText: 'Építőanyag, ömlesztett áru és törmelék szállítása billencs járművekkel: kisebb fuvarok 1,5 tonnáig, nagyobbak akár 7 tonnáig.',
    tags: ['Billencs fuvar', 'Építőanyag', 'Törmelék'],
    cardPhoto: 2,
    title: 'Fuvarozás, billencs fuvar – Tapolca | Németh Viktor E.V.',
    description: 'Építőanyag, ömlesztett áru és törmelék szállítása billencs teherautóval 7 tonnáig, kisebb fuvarok 1,5 tonnáig. Tapolca, Keszthely, Ajka, Veszprém és környéke.',
    h1: 'Fuvarozás és billencs fuvar',
    h1Accent: 'Tapolcán és környékén',
    lead: 'Építőanyag, ömlesztett áru és törmelék szállítása billencs járművekkel, akár 7 tonnáig. A rakományhoz illő autóval érkezünk.',
    heroPhoto: 21,
    offerTitle: 'Milyen fuvart vállalunk?',
    offers: [
      { name: 'Billencs fuvar', text: 'Ömlesztett anyag szállítása és leborítása a megbeszélt helyre.' },
      { name: 'Építőanyag-szállítás', text: 'Raklapos építőanyag, zsaluzóanyag és faanyag szállítása az építkezésre.' },
      { name: 'Törmelékszállítás', text: 'Építési és bontási törmelék elszállítása billencs járművel. A rakodást is vállaljuk.' },
      { name: 'Darus fuvar', text: 'A darus teherautó a rakományt fel is rakja, le is rakja, így a helyszínen nincs szükség külön rakodógépre.' },
      { name: 'Kisebb fuvarok', text: 'Kisebb mennyiségekhez a 3,5 tonnás billencs kisteherautó jár: 1,5 tonnáig szállít.' },
    ],
    machines: ['darus-billencs', 'billencs-kisteherauto'],
    machinesText: 'Két billencs jármű, két méretben: a nagyobb autó darujával a rakodást is megoldjuk.',
    galleryTitle: 'Fuvarjaink képekben',
    faq: [
      { q: 'Mekkora rakományt tudnak elvinni egy fordulóval?', a: 'A darus-billencs teherautó legfeljebb 7 tonna, a billencs kisteherautó legfeljebb 1,5 tonna rakományt szállít.' },
      { q: 'Mit érdemes megadni az ajánlatkéréshez?', a: 'A fel- és lerakodás helyét, az anyag fajtáját és hozzávetőleges mennyiségét, valamint a kért időpontot. Ha a lerakodás helye nehezen megközelíthető, kérjük, ezt is jelezze.' },
      { q: 'Mely településekre vállalnak fuvart?', a: 'Tapolcai székhellyel Veszprém, Zala és Somogy megyében fuvarozunk. Előzetes egyeztetéssel, egyedi díjszabás mellett más helyszínekre is vállalunk fuvart.' },
    ],
  },
  {
    id: 'daruzas',
    slug: 'daruzas-es-rakodas',
    picto: 'darus',
    name: 'Daruzás és rakodás',
    cardText: 'Szállítás és helyszíni anyagmozgatás darus teherautóval és rakodógéppel: raklapos áru, építőanyag, faanyag.',
    tags: ['Darus rakodás', 'Anyagmozgatás', 'Raklapos áru'],
    cardPhoto: 17,
    title: 'Daruzás, darus rakodás – Tapolca | Németh Viktor E.V.',
    description: 'Darus teherautó és rakodógép helyszíni anyagmozgatáshoz: raklapos áru, építőanyag és faanyag rakodása Tapolcán, Veszprém, Zala és Somogy megyében.',
    h1: 'Daruzás és darus rakodás',
    h1Accent: 'Tapolcán és környékén',
    lead: 'Helyszíni anyagmozgatás darus teherautóval és rakodógéppel: raklapos áru, építőanyag és faanyag rakodása, a feladathoz igazodva.',
    heroPhoto: 22,
    offerTitle: 'Milyen rakodást vállalunk?',
    offers: [
      { name: 'Darus rakodás', text: 'Raklapos áru és építőanyag fel- és lerakása a teherautó saját darujával.' },
      { name: 'Anyagmozgatás a helyszínen', text: 'Építőanyag mozgatása és lerakása az építkezésen, a megbeszélt helyre.' },
      { name: 'Rakodás markolókanállal', text: 'Darabos és ömlesztett anyag – kő, faanyag, ágak – rakodása markolóval.' },
      { name: 'Rakodás rakodógéppel', text: 'Föld, bontott anyag és bálák rakodása teherautóra Bobcat 753 rakodógéppel.' },
    ],
    machines: ['darus-billencs', 'bobcat-753'],
    machinesText: 'A darus teherautó a szállítást és a rakodást egyben oldja meg, a kompakt rakodógép pedig a talajon mozgatja az anyagot.',
    galleryTitle: 'Rakodási munkáink képekben',
    faq: [
      { q: 'A szállítást és a rakodást egyszerre is vállalják?', a: 'Igen. A darus-billencs teherautó a rakományt fel is rakja, el is viszi, és a helyszínen le is rakja – legfeljebb 7 tonnáig.' },
      { q: 'Mit érdemes megadni az ajánlatkéréshez?', a: 'A helyszínt, a mozgatandó anyag fajtáját, mennyiségét és hozzávetőleges súlyát, valamint a kért időpontot. Néhány fotó a helyszínről segít felmérni, hogyan fér oda a gép.' },
      { q: 'Mely településeken vállalnak daruzást?', a: 'Tapolcai székhellyel Veszprém, Zala és Somogy megyében dolgozunk. Előzetes egyeztetéssel, egyedi díjszabás mellett más helyszíneken is vállalunk munkát.' },
    ],
  },
  {
    id: 'bontas',
    slug: 'bontas-bontokalapaccsal',
    picto: 'bonto',
    name: 'Bontási munkák',
    cardText: 'Beton, járda, aszfalt és köves felületek feltörése, monolit szerkezetek zúzása, épületek bontása minikotróra szerelt bontókalapáccsal.',
    tags: ['Betontörés', 'Aszfaltbontás', 'Épületbontás'],
    cardPhoto: 42,
    title: 'Bontás bontókalapáccsal – Tapolca | Németh Viktor E.V.',
    description: 'Beton, járda és aszfalt feltörése, monolit szerkezetek zúzása és épületek bontása bontókalapáccsal (törőfejjel) Tapolcán, Keszthelyen, Sümegen és környékén.',
    h1: 'Bontás bontókalapáccsal',
    h1Accent: 'Tapolcán és környékén',
    lead: 'Betonfelületek, járdák és aszfaltos utak felbontása, monolit szerkezetek zúzása és épületek bontása minikotróra szerelt bontókalapáccsal (törőfejjel).',
    heroPhoto: 40,
    offerTitle: 'Milyen bontást vállalunk?',
    offers: [
      { name: 'Beton, járda, aszfalt', text: 'Betonfelületek, járdák és aszfaltos utak felbontása.' },
      { name: 'Monolit szerkezetek', text: 'Egybeöntött betonszerkezetek zúzása.' },
      { name: 'Köves felületek', text: 'Köves felületek felvésése, ahol a kotrókanál már nem boldogul.' },
      { name: 'Épületbontás', text: 'Épületek bontása, előzetes egyeztetés alapján.' },
      { name: 'Egyéb szilárd burkolat', text: 'Minden más szilárd burkolatú felület és tárgy felszámolása.' },
      { name: 'Törmelék elszállítása', text: 'A bontás után keletkezett törmeléket felrakjuk és el is szállítjuk.' },
    ],
    machines: ['kubota-kx101'],
    machinesText: 'A bontókalapácsot (törőfejet) a minikotró gémjére szereljük a kanál helyére.',
    galleryTitle: 'Bontás képekben',
    faq: [
      { q: 'Milyen felületeket tudnak feltörni?', a: 'Betont, járdát, aszfaltot, köves felületet és monolit szerkezetet is. Ha nem biztos benne, hogy a feladat megoldható-e bontókalapáccsal, hívjon minket, vagy küldjön néhány fotót.' },
      { q: 'Mit érdemes megadni az ajánlatkéréshez?', a: 'A helyszínt, a bontandó felület vagy szerkezet anyagát, méretét és hozzávetőleges vastagságát, valamint a kért időpontot. Néhány helyszíni fotó és a bejárat szélessége sokat segít.' },
      { q: 'Mely településeken vállalnak bontást?', a: 'Tapolcai székhellyel Veszprém, Zala és Somogy megyében dolgozunk. Előzetes egyeztetéssel, egyedi díjszabás mellett más helyszíneken is vállalunk munkát.' },
    ],
  },
];

export const serviceById = (id) => services.find((s) => s.id === id);
export const serviceUrl = (s) => `/${s.slug}/`;
