// =========================================================================
// KONFIGURACIJA SKRITEGA ADMIN NAČINA
// Tukaj lahko spremenite privzeto PIN kodo za vstop v Admin način.
// Aktivacija: 3 hitri zaporedni kliki na napis "Libo d.o.o." v nogi strani (v 1,5 s).
// =========================================================================
export const ADMIN_PIN = '1234';
export const STORAGE_KEY = 'infraviva_site_content_v3';

export type IllustrationKey =
  | 'circel'
  | 'circel-oxygen'
  | 'waon'
  | 'custom-cabin'
  | 'heater-mobi'
  | 'ir-emitters'
  | 'himalayan-salt';

export type ProductGroup = 'kabine' | 'mobi' | 'grelci' | 'nadgradnja' | 'dodatki';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  index: string;
  group: ProductGroup;
  navLabel: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  longDescription: string;
  highlights: string[];
  idealFor: string[];
  specs: ProductSpec[];
  image: string;
  imageAlt: string;
  illustrationKey: IllustrationKey;
  featured?: boolean;
}

export interface HeaderCategory {
  id: string;
  label: string;
  group?: ProductGroup;
  directProductId?: string;
  visible?: boolean;
}

export interface SciencePillar {
  id: string;
  index: string;
  metric: string;
  metricUnit: string;
  title: string;
  description: string;
}

