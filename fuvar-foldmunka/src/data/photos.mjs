// A galéria fotói. Sorrend = megjelenési sorrend (a legerősebb képek elöl).
//   no:      az eredeti sorszám (az árajánlat és a megrendelés ezekre a számokra hivatkozik)
//            40–42: az ügyfél Facebook-oldaláról átvett képek
//            43–55: az ügyfél 2026. december 29-én küldött földmunkás képei
//   cat:     foldmunka | fuvarozas | daruzas | bontas
//   file:    fájlnév kiterjesztés nélkül – public/kepek/munkak/<file>.webp (1800 px); a kisebb
//            változatokat a tools/make-images.mjs készíti a w420 … w1200 almappákba
//   portrait: álló kép (1350×1800), egyébként fekvő (1800×1350)
//   person:  felismerhető személy látszik rajta – csak hozzájárulással tehető közzé
//            (lásd site.config.mjs → photos.personPhotosAllowed)

import { site } from '../../site.config.mjs';

export const categories = {
  foldmunka: 'Földmunka',
  fuvarozas: 'Fuvarozás',
  daruzas: 'Daruzás és rakodás',
  bontas: 'Bontás',
};

export const photos = [
  { no: 34, cat: 'foldmunka', file: 'geppark-a-munkateruleten', title: 'Gépparkunk a munkaterületen', alt: 'Minikotró, Bobcat rakodógép és darus-billencs teherautó együtt egy munkaterületen' },
  { no: 2, cat: 'fuvarozas', file: 'omlesztett-anyag-szallitasa-billencs-teherautoval', title: 'Ömlesztett anyag szállítása', alt: 'Billencs teherautó ömlesztett anyagot borít le a munkaterületen' },
  { no: 7, cat: 'daruzas', file: 'raklapos-epitoanyag-darus-rakodasa', title: 'Raklapos építőanyag mozgatása', alt: 'Darus teherautó raklapos építőanyagot rakodik egy épülő ház mellett' },
  { no: 40, cat: 'bontas', file: 'bontokalapacs-minikotron', title: 'Bontókalapács a minikotrón', alt: 'Kubota minikotró a gémjére szerelt bontókalapáccsal egy ház udvarán' },
  { no: 36, cat: 'foldmunka', file: 'foldmunka-minikotroval-epulet-mellett', title: 'Földmunka az épület mellett', alt: 'Minikotró földet emel ki egy családi ház mellett' },
  { no: 33, cat: 'fuvarozas', file: 'minikotro-a-billencs-teherauto-platojan', title: 'Minikotró a billencs platóján', alt: 'Minikotró a darus-billencs teherautó platóján, szállításra készen' },
  { no: 35, cat: 'daruzas', file: 'anyagmozgatas-bobcat-rakodogeppel', title: 'Anyagmozgatás rakodógéppel', alt: 'Bobcat rakodógép földet emel egy földkupac mellett' },
  { no: 31, cat: 'daruzas', file: 'fold-rakodasa-teherautora-minikotroval', title: 'Föld rakodása teherautóra', alt: 'Minikotró földet rak a billencs teherautó platójára' },
  { no: 1, cat: 'fuvarozas', file: 'anyagurites-billencs-teherautoval', title: 'Anyagürítés billencs teherautóval', alt: 'Billencs teherautó felemelt platóval üríti a rakományát' },
  { no: 30, cat: 'foldmunka', file: 'minikotro-kerti-munkateruleten', title: 'Minikotró a kerti munkaterületen', alt: 'Minikotró dolgozik egy térkővel burkolt udvar szélén' },
  { no: 18, cat: 'fuvarozas', file: 'epitoanyag-szallitasa-darus-teherautoval', title: 'Építőanyag a platón', alt: 'Raklapos építőanyaggal megrakott darus teherautó' },
  { no: 44, cat: 'foldmunka', file: 'kiasott-medence-helye', title: 'Kiásott medence helye', alt: 'Kiásott, egyenletes aljú medencegödör egy családi ház kertjében' },
  { no: 54, cat: 'foldmunka', file: 'zuzottko-leboritasa-szorgalmi-uthoz', title: 'Zúzottkő leborítása szorgalmi úthoz', alt: 'Billencs teherautó zúzottkövet borít le egy épülő szorgalmi úthoz, mellette minikotró' },
  { no: 50, cat: 'foldmunka', file: 'fold-kupacba-rendezese-minikotroval', title: 'Föld kupacba rendezése', alt: 'Kubota minikotró a kitermelt földből rendezett kupac oldalán' },
  { no: 51, cat: 'foldmunka', file: 'szorgalmi-ut-epitese-epulo-hazakhoz', title: 'Szorgalmi út épülő házakhoz', alt: 'Zúzottkővel leterített szorgalmi út épülő téglaházak között' },
  { no: 45, cat: 'foldmunka', file: 'medenceasas-minikotroval', title: 'Medenceásás minikotróval', alt: 'Kubota minikotró medence gödrét ássa ki egy kertben', portrait: true },
  { no: 47, cat: 'foldmunka', file: 'zuzottko-elteritese-minikotroval', title: 'Zúzottkő elterítése', alt: 'Kubota minikotró zúzottkövet terít el egy füves telken' },
  { no: 17, cat: 'daruzas', file: 'daruzas-epitkezesen', title: 'Daruzás építkezésen', alt: 'Darus teherautó rakományt emel le egy építkezésen' },
  { no: 21, cat: 'fuvarozas', file: 'megrakott-billencs-teherauto', title: 'Megrakott billencs teherautó', alt: 'Kővel megrakott billencs teherautó a munkaterületen' },
  { no: 22, cat: 'daruzas', file: 'darus-rakodas-a-helyszinen', title: 'Darus rakodás a helyszínen', alt: 'Darus-billencs teherautó markolóval faanyagot rakodik' },
  { no: 15, cat: 'foldmunka', file: 'foldmunka-a-kertben-minikotroval', title: 'Földmunka a kertben', alt: 'Kubota minikotró földmunkát végez egy kertben' },
  { no: 13, cat: 'daruzas', file: 'bobcat-es-billencs-teherauto-rakodas', title: 'Bobcat és billencs együtt dolgozik', alt: 'Bobcat rakodógép földet rak a billencs teherautóra' },
  { no: 38, cat: 'fuvarozas', file: 'zsaluzoanyag-szallitasa', title: 'Zsaluzóanyag szállítása', alt: 'Zsaluzóanyaggal megrakott darus teherautó' },
  { no: 46, cat: 'foldmunka', file: 'medence-munkagodor-kiemelese', title: 'Medence munkagödrének kiemelése', alt: 'Minikotró dolgozik egy medence munkagödrében, kitermelt földkupacok között', person: true },
  { no: 53, cat: 'foldmunka', file: 'szorgalmi-ut-tomoritese-hengerrel', title: 'Szorgalmi út tömörítése', alt: 'Kézi vezetésű henger és darus teherautó egy frissen épített szorgalmi út mellett' },
  { no: 48, cat: 'foldmunka', file: 'nagyobb-terulet-elokeszitese', title: 'Nagyobb terület előkészítése', alt: 'Humuszolt, elegyengetett terület minikotróval és darus-billencs teherautóval' },
  { no: 52, cat: 'foldmunka', file: 'elkeszult-szorgalmi-ut', title: 'Elkészült szorgalmi út', alt: 'Frissen elkészült, zúzottköves szorgalmi út egy építkezés mellett' },
  { no: 26, cat: 'foldmunka', file: 'tereprendezes-nagyobb-teruleten', title: 'Tereprendezés nagyobb területen', alt: 'Elegyengetett, tereprendezett nagyobb terület' },
  { no: 37, cat: 'daruzas', file: 'balak-rakodasa-bobcat-rakodogeppel', title: 'Bálák rakodása', alt: 'Bobcat rakodógép körbálákat rak teherautóra' },
  { no: 16, cat: 'fuvarozas', file: 'darus-billencs-teherauto-az-anyagtelepen', title: 'Darus-billencs az anyagtelepen', alt: 'Betonhálóval megrakott darus-billencs teherautó az építőanyag-telepen' },
  { no: 23, cat: 'foldmunka', file: 'foldmunka-szuk-helyen-minikotroval', title: 'Földmunka szűk helyen', alt: 'Minikotró dolgozik egy épület belsejében, szűk helyen' },
  { no: 6, cat: 'daruzas', file: 'rakodas-markolokanallal', title: 'Rakodás markolókanállal', alt: 'Darus teherautó markolókanállal köveket rakodik egy kertben' },
  { no: 3, cat: 'fuvarozas', file: 'kisebb-fuvar-billencs-kisteherautoval', title: 'Kisebb fuvar, billencs autóval', alt: 'Billencs kisteherautó ömlesztett anyagot borít le egy udvarban' },
  { no: 55, cat: 'foldmunka', file: 'szorgalmi-ut-epitese-billencs-teherautoval', title: 'Szorgalmi út építése', alt: 'Billencs teherautó zúzottkövet terít egy szorgalmi út építésénél' },
  { no: 43, cat: 'foldmunka', file: 'medence-foldmunkaja-minikotroval', title: 'Medence földmunkája', alt: 'Kubota minikotró egy kiásott medencegödör szélén, őszi kertben' },
  { no: 49, cat: 'foldmunka', file: 'szorgalmi-ut-alapja-a-munkateruleten', title: 'Szorgalmi út a munkaterületen', alt: 'Darus-billencs teherautó a munkaterületen átvezető zúzottköves szorgalmi úton' },
  { no: 28, cat: 'foldmunka', file: 'teruletrendezes-munkagepekkel', title: 'Területrendezés munkagépekkel', alt: 'Minikotró és Bobcat rakodógép területrendezés közben' },
  { no: 29, cat: 'daruzas', file: 'agak-es-novenyi-anyag-rakodasa', title: 'Ágak és növényi anyag rakodása', alt: 'Ágakkal megrakott darus teherautó' },
  { no: 10, cat: 'fuvarozas', file: 'anyaglerakas-a-helyszinen', title: 'Anyaglerakás a helyszínen', alt: 'Billencs kisteherautó ömlesztett anyagot borít le egy ház udvarán' },
  { no: 25, cat: 'foldmunka', file: 'udvari-foldmunka', title: 'Udvari földmunka', alt: 'Minikotró földmunkát végez egy udvarban' },
  { no: 32, cat: 'daruzas', file: 'bontott-anyag-rakodasa', title: 'Bontott anyag rakodása', alt: 'Bobcat rakodógép bontott kőanyagot rakodik' },
  { no: 12, cat: 'fuvarozas', file: 'minikotro-szallitasa-kisteherautoval', title: 'Minikotró szállítása', alt: 'Minikotró a billencs kisteherautó platóján' },
  { no: 27, cat: 'foldmunka', file: 'gyokerek-es-novenyi-maradvanyok-rendezese', title: 'Gyökerek és növényi maradványok rendezése', alt: 'Bobcat rakodógép gyökereket és növényi maradványokat gyűjt össze' },
  { no: 20, cat: 'daruzas', file: 'novenyi-anyag-rakodasa-daruval', title: 'Növényi anyag rakodása', alt: 'Darus teherautó növényi anyagot emel a platóra' },
  { no: 42, cat: 'bontas', file: 'minikotro-bontokalapaccsal', title: 'Minikotró bontókalapáccsal', alt: 'Kubota minikotró teljes egészében, a gémjén bontókalapáccsal', portrait: true },
  { no: 41, cat: 'bontas', file: 'bontokalapacs-kozelrol', title: 'A bontókalapács közelről', alt: 'Bontókalapács a minikotró gémjén, közelről', portrait: true },
  { no: 39, cat: 'fuvarozas', file: 'zsaluzoelemek-fuvarozasa', title: 'Zsaluzóelemek fuvarozása', alt: 'Zsaluzóelemekkel megrakott darus teherautó', portrait: true },
  { no: 4, cat: 'foldmunka', file: 'minikotro-epulet-mellett', title: 'Minikotró épület mellett', alt: 'Minikotró dolgozik egy régi épület mellett' },
  { no: 9, cat: 'fuvarozas', file: 'raklapos-aru-szallitasa', title: 'Raklapos áru szállítása', alt: 'Raklapos építőanyaggal megrakott darus teherautó', portrait: true },
  { no: 11, cat: 'foldmunka', file: 'bontasi-munkaterulet-rendezese', title: 'Bontási munkaterület rendezése', alt: 'Minikotró bontási törmeléket rendez egy régi épület mellett' },
  { no: 24, cat: 'foldmunka', file: 'arokasas-szuk-bejaronal', title: 'Árok kialakítása szűk bejárónál', alt: 'Minikotró árkot ás egy ház fala mellett, szűk bejárónál', portrait: true },
  { no: 14, cat: 'foldmunka', file: 'arokasas-minikotroval', title: 'Árokásás minikotróval', alt: 'Minikotró árkot ás egy kertben', portrait: true, person: true },
  { no: 5, cat: 'fuvarozas', file: 'billencs-fuvar-a-munkateruletre', title: 'Billencs fuvar a munkaterületre', alt: 'Billencs kisteherautóról leborított anyag elterítése', portrait: true, person: true },
  { no: 8, cat: 'daruzas', file: 'faanyag-rakodasa-daruval', title: 'Faanyag rakodása daruval', alt: 'Darus teherautó faanyagot emel le a platóról', portrait: true, person: true },
  { no: 19, cat: 'foldmunka', file: 'foldkiemeles-epulet-mellett', title: 'Földkiemelés épület mellett', alt: 'Minikotró földet emel ki egy ház mellett', portrait: true, person: true },
];

/** Kikerülhet-e a fotó? Személyt mutató kép csak engedéllyel. */
export const isPublishable = (p) => !p.person || site.photos.personPhotosAllowed.includes(p.no);

export const photoByNo = (no) => photos.find((p) => p.no === no);