export interface HeroPrinciple {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export interface ProcessStep {
  index: string;
  title: string;
  description: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  target: string;
  visible?: boolean;
}

export interface HeaterComponentItem {
  id: string;
  name: string;
  dimensions: string;
  powerW: number;
  mounting: string;
  priceEur?: number;
}

export interface SiteContent {
  adminPin: string;
  seo: {
    title: string;
    description: string;
  };
  brand: {
    name: string;
    motto: string;
    logoImage: string;
    quickPhoneLabel: string;
    quickPhoneHref: string;
  };
  navigation: {
    offerMenuLabel: string;
    offerOverviewLabel: string;
    categories: HeaderCategory[];
    links: NavLinkItem[];
  };
  heaterComponents: HeaterComponentItem[];
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    image: string;
    imageAlt: string;
    principles: HeroPrinciple[];
  };
  circleSection: {
    kicker: string;
    heading: string;
    paragraph1: string;
    paragraph2: string;
    reasonsTitle: string;
    reasons: Array<{ id: string; title: string; description: string }>;
    whereTitle: string;
    whereBody: string;
  };
  productsSection: {
    kicker: string;
    heading: string;
    intro: string;
    ctaLabel: string;
    items: ProductItem[];
  };
  processSteps: ProcessStep[];
  scienceSection: {
    kicker: string;
    heading: string;
    intro: string;
    pillars: SciencePillar[];
  };
  aboutSection: {
    kicker: string;
    heading: string;
    body: string;
    noteTitle: string;
    noteBody: string;
  };
  contact: {
    kicker: string;
    heading: string;
    intro: string;
    company: string;
    address: string;
    person: string;
    phoneDisplay: string;
    phoneHref: string;
    email: string;
    hours: string;
    footerNote: string;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  adminPin: ADMIN_PIN,
  seo: {
    title:
      'Infra kabine INFRA VIVA | INFRA VIVA CIRCEL (patentirana infra kabina brez sten) | MOBI INFRA TERAPEVTSKI GRELCI | VGRADNI INFRA GRELCI | DODATKI ZA INFRA KABINE',
    description:
      'Infra kabine INFRA VIVA, INFRA VIVA CIRCEL (patentirana infra kabina brez sten), INFRA VIVA CIRCEL Oxiterm, INFRA VIVA 1, 2 in Waon, MOBI INFRA TERAPEVTSKI GRELCI 2 v 1, vgradni infra grelci ABC, LavaTech in w IRA za nadgradnjo finskih savn ter dodatki z zidaki Himalaya soli z RGB.',
  },
  brand: {
    name: 'Infra Viva',
    motto: 'INFRA VIVA – PARTNER SONCA',
    logoImage: 'https://infraviva.si/wp-content/uploads/2022/01/logo-infraviva-transparent.png',
    quickPhoneLabel: '040 583 018',
    quickPhoneHref: 'tel:+38640583018',
  },
  navigation: {
    offerMenuLabel: 'Ponudba',
    offerOverviewLabel: 'Pregled vseh programov',
    categories: [
      {
        id: 'cat-kabine',
        label: 'INFRA KABINE INFRA VIVA',
        group: 'kabine',
        visible: true,
      },
      {
        id: 'cat-mobi',
        label: 'MOBI INFRA TERAPEVTSKI GRELCI',
        group: 'mobi',
        visible: true,
      },
      {
        id: 'cat-grelci',
        label: 'INFRA GRELCI',
        group: 'grelci',
        visible: true,
      },
      {
        id: 'cat-nadgradnja',
        label: 'OPREMA IN REŠITVE ZA NADGRADNJO FINSKIH SAVN',
        directProductId: 'nadgradnja-finskih-savn',
        visible: true,
      },
      {
        id: 'cat-dodatki',
        label: 'DODATKI ZA IR KABINE',
        group: 'dodatki',
        visible: true,
      },
    ],
    links: [
      { id: 'nav-znanost', label: 'Zakaj IR toplota', target: '#znanost', visible: true },
      { id: 'nav-onas', label: 'O nas', target: '#o-nas', visible: true },
      { id: 'nav-kontakt', label: 'Kontakt', target: '#kontakt', visible: true },
    ],
  },
  heaterComponents: [
    {
      id: 'hc-abc-350',
      name: 'Medicinski grelec celotnega spektra (ABC) — standardni',
      dimensions: '650 × 180 × 65 mm',
      powerW: 350,
      mounting: 'Vgradni · celotni IR spekter A, B in C za hrbtni del',
    },
    {
      id: 'hc-abc-500',
      name: 'Medicinski grelec celotnega spektra (ABC) — visoki',
      dimensions: '850 × 180 × 65 mm',
      powerW: 500,
      mounting: 'Vgradni · pokriva ledveni, hrbtni in ramenski del',
    },
    {
      id: 'hc-lavatech-300',
      name: 'Keramični grelec LavaTech — kompaktni',
      dimensions: '520 × 175 × 55 mm',
      powerW: 300,
      mounting: 'Vgradni · dolgotrajna, mehka keramična toplota',
    },
    {
      id: 'hc-lavatech-450',
      name: 'Keramični grelec LavaTech — podaljšani',
      dimensions: '760 × 180 × 60 mm',
      powerW: 450,
      mounting: 'Vgradni · za bočne stene, hrbet ali nadgradnjo finske savne',
    },
    {
      id: 'hc-wira-enota',
      name: 'w IRA grelec z vodno filtriranim IR sevanjem (do 7 cm)',
      dimensions: 'Po izvedbi (stenska roka ali stojalo)',
      powerW: 750,
      mounting: 'Individualna vgradnja ali terapevtska postaja po dogovoru',
    },
    {
      id: 'hc-po-meri',
      name: 'Dimenzija po naročilu (nadgradnja finske savne / samogradnja)',
      dimensions: 'Po vaših merah (dolžina po dogovoru)',
      powerW: 400,
      mounting: 'Komplet s svetovanjem glede postavitve in zaščitnih letvic',
    },
  ],
  hero: {
    kicker: '',
    headline: 'INFRA VIVA – PARTNER SONCA',
    subheadline: 'Najboljša infrardeča toplota in svetloba za boljše življenje.',
    primaryCta: 'Preglej ponudbo',
    secondaryCta: 'Pošlji povpraševanje',
    image: '/src/assets/images/hero_infraviva_sanctuary_1797828668310.jpg',
    imageAlt:
      'Minimalistični domači wellness prostor z nizkotemperaturnimi IR sistemi Infra Viva v naravnem hrastu',
    principles: [
      {
        id: 'p1',
        value: '28–38 °C',
        label: 'Termoneutralna cona',
        detail: 'Naravno sproščanje brez obremenitve srca',
      },
      {
        id: 'p2',
        value: 'do 7 cm',
        label: 'Globina w IRA sevanja',
        detail: 'Vodno filtrirano IR sevanje brez pregrevanja kože',
      },
      {
        id: 'p3',
        value: 'CIRCEL',
        label: 'Patentirana kabina brez sten',
        detail: 'Svoboden dih in odprt bivalni prostor doma',
      },
      {
        id: 'p4',
        value: 'ABC · LavaTech',
        label: 'Vgradni grelci za savne',
        detail: 'Zanesljiva nadgradnja finskih savn po meri',
      },
    ],
  },
  circleSection: {
    kicker: 'Patentirana novost · Popolna prostorska svoboda',
    heading: 'INFRA VIVA CIRCLE: Infrardeča kabina brez sten',
    paragraph1:
      'Klasične infrardeče kabine s svojim uniformiranim videzom pogosto težko umestimo v sodoben dom. Zaradi njihove teže in oblike se pogosto sprašujemo, kam jih sploh postaviti – ko enkrat najdejo svoje mesto, pa tam ostanejo za vedno, brez možnosti enostavnega premikanja ali selitve.',
    paragraph2:
      'INFRA VIVA CIRCLE predstavlja nov, univerzalen slog infrardeče kabine, zasnovan za domače, poslovno in wellness okolje. Ohranili in izboljšali smo vse blagodejne učinke klasične infrardeče terapije ter jim dodali popolno prostorsko svobodo.',
    reasonsTitle: 'Zakaj izbrati INFRA VIVA CIRCLE?',
    reasons: [
      {
        id: 'cr-1',
        title: 'Inovativni princip »zračne zavese«',
        description:
          'Odprta, domiselna konstrukcija ustvarja toplotni ovoj, ki vam omogoča popolno uživanje v najboljši infrardeči toploti INFRA VIVA – kjerkoli in kadarkoli.',
      },
      {
        id: 'cr-2',
        title: 'Minimalen prostor in popolna mobilnost',
        description:
          'Kabina zavzame neznatno malo prostora, poleg tega pa jo lahko kadarkoli prestavite v drug prostor ali vzamete s seboj ob selitvi.',
      },
      {
        id: 'cr-3',
        title: 'Estetski dodatek in pripomoček za zdravje',
        description:
          'Namesto masivne škatle dobite sodoben oblikovalski element, ki krasi vaš prostor in vam je vedno pri roki za hitro sprostitev in regeneracijo.',
      },
    ],
    whereTitle: 'Ustvarite svoj wellness kotiček kjerkoli:',
    whereBody:
      'Idealna rešitev za vaš dom, pisarno, masažni in lepotilni salon ali rehabilitacijski in fizioterapevtski center.',
  },
  productsSection: {
    kicker: 'Celoten program Infra Viva · 5 skupin · 10 podstrani',
    heading: 'Izberite svoj program Infra Viva',
    intro:
      'Vsaka skupina in izdelek ima svojo podrobno podstran s prednostmi, značilnostmi izvedbe in neposrednim obrazcem za povpraševanje.',
    ctaLabel: 'Odpri podstran',
    items: [
      {
        id: 'circel-brez-sten',
        index: '01',
        group: 'kabine',
        navLabel: 'INFRA VIVA CIRCEL (infra kabina brez sten)',
        shortTitle: 'INFRA VIVA CIRCEL (brez sten)',
        title: 'INFRA VIVA CIRCEL (infra kabina brez sten)',
        subtitle: 'Infrardeča kabina brez sten s principom »zračne zavese«',
        category: 'INFRA KABINE INFRA VIVA · Patentirana rešitev',
        description:
          'Nov, univerzalen slog infrardeče kabine brez sten za domače, poslovno in wellness okolje. Zavzame minimalno prostora, je popolnoma mobilna in deluje po inovativnem principu »zračne zavese«.',
        longDescription:
          'Klasične infrardeče kabine s svojim uniformiranim videzom pogosto težko umestimo v sodoben dom. Zaradi njihove teže in oblike se pogosto sprašujemo, kam jih sploh postaviti – ko enkrat najdejo svoje mesto, pa tam ostanejo za vedno, brez možnosti enostavnega premikanja ali selitve. INFRA VIVA CIRCLE predstavlja nov, univerzalen slog infrardeče kabine, zasnovan za domače, poslovno in wellness okolje. Ohranili in izboljšali smo vse blagodejne učinke klasične infrardeče terapije ter jim dodali popolno prostorsko svobodo.',
        highlights: [
          'Inovativni princip »zračne zavese« za popoln toplotni ovoj',
          'Minimalen prostor in popolna mobilnost tudi ob selitvi',
          'Estetski oblikovalski dodatek in pripomoček za zdravje',
        ],
        idealFor: [
          'Vaš dom ali pisarno kot sodoben wellness kotiček kjerkoli',
          'Masažne in lepotilne salone',
          'Rehabilitacijske in fizioterapevtske centre',
        ],
        specs: [
          { label: 'Zasnova', value: 'Odprta infrardeča kabina brez sten (zračna zavesa)' },
          { label: 'Mobilnost', value: 'Enostavno prestavljanje in selitev v drug prostor' },
          { label: 'Prostor', value: 'Minimalen tloris, primerno tudi za manjše sobe' },
          { label: 'Delovna cona', value: 'Termoneutralna cona 28–38 °C' },
        ],
        image: '/src/assets/images/product_circel_open_1797829301604.jpg',
        imageAlt:
          'INFRA VIVA CIRCLE — patentirana infrardeča kabina brez sten v svetlem bivalnem prostoru',
        illustrationKey: 'circel',
        featured: true,
      },
      {
        id: 'circel-oxiterm',
        index: '02',
        group: 'kabine',
        navLabel: 'INFRA VIVA CIRCEL Oxiterm',
        shortTitle: 'INFRA VIVA CIRCEL Oxiterm',
        title: 'INFRA VIVA CIRCEL Oxiterm',
        subtitle: 'Za izvajanje inovativnih Ardennovih kur oksitermije s kisikom',
        category: 'INFRA KABINE INFRA VIVA · Oksitermija',
        description:
          'Nadgradnja patentirane kabine CIRCEL s koncentratorjem kisika omogoča izvajanje priznanih Ardennovih kur oksitermije doma. Sočasno IR segrevanje in čistejši kisik podpirata globoko regeneracijo.',
        longDescription:
          'Program INFRA VIVA CIRCEL Oxiterm združuje dve dokazano dopolnilni naravni sili: nežno nizkotemperaturno infrardečo toploto, ki razširi periferne kapilare, ter koncentriran kisik, ki preko pljuč vstopi v bolj prekrvavljen krvni obtok. Kabina je posebej pripravljena za redno, udobno izvajanje Ardennovih kur oksitermije v miru domačega okolja ali specializiranega wellness studia.',
        highlights: [
          'Kombinacija IR toplote in koncentratorja kisika',
          'Prirejeno za redne Ardennove kure oksitermije',
          'Globoka podpora vitalnosti, cirkulaciji in celični obnovi',
        ],
        idealFor: [
          'Dopolnilno podporo pri utrujenosti in padcu vitalnosti',
          'Športnike in aktivne posameznike za hitrejšo regeneracijo',
          'Wellness centre, fizioterapije in zahtevne domače uporabnike',
        ],
        specs: [
          { label: 'Osnova', value: 'Patentirana kabina INFRA VIVA CIRCEL' },
          { label: 'Kisikova enota', value: 'Prilagojeno za koncentrator kisika' },
          { label: 'Metoda', value: 'Ardennova kura oksitermije (O₂ + IR toplota)' },
          { label: 'Temperatura', value: 'Blaga termoneutralna cona brez toplotnega stresa' },
        ],
        image: '/src/assets/images/product_circel_oxygen_1797829303246.jpg',
        imageAlt: 'INFRA VIVA CIRCEL Oxiterm s koncentratorjem kisika za Ardennove kure oksitermije',
        illustrationKey: 'circel-oxygen',
        featured: true,
      },
      {
        id: 'infra-viva-1-2-waon',
        index: '03',
        group: 'kabine',
        navLabel: 'INFRA VIVA 1, 2 in Waon',
        shortTitle: 'INFRA VIVA 1, 2 in Waon',
        title: 'INFRA VIVA 1, 2 in Waon',
        subtitle: 'Enojne in dvojne kabine po meri ter model Waon po japonskem receptu',
        category: 'INFRA KABINE INFRA VIVA · Po meri & Waon',
        description:
          'Preizkušeni kabini INFRA VIVA 1 (enojna) in 2 (dvojna) po meri vašega prostora ter kabina WAON po originalnem japonskem receptu kot nežna podpora srčno-žilnemu sistemu.',
        longDescription:
          'V družini INFRA VIVA 1, 2 in Waon združujemo klasično slovensko mizarsko kakovost s preverjenimi metodami nizkotemperaturnega ogrevanja. Izberete lahko kompaktno enojno kabino Infra Viva 1, prostorno dvojno kabino Infra Viva 2, popolnoma individualno vgradnjo po meri vašega tlorisa ali izvedbo WAON po japonskem receptu (pomirjujoča suha toplota brez temperaturnih šokov, prijazna tudi za srčne bolnike in občutljive uporabnike).',
        highlights: [
          'Modeli Infra Viva 1 (1 oseba), Infra Viva 2 (2 osebi) in izvedbe po meri',
          'Različica Waon po japonskem receptu za nežno podporo srcu in ožilju',
          'Izbrani naravni lesovi, tiha tehnika in možnost dopolnitve z RGB soljo',
        ],
        idealFor: [
          'Posameznike in pare, ki želijo trajno domačo wellness kabino',
          'Uporabnike, ki ne prenašajo visokih temperatur finske savne',
          'Novogradnje, prenove kopalnic, apartmaje in terapevtske studie',
        ],
        specs: [
          { label: 'Modeli', value: 'INFRA VIVA 1, INFRA VIVA 2, po meri in WAON' },
          { label: 'Metoda Waon', value: 'Japonski protokol pomirjujoče suhe toplote' },
          { label: 'Materiali', value: 'Kakovosten naravni les in varna IR tehnologija' },
          { label: 'Izvedba', value: 'Od izmere in svetovanja do strokovne montaže' },
        ],
        image: '/src/assets/images/product_waon_1797829304269.jpg',
        imageAlt: 'INFRA VIVA 1, 2 in Waon kabina v naravnem svetlem lesu',
        illustrationKey: 'waon',
        featured: true,
      },
      {
        id: 'terapevtski-grelec-2v1',
        index: '04',
        group: 'mobi',
        navLabel: 'TERAPEVTSKI GRELEC 2 v 1 (toplota in rdeča svetloba)',
        shortTitle: 'TERAPEVTSKI GRELEC 2 v 1',
        title: 'TERAPEVTSKI GRELEC 2 v 1 (toplota in rdeča svetloba)',
        subtitle: 'Dvojni učinek: izbrani spekter IR toplote in blagodejna rdeča svetloba',
        category: 'MOBI INFRA TERAPEVTSKI GRELCI · 2 v 1',
        description:
          'Napredni prenosni grelec za ciljno segrevanje hrbta, ramen, sklepov in mišic, ki združuje specialno infrardečo toploto z rdečo svetlobo za vsakodnevno olajšanje in hitro regeneracijo.',
        longDescription:
          'TERAPEVTSKI GRELEC 2 v 1 združuje dve močni terapevtski komponenti v eni elegantni mobilni napravi: globinsko infrardečo toploto z izbranim spektrom sevanja ter toplo rdečo svetlobo. Z nastavljivo glavo ga preprosto usmerite na križ, vrat, ramenski obroč, kolena ali preobremenjene mišice — doma ob sedežni garnituri, ob pisalni mizi ali v fizioterapevtski sobi.',
        highlights: [
          'Združuje specialno IR toploto in rdečo svetlobo v enem aparatu',
          'Ciljno delovanje na sklepe, hrbtenico in mišično napetost',
          'Enostavna mobilna postavitev in standardni električni priklop',
        ],
        idealFor: [
          'Lokalno podporo pri bolečih križu, vratu, ramenih in sklepih',
          'Športnike in aktivne posameznike za hitrejšo sprostitev mišic',
          'Uporabnike, ki nimajo prostora za celotno IR kabino',
        ],
        specs: [
          { label: 'Tip', value: 'Prenosni MOBI terapevtski grelec 2 v 1' },
          { label: 'Spekter', value: 'Izbrani IR spekter toplote + rdeča svetloba' },
          { label: 'Uporaba', value: 'Doma, v pisarni ali terapevtskem prostoru' },
          { label: 'Priklop', value: 'Standardna domača vtičnica (230 V)' },
        ],
        image: '/src/assets/images/product_therapeutic_heater_1797828671832.jpg',
        imageAlt: 'MOBI TERAPEVTSKI GRELEC 2 v 1 s specialno IR toploto in rdečo svetlobo',
        illustrationKey: 'heater-mobi',
      },
      {
        id: 'terapevtski-grelec',
        index: '05',
        group: 'mobi',
        navLabel: 'TERAPEVTSKI GRELEC',
        shortTitle: 'TERAPEVTSKI GRELEC',
        title: 'TERAPEVTSKI GRELEC',
        subtitle: 'Kompakten prenosni IR grelec za vsakodnevno lokalno ogrevanje doma',
        category: 'MOBI INFRA TERAPEVTSKI GRELCI · Klasični',
        description:
          'Zanesljiv in enostaven mobilni infrardeči grelec za prijetno, usmerjeno ogrevanje telesa doma. Odlična izbira za hitro sprostitev po napornem dnevu ali hladnih večerih.',
        longDescription:
          'Klasični MOBI TERAPEVTSKI GRELEC ponuja preprosto, tiho in varčno rešitev za lokalno infrardečo toploto povsod v stanovanju. Na stabilnem stojalu ga postavite zraven naslanjača, stola ali postelje ter usmerite blagodejno toploto natančno tja, kjer jo vaše telo najbolj potrebuje — brez nepotrebnega segrevanja celotnega prostora.',
        highlights: [
          'Takojšnja, usmerjena IR toplota brez predgrevanja',
          'Stabilno in lahko prenosljivo stojalo za vsak prostor',
          'Zelo enostavno upravljanje in tiha uporaba doma',
        ],
        idealFor: [
          'Vsakodnevno lokalno ogrevanje hrbta, ramen, rok ali nog',
          'Starejše uporabnike, ki cenijo enostavnost in zanesljivost',
          'Manjša stanovanja, vikende in domače počivalnike',
        ],
        specs: [
          { label: 'Tip', value: 'Prenosni MOBI infrardeči grelec na stojalu' },
          { label: 'Delovanje', value: 'Usmerjeno nizkotemperaturno IR ogrevanje' },
          { label: 'Postavitev', value: 'Ob stolu, kavču, pisalni mizi ali postelji' },
          { label: 'Priklop', value: 'Standardna domača vtičnica (230 V)' },
        ],
        image: '/src/assets/images/product_therapeutic_single_1797858748877.jpg',
        imageAlt: 'MOBI TERAPEVTSKI GRELEC na elegantnem stojalu v svetlem dnevnem prostoru',
        illustrationKey: 'heater-mobi',
      },
      {
        id: 'medicinski-grelci-abc',
        index: '06',
        group: 'grelci',
        navLabel: 'MEDICINSKI GRELCI CELOTNEGA SPEKTRA (ABC)',
        shortTitle: 'Medicinski grelci (ABC)',
        title: 'MEDICINSKI GRELCI CELOTNEGA SPEKTRA (ABC)',
        subtitle: 'Vgradni IR grelci polnega spektra IR-A, IR-B in IR-C za globinski učinek',
        category: 'INFRA GRELCI · Celotni spekter ABC',
        description:
          'Vrhunski vgradni grelni elementi celotnega infrardečega spektra (A, B in C), primerni za zahtevne domače kabine, medicinske wellness rešitve ter kakovostno nadgradnjo finskih savn.',
        longDescription:
          'MEDICINSKI GRELCI CELOTNEGA SPEKTRA (ABC) pokrivajo vse tri ključne dele infrardečega sevanja: kratkovalovni IR-A za globlje segrevanje tkiv, srednjevalovni IR-B za prijeten prehod v podkožje ter dolgovalovni IR-C za nežno toplino površine kože. Elementi so zasnovani za varno vgraditev v lesene stene kabin ali obstoječe finske savne, na voljo pa so tudi posamezno v različnih dimenzijah.',
        highlights: [
          'Polni infrardeči spekter IR-A, IR-B in IR-C',
          'Primerno za vgraditev v nove kabine ali obstoječe savne',
          'Možnost nakupa posameznih elementov različnih dimenzij',
        ],
        idealFor: [
          'Zahtevne domače uporabnike in wellness studie',
          'Nadgradnjo obstoječe finske savne v kombinirano savno',
          'Individualne projekte samogradnje z jasno tehnično podporo',
        ],
        specs: [
          { label: 'Spekter', value: 'Celotni IR spekter (IR-A, IR-B in IR-C)' },
          { label: 'Namen', value: 'Vgradni elementi za kabine in finske savne' },
          { label: 'Zaščita', value: 'Združljivo z lesenimi zaščitnimi letvicami' },
          { label: 'Nakup', value: 'Posamezni grelci različnih dimenzij in moči' },
        ],
        image: '/src/assets/images/product_ir_emitters_1797829302914.jpg',
        imageAlt: 'Medicinski grelci celotnega spektra ABC v lesenem zaščitnem okvirju',
        illustrationKey: 'ir-emitters',
      },
      {
        id: 'keramicni-grelci-lavatech',
        index: '07',
        group: 'grelci',
        navLabel: 'KERAMIČNI GRELCI LavaTech',
        shortTitle: 'Keramični grelci LavaTech',
        title: 'KERAMIČNI GRELCI LavaTech',
        subtitle: 'Enakomerna, žametna dolgovalovna toplota z izjemno dolgo življenjsko dobo',
        category: 'INFRA GRELCI · Keramična tehnologija LavaTech',
        description:
          'Robustni vgradni keramični grelci LavaTech oddajajo prijetno, enakomerno in globinsko toploto brez močne vidne svetlobe. Idealni za dolge sproščujoče seanse in tiho delovanje.',
        longDescription:
          'Tehnologija LavaTech združuje naravne lastnosti keramičnega telesa z zanesljivo električno zasnovo za dolgotrajno vsakodnevno rabo. Keramični grelci oddajajo mehko, prijetno toploto brez bleščanja, zato so še posebej priljubljeni pri uporabnikih, ki želijo miren ambient, enakomerno ogrevanje celotne površine hrbta in izjemno odpornost v toplem okolju savn.',
        highlights: [
          'Mehka, enakomerna keramična toplota brez bleščanja',
          'Izjemna vzdržljivost in dolga življenjska doba elementov',
          'Odlična izbira za bočne panele in nadgradnjo finskih savn',
        ],
        idealFor: [
          'Ljubitelje mirne, dolgotrajne in enakomerne toplote',
          'Kombinacijo s celospektralnimi grelci v kabini po meri',
          'Domače mojstre in mizarje pri lastni izdelavi IR savne',
        ],
        specs: [
          { label: 'Tehnologija', value: 'Keramični vgradni grelec LavaTech' },
          { label: 'Občutek toplote', value: 'Žametna, enakomerna toplota brez svetlobnega bleščanja' },
          { label: 'Vgraditev', value: 'V lesene kabine, stenske panele ali finske savne' },
          { label: 'Dimenzije', value: 'Na voljo več standardnih in prilagojenih mer' },
        ],
        image: '/src/assets/images/product_lavatech_ceramic_1797858749093.jpg',
        imageAlt: 'Keramični grelec LavaTech vgrajen v naravni hrastov okvir',
        illustrationKey: 'ir-emitters',
      },
      {
        id: 'wira-grelci',
        index: '08',
        group: 'grelci',
        navLabel: 'w IRA GRELCI Z VODNO FILTRIRANIM IR SEVANJEM DO 7 CM',
        shortTitle: 'w IRA grelci (do 7 cm)',
        title: 'w IRA GRELCI Z VODNO FILTRIRANIM IR SEVANJEM DO 7 CM',
        subtitle: 'Klinčno preverjeno vodno filtrirano IR-A sevanje z globokim prodorom v tkiva',
        category: 'INFRA GRELCI · Vodno filtrirani w IRA',
        description:
          'Napredna tehnologija w IRA skozi vodni filter odstrani škodljive vrhove, ki pregrevajo površino kože, in omogoča nežno, globinsko prodiranje IR-A toplote do 7 cm v tkivo.',
        longDescription:
          'Vodno filtrirani grelci w IRA posnemajo naravni filtracijski učinek sončne svetlobe skozi vlažno atmosfero. S pomočjo posebnega vodnega filtra izločijo valovne dolžine, ki bi sicer povzročile pekoč občutek na koži, zato koristen IR-A spekter prodre izjemno globoko — do 7 cm v podkožje in mišične strukture — brez opeklin ali nepotrebnega površinskega stresa.',
        highlights: [
          'Globinsko prodiranje IR-A sevanja do 7 cm v tkivo',
          'Vodni filter ščiti površino kože pred pregrevanjem',
          'Visoko cenjena tehnologija za fizioterapijo in domačo nego',
        ],
        idealFor: [
          'Terapevtske ordinacije, fizioterapije in wellness centre',
          'Zahtevne domače uporabnike za ciljno globinsko nego',
          'Kombinacijo s kuro oksitermije ali programi regeneracije',
        ],
        specs: [
          { label: 'Tehnologija', value: 'Vodno filtrirano IR-A sevanje (w IRA)' },
          { label: 'Globina delovanja', value: 'Do 7 cm v tkivo brez pekočega občutka' },
          { label: 'Varovanje kože', value: 'Integriran vodni filter za nežno absorpcijo' },
          { label: 'Izvedba', value: 'Posamezne enote, stenske roke ali vgradne rešitve' },
        ],
        image: '/src/assets/images/product_wira_emitter_1797858750485.jpg',
        imageAlt: 'w IRA grelec z vodno filtriranim IR sevanjem na premični stenski roki',
        illustrationKey: 'ir-emitters',
      },
      {
        id: 'nadgradnja-finskih-savn',
        index: '09',
        group: 'nadgradnja',
        navLabel: 'OPREMA IN REŠITVE ZA NADGRADNJO FINSKIH SAVN',
        shortTitle: 'Nadgradnja finskih savn',
        title: 'OPREMA IN REŠITVE ZA NADGRADNJO FINSKIH SAVN',
        subtitle: 'Spremenite obstoječo finsko savno v sodobno kombinirano IR savno',
        category: 'OPREMA IN REŠITVE · Nadgradnja savn',
        description:
          'Celovita oprema, vgradni grelci in strokovno svetovanje za predelavo obstoječe finske savne v vsestransko kombinirano savno — brez večjih gradbenih posegov.',
        longDescription:
          'Imate že klasično finsko savno, pa si želite tudi nežne nizkotemperaturne infrardeče toplote za hitro vsakodnevno sprostitev? Ponujamo preverjene komplete in posamezne vgradne infra grelce (ABC, LavaTech, w IRA), zaščitne lesene letvice, krmilne elemente in solne panele, s katerimi vašo obstoječo savno nadgradimo v kombinirano wellness rešitev. Načrt postavitve uskladimo z vašimi merami in željami.',
        highlights: [
          'Brez rušenja — hitra nadgradnja obstoječe lesene savne',
          'Izbira med grelci ABC, LavaTech in w IRA ter krmiljenjem',
          'Strokovni načrt razporeditve in podpora pri montaži',
        ],
        idealFor: [
          'Lastnike finskih savn, ki želijo dodati IR funkcijo',
          'Apartmaje, manjše hotele in zasebne spa prostore',
          'Mizarje in monterje, ki izdelujejo savne po meri',
        ],
        specs: [
          { label: 'Pristop', value: 'Nadgradnja obstoječe savne v kombinirano (Finska + IR)' },
          { label: 'Grelci', value: 'Vgradni ABC, LavaTech in/ali w IRA elementi' },
          { label: 'Dodatki', value: 'Možnost dopolnitve s paneli Himalaya soli z RGB' },
          { label: 'Podpora', value: 'Izris razporeditve, dobava in navodila za vgradnjo' },
        ],
        image: '/src/assets/images/product_sauna_upgrade_1797858750786.jpg',
        imageAlt: 'Tradicionalna finska savna nadgrajena z vgradnimi infrardečimi grelci',
        illustrationKey: 'custom-cabin',
      },
      {
        id: 'paneli-himalaya-sol-rgb',
        index: '10',
        group: 'dodatki',
        navLabel: 'PANELI Z ZIDAKI HIMALAYA SOLI Z RGB',
        shortTitle: 'Paneli Himalaya soli z RGB',
        title: 'PANELI Z ZIDAKI HIMALAYA SOLI Z RGB',
        subtitle: 'Naravna kristalna solna stena z nežno RGB ambientno osvetlitvijo',
        category: 'DODATKI ZA IR KABINE · Himalaya sol & RGB',
        description:
          'Ročno izdelani paneli iz pristnih zidakov himalajske soli z vgrajeno RGB LED osvetlitvijo iz ozadja. Za neponovljiv ambient v IR kabinah, finskih savnah in počivalnicah.',
        longDescription:
          'PANELI Z ZIDAKI HIMALAYA SOLI Z RGB združujejo naravno toplino kristalnih himalajskih opek s sodobno barvno terapijo. S preprostim upravljanjem RGB osvetlitve lahko izberete pomirjujočo jantarno svetlobo, nežen rožnat sij ali hladnejše sproščujoče tone, ki se popolnoma zlijejo z vašim počutjem in notranjo opremo kabine, savne ali bivalnega prostora.',
        highlights: [
          'Pristni naravni zidaki originalne himalajske soli',
          'Vgrajena RGB osvetlitev iz ozadja za barvni ambient',
          'Preprosta vgradnja v IR kabine, finske savne ali steno prostora',
        ],
        idealFor: [
          'Oplemenitenje nove ali obstoječe infra kabine Infra Viva',
          'Nadgradnjo finske savne ali domače wellness sobe',
          'Ustvarjanje umirjene svetlobne stene v spalnici ali počivalnici',
        ],
        specs: [
          { label: 'Material', value: 'Originalni kristalni zidaki himalajske soli' },
          { label: 'Osvetlitev', value: 'Prilagodljiva RGB LED osvetlitev iz ozadja' },
          { label: 'Dimenzije', value: 'Standardni moduli ali izdelava panela po meri' },
          { label: 'Vgradnja', value: 'Za IR kabine, savne in notranje ambiente' },
        ],
        image: '/src/assets/images/product_salt_panel_rgb_1797858749101.jpg',
        imageAlt: 'Panel z zidaki originalne himalajske soli z mehko RGB osvetlitvijo v kabini',
        illustrationKey: 'himalayan-salt',
      },
    ],
  },
  processSteps: [
    {
      index: '01',
      title: 'Kratek osebni posvet',
      description:
        'Pogovorimo se o vašem prostoru, obstoječi savni ali željah ter predlagamo najustreznejši sistem ali grelec.',
    },
    {
      index: '02',
      title: 'Izbira tehnologije in mer',
      description:
        'Uskladimo model kabine, spekter vgradnih grelcev (ABC, LavaTech, w IRA) ter dodatke z zidaki Himalaya soli z RGB.',
    },
    {
      index: '03',
      title: 'Postavitev in podpora',
      description:
        'Sistem ali komponente strokovno pripravimo za brezskrbno, tiho in varčno vsakodnevno uporabo v vašem domu.',
    },
  ],
  scienceSection: {
    kicker: 'Strokovna razlaga · Kako deluje',
    heading: 'Zakaj nizkotemperaturna IR toplota deluje drugače kot klasična savna',
    intro:
      'Namesto da bi telo izpostavili vročemu zraku nad 80 °C, Infra Viva ustvarja pogoje, v katerih se toplina nežno, globinsko in brez nepotrebnega stresa prenaša v jedro organizma.',
    pillars: [
      {
        id: 'termoneutralna-cona',
        index: '01',
        metric: '28–38',
        metricUnit: '°C',
        title: 'Termoneutralna cona',
        description:
          'V območju 28–38 °C se telo ne bori proti mrazu in ne proti vročini. Koža se enakomerno prekrvavi, srčni utrip ostane miren, živčni sistem pa preide v globoko regeneracijo in sproščenost.',
      },
      {
        id: 'segrevanje-hrbtenice',
        index: '02',
        metric: '15',
        metricUnit: '% kože',
        title: 'Segrevanje preko hrbtenice',
        description:
          'S ciljnim dovajanjem toplote na približno 15 % površine kože vzdolž hrbta se energija absorbira brez pregrevanja glave. Ogreta kri jo nato naravno raznese po celotnem telesu.',
      },
      {
        id: 'oksitermija',
        index: '03',
        metric: 'O₂',
        metricUnit: '+ IR',
        title: 'Oksitermija (CIRCEL Oxiterm)',
        description:
          'V modelu INFRA VIVA CIRCEL Oxiterm združujemo nežno infrardečo toploto z vdihavanjem kisika prek koncentratorja. Po načelih Ardennovih kur se s tem izboljša oskrba tkiv in podpre celična obnova.',
      },
      {
        id: 'metoda-waon',
        index: '04',
        metric: 'do 7',
        metricUnit: 'cm (w IRA)',
        title: 'Globinski spekter in Waon',
        description:
          'Od japonske metode Waon (»pomirjujoča toplota« za podporo srčno-žilnemu sistemu) do vodno filtriranega w IRA sevanja z globino do 7 cm — vsak grelec je izbran glede na vaš cilj.',
      },
    ],
  },
  aboutSection: {
    kicker: 'Zaupanje in slovenska tradicija',
    heading: 'Osebno svetovanje pred vsako odločitvijo',
    body: 'V podjetju Libo d.o.o. ne ponujamo generičnih kabin s police. Vsak prostor in vsak uporabnik imata svoje posebnosti — od razpoložljivih kvadratnih metrov do nadgradnje obstoječe finske savne in zdravstvenih ciljev. Z osebnim posvetom vam pomagamo izbrati rešitev, ki jo boste z veseljem uporabljali leta.',
    noteTitle: 'Pomembno obvestilo',
    noteBody:
      'Nizkotemperaturna infrardeča toplota, vodno filtrirano IR sevanje in oksitermija so namenjeni sproščanju, podpori dobremu počutju in dopolnilni skrbi za zdravje. Pri resnih ali kroničnih zdravstvenih stanjih se pred redno uporabo vedno posvetujte z osebnim zdravnikom.',
  },
  contact: {
    kicker: 'Kontakt in povpraševanje',
    heading: 'Dogovorite se za posvet ali prejmite ponudbo',
    intro:
      'Izpolnite kratek obrazec z izbranim izdelkom ali nas pokličite neposredno. Odgovorimo vam hitro, jasno in brez obveznosti.',
    company: 'Libo d.o.o.',
    address: 'Ziherlova ulica 8, 1000 Ljubljana',
    person: 'Božo Vugrinec',
    phoneDisplay: '+386 (0)40 583 018',
    phoneHref: 'tel:+38640583018',
    email: 'bozo.vugrinec@siol.net',
    hours: 'Osebno svetovanje po predhodnem dogovoru',
    footerNote: 'Vse pravice pridržane.',
  },
};

export function loadSiteContent(): SiteContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SITE_CONTENT);
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    return mergeSiteContent(DEFAULT_SITE_CONTENT, parsed);
  } catch {
    return structuredClone(DEFAULT_SITE_CONTENT);
  }
}

export function saveSiteContent(content: SiteContent): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Shranjevanje v brskalnik ni uspelo (morda je naložena slika prevelika). Poskusite manjšo sliko ali povezavo URL.',
    };
  }
}

export function clearSiteContent(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

function mergeSiteContent(base: SiteContent, saved: Partial<SiteContent>): SiteContent {
  const merged = structuredClone(base);
  if (typeof saved.adminPin === 'string' && saved.adminPin.trim().length >= 4) {
    merged.adminPin = saved.adminPin.trim();
  }
  if (saved.seo) {
    merged.seo = { ...merged.seo, ...saved.seo };
  }
  if (Array.isArray(saved.heaterComponents) && saved.heaterComponents.length > 0) {
    merged.heaterComponents = saved.heaterComponents.map((hc, idx) => ({
      id: hc.id || `hc-${idx}`,
      name: hc.name ?? 'IR grelec',
      dimensions: hc.dimensions ?? '',
      powerW: typeof hc.powerW === 'number' && !Number.isNaN(hc.powerW) ? hc.powerW : 350,
      mounting: hc.mounting ?? '',
      priceEur: typeof hc.priceEur === 'number' && hc.priceEur > 0 ? hc.priceEur : undefined,
    }));
  }
  if (saved.brand) {
    merged.brand = {
      ...merged.brand,
      ...saved.brand,
      logoImage: saved.brand.logoImage || base.brand.logoImage,
    };
  }
  if (saved.navigation) {
    merged.navigation = {
      offerMenuLabel: saved.navigation.offerMenuLabel || base.navigation.offerMenuLabel,
      offerOverviewLabel: saved.navigation.offerOverviewLabel || base.navigation.offerOverviewLabel,
      categories:
        Array.isArray(saved.navigation.categories) && saved.navigation.categories.length > 0
          ? saved.navigation.categories.map((cat, idx) => ({
              id: cat.id || `cat-${idx}`,
              label: cat.label ?? '',
              group: cat.group,
              directProductId: cat.directProductId,
              visible: cat.visible !== false,
            }))
          : base.navigation.categories,
      links: Array.isArray(saved.navigation.links)
        ? saved.navigation.links.map((link, idx) => ({
            id: link.id || `nav-custom-${idx}`,
            label: link.label ?? '',
            target: link.target ?? '#vrh',
            visible: link.visible !== false,
          }))
        : base.navigation.links,
    };
  }
  if (saved.hero) {
    merged.hero = {
      ...merged.hero,
      ...saved.hero,
      kicker: '',
      image: saved.hero.image || base.hero.image,
      principles:
        Array.isArray(saved.hero.principles) && saved.hero.principles.length === merged.hero.principles.length
          ? merged.hero.principles.map((p, i) => ({ ...p, ...saved.hero?.principles?.[i] }))
          : merged.hero.principles,
    };
  }
  if (saved.circleSection) {
    merged.circleSection = {
      ...merged.circleSection,
      ...saved.circleSection,
      reasons:
        Array.isArray(saved.circleSection.reasons) &&
        saved.circleSection.reasons.length === merged.circleSection.reasons.length
          ? merged.circleSection.reasons.map((r, i) => ({ ...r, ...saved.circleSection?.reasons?.[i] }))
          : merged.circleSection.reasons,
    };
  }
  if (saved.productsSection) {
    merged.productsSection = {
      ...merged.productsSection,
      ...saved.productsSection,
      items:
        Array.isArray(saved.productsSection.items) &&
        saved.productsSection.items.length === merged.productsSection.items.length
          ? merged.productsSection.items.map((item, i) => {
              const savedItem = saved.productsSection?.items?.[i];
              return {
                ...item,
                ...savedItem,
                image: savedItem?.image || item.image,
              };
            })
          : merged.productsSection.items,
    };
  }
  if (Array.isArray(saved.processSteps) && saved.processSteps.length === merged.processSteps.length) {
    merged.processSteps = merged.processSteps.map((s, i) => ({ ...s, ...saved.processSteps?.[i] }));
  }
  if (saved.scienceSection) {
    merged.scienceSection = {
      ...merged.scienceSection,
      ...saved.scienceSection,
      pillars:
        Array.isArray(saved.scienceSection.pillars) &&
        saved.scienceSection.pillars.length === merged.scienceSection.pillars.length
          ? merged.scienceSection.pillars.map((pillar, i) => ({
              ...pillar,
              ...saved.scienceSection?.pillars?.[i],
            }))
          : merged.scienceSection.pillars,
    };
  }
  if (saved.aboutSection) {
    merged.aboutSection = { ...merged.aboutSection, ...saved.aboutSection };
  }
  if (saved.contact) {
    merged.contact = { ...merged.contact, ...saved.contact };
  }
  return merged;
}
