import type {
  MapOutlines,
  MapUnit,
  RegionMap,
  RegionMapConfig,
} from "@/types/regionMap";

// Each map's files are dynamic imports, so Vite puts every map in its own chunk
// and a country page only downloads its own map.
const raw = (file: Promise<{ default: string }>) =>
  file.then((module) => ({ svg: module.default }));

// Exported for the data-integrity tests; app code goes through hasRegionMap,
// getMapConfig and loadRegionMap.
export const MAP_CONFIGS: Record<string, RegionMapConfig> = {
  AU: {
    viewBox: "0 0 500 600",
    load: () => raw(import("@/assets/maps/australiaLow.svg?raw")),
    labels: {
      "Northern Territory": { label: "NT" },
      "Western Australia": { label: "WA" },
      "Australian Capital Territory": { label: "ACT" },
      "New South Wales": { label: "NSW" },
      "South Australia": { label: "SA" },
      "Victoria": { label: "Victoria" },
      "Queensland": { label: "Queensland" },
      "Tasmania": { label: "Tasmania" },
    },
  },
  CZ: {
    viewBox: "0 440 612 355",
    load: () => raw(import("@/assets/maps/czechiaLow.svg?raw")),
    labels: {
      // Prague sits inside Central Bohemia, so both labels are placed by hand.
      "Praha": { label: "Prague", labelPosition: { x: 215, y: 584 } },
      "Středočeský kraj": { label: "Středoč.", labelPosition: { x: 215, y: 622 } },
      "Jihočeský kraj": { label: "Jihoč." },
      "Plzeňský kraj": { label: "Plzeň" },
      "Karlovarský kraj": { label: "Karl. Vary" },
      "Ústecký kraj": { label: "Ústí n.L." },
      "Liberecký kraj": { label: "Liberec" },
      "Královéhradecký kraj": { label: "Hr. Králové" },
      "Pardubický kraj": { label: "Pardubice" },
      "Vysočina": { label: "Vysočina" },
      "Jihomoravský kraj": { label: "Jihomor." },
      "Olomoucký kraj": { label: "Olom." },
      "Zlínský kraj": { label: "Zlín" },
      "Moravskoslezský kraj": { label: "Morav." },
    },
  },
  PL: {
    viewBox: "-15 -29 627 606",
    load: () => raw(import("@/assets/maps/polandLow.svg?raw")),
    labels: {
      "Dolnośląskie": { label: "Dolnośl." },
      "Kujawsko-Pomorskie": { label: "Kuj.-Pomor." },
      "Lubelskie": { label: "Lubel." },
      "Lubuskie": { label: "Lubusk." },
      "Łódzkie": { label: "Łódź" },
      "Małopolskie": { label: "Małopol." },
      "Mazowieckie": { label: "Mazow." },
      "Opolskie": { label: "Opol." },
      "Podkarpackie": { label: "Podkarp." },
      "Podlaskie": { label: "Podlas." },
      "Pomorskie": { label: "Pomor." },
      "Śląskie": { label: "Śląsk" },
      "Świętokrzyskie": { label: "Świętok." },
      "Warmińsko-Mazurskie": { label: "Warm.-Mazur." },
      "Wielkopolskie": { label: "Wielkopol." },
      "Zachodniopomorskie": { label: "Zach.-Pomor." },
    },
  },
  RU: {
    viewBox: "522 328 450 300",
    load: () => raw(import("@/assets/maps/russiaLow.svg?raw")),
    labelsBesideShapes: false,
    labelScale: 0.3,
    size: "wide",
    labelsOnPhones: false,
    labels: {
      "Altai Krai": { label: "Altai Krai" },
      "Altai Republic": { label: "Altai Rep." },
      "Amur Oblast": { label: "Amur" },
      "Arkhangelsk Oblast": { label: "Arkhangelsk" },
      "Astrakhan Oblast": { label: "Astrakhan" },
      "Belgorod Oblast": { label: "Belgorod" },
      "Bryansk Oblast": { label: "Bryansk" },
      "Chechen Republic": { label: "Chechnya" },
      "Chelyabinsk Oblast": { label: "Chelyabinsk" },
      "Chukotka Autonomous Okrug": { label: "Chukotka" },
      "Chuvash Republic": { label: "Chuvashia" },
      "Irkutsk Oblast": { label: "Irkutsk" },
      "Ivanovo Oblast": { label: "Ivanovo" },
      "Jewish Autonomous Oblast": { label: "Jewish AO" },
      "Kabardino-Balkarian Republic": { label: "Kabardino-Balkaria" },
      "Kaliningrad Oblast": { label: "Kaliningrad" },
      "Kaluga Oblast": { label: "Kaluga" },
      "Kamchatka Krai": { label: "Kamchatka" },
      "Karachay-Cherkess Republic": { label: "Karachay-Cherkessia" },
      "Kemerovo Oblast": { label: "Kemerovo" },
      "Khabarovsk Krai": { label: "Khabarovsk" },
      "Khanty-Mansi Autonomous Okrug": { label: "Khanty-Mansi" },
      "Kirov Oblast": { label: "Kirov" },
      "Komi Republic": { label: "Komi" },
      "Kostroma Oblast": { label: "Kostroma" },
      "Krasnodar Krai": { label: "Krasnodar" },
      "Krasnoyarsk Krai": { label: "Krasnoyarsk" },
      "Kurgan Oblast": { label: "Kurgan" },
      "Kursk Oblast": { label: "Kursk" },
      "Leningrad Oblast": { label: "Leningrad" },
      "Lipetsk Oblast": { label: "Lipetsk" },
      "Magadan Oblast": { label: "Magadan" },
      "Mari El Republic": { label: "Mari El" },
      "Moscow": { label: "Moscow" },
      "Moscow Oblast": { label: "Moscow Obl." },
      "Murmansk Oblast": { label: "Murmansk" },
      "Nenets Autonomous Okrug": { label: "Nenets" },
      "Nizhny Novgorod Oblast": { label: "Nizhny Novgorod" },
      "Novgorod Oblast": { label: "Novgorod" },
      "Novosibirsk Oblast": { label: "Novosibirsk" },
      "Omsk Oblast": { label: "Omsk" },
      "Orenburg Oblast": { label: "Orenburg" },
      "Oryol Oblast": { label: "Oryol" },
      "Penza Oblast": { label: "Penza" },
      "Perm Krai": { label: "Perm" },
      "Primorsky Krai": { label: "Primorsky" },
      "Pskov Oblast": { label: "Pskov" },
      "Republic of Adygea": { label: "Adygea" },
      "Republic of Bashkortostan": { label: "Bashkortostan" },
      "Republic of Buryatia": { label: "Buryatia" },
      "Republic of Dagestan": { label: "Dagestan" },
      "Republic of Ingushetia": { label: "Ingushetia" },
      "Republic of Kalmykia": { label: "Kalmykia" },
      "Republic of Karelia": { label: "Karelia" },
      "Republic of Khakassia": { label: "Khakassia" },
      "Republic of Mordovia": { label: "Mordovia" },
      "Republic of North Ossetia–Alania": { label: "North Ossetia" },
      "Republic of Tatarstan": { label: "Tatarstan" },
      "Rostov Oblast": { label: "Rostov" },
      "Ryazan Oblast": { label: "Ryazan" },
      "Saint Petersburg": { label: "St. Petersburg" },
      "Sakha Republic": { label: "Sakha" },
      "Sakhalin Oblast": { label: "Sakhalin" },
      "Samara Oblast": { label: "Samara" },
      "Saratov Oblast": { label: "Saratov" },
      "Smolensk Oblast": { label: "Smolensk" },
      "Stavropol Krai": { label: "Stavropol" },
      "Sverdlovsk Oblast": { label: "Sverdlovsk" },
      "Tambov Oblast": { label: "Tambov" },
      "Tomsk Oblast": { label: "Tomsk" },
      "Tula Oblast": { label: "Tula" },
      "Tuva Republic": { label: "Tuva" },
      "Tver Oblast": { label: "Tver" },
      "Tyumen Oblast": { label: "Tyumen" },
      "Udmurt Republic": { label: "Udmurtia" },
      "Ulyanovsk Oblast": { label: "Ulyanovsk" },
      "Vladimir Oblast": { label: "Vladimir" },
      "Volgograd Oblast": { label: "Volgograd" },
      "Vologda Oblast": { label: "Vologda" },
      "Voronezh Oblast": { label: "Voronezh" },
      "Yamalo-Nenets Autonomous Okrug": { label: "Yamalo-Nenets" },
      "Yaroslavl Oblast": { label: "Yaroslavl" },
      "Zabaykalsky Krai": { label: "Zabaykalsky" },
    },
  },
  ES: {
    // generated/spainProvinces.svg and its outlines are generated from
    // amCharts' sources/spainProvincesLow.svg by `pnpm maps:build`
    // (src/data/mapBuild.ts), which moves the Canaries into an inset to the
    // right of Melilla, and Ceuta and Melilla to their real place. Units are
    // keyed by their SVG id, and the country data groups them into zones per
    // map view.
    viewBox: "266 -5 429 373",
    // Wide enough for the map and the zones legend beside it
    size: "wide",
    // Labels the same size on screen as Czechia's at desktop widths (about
    // 10px tall): the Zones map is narrower (the legend sits beside it), so
    // Communities scales its labels down further. On phones they would be
    // too small to read, so the legend, hover and the panel name the areas.
    labelScale: 0.41,
    labelsOnPhones: false,
    viewLabels: {
      // Fixed, because a zone's box centre can fall outside it (e.g.
      // Mediterranean, whose box takes in the Balearic Islands).
      zones: {
        North: { label: "North", labelPosition: { x: 386.5, y: 23.5 } },
        // The full name is wider than the zone; the legend gives it in full.
        "Ebro Valley": { label: "Ebro Valley", labelPosition: { x: 521, y: 69.5 } },
        Mediterranean: { label: "Mediterranean", labelPosition: { x: 608.5, y: 84 } },
        Meseta: { label: "Meseta", labelPosition: { x: 427.5, y: 130 } },
        South: { label: "South", labelPosition: { x: 431, y: 277 } },
        Canaries: { label: "Canaries", labelPosition: { x: 582, y: 302 } },
      },
      // Placed by hand, at least 1 unit inside the area's outline, where the
      // box centre is a poor spot. Like Czechia's Prague, a small area's label
      // may sit just beside it instead: in the sea (Cantabria, Basque Country,
      // Ceuta, Melilla) or in its inset (Canaries).
      communities: {
        Cantabria: { label: "Cantabria", labelPosition: { x: 425, y: 4 } },
        "Basque Country": { label: "Basque Country", labelPosition: { x: 478, y: 7 } },
        Valencia: { label: "Valencia", labelPosition: { x: 532.5, y: 178 } },
        "Castilla y Leon": { label: "Castilla y Leon", labelPosition: { x: 421, y: 88 } },
        Andalusia: { label: "Andalusia", labelPosition: { x: 417, y: 258.5 } },
        Murcia: { label: "Murcia", labelPosition: { x: 510.5, y: 232 } },
        Ceuta: { label: "Ceuta", labelPosition: { x: 394, y: 342 } },
        Melilla: { label: "Melilla", labelPosition: { x: 466, y: 357 } },
        "Castilla-La Mancha": { label: "Castilla-La Mancha", labelPosition: { x: 460.5, y: 168 } },
        Extremadura: { label: "Extremadura", labelPosition: { x: 370.5, y: 186.5 } },
        "Canary Islands": { label: "Canary Islands", labelPosition: { x: 582, y: 302 } },
      },
    },
    // The finer views hide a label that doesn't fit its area instead of
    // placing it beside: hover and the region panel still name every area.
    viewDisplay: {
      communities: { labelScale: 0.33 },
      // No labels in Provinces (owner's choice): hover, focus and the panel name them
      provinces: { labels: false },
    },
    load: () =>
      Promise.all([
        import("@/assets/maps/generated/spainProvinces.svg?raw"),
        import("@/assets/maps/generated/spainProvinces.outlines.json"),
      ]).then(([svg, outlines]) => ({
        svg: svg.default,
        outlines: outlines.default as MapOutlines,
      })),
    keyBy: "id",
    // The SVG's titles, with the spellings the wiki uses for the 9 that differ.
    unitNames: {
      "ES-A": "Alicante",
      "ES-AB": "Albacete",
      "ES-AL": "Almería",
      "ES-AV": "Ávila",
      "ES-B": "Barcelona",
      "ES-BA": "Badajoz",
      "ES-BI": "Bizkaia",
      "ES-BU": "Burgos",
      "ES-C": "A Coruña",
      "ES-CA": "Cádiz",
      "ES-CC": "Cáceres",
      "ES-CE": "Ceuta",
      "ES-CO": "Córdoba",
      "ES-CR": "Ciudad Real",
      "ES-CS": "Castellón",
      "ES-CU": "Cuenca",
      "ES-GC": "Las Palmas",
      "ES-GI": "Girona",
      "ES-GR": "Granada",
      "ES-GU": "Guadalajara",
      "ES-H": "Huelva",
      "ES-HU": "Huesca",
      "ES-J": "Jaén",
      "ES-L": "Lleida",
      "ES-LE": "León",
      "ES-LO": "La Rioja",
      "ES-LU": "Lugo",
      "ES-M": "Madrid",
      "ES-MA": "Málaga",
      "ES-ML": "Melilla",
      "ES-MU": "Murcia",
      "ES-NA": "Navarra",
      "ES-O": "Asturias",
      "ES-OR": "Ourense",
      "ES-P": "Palencia",
      "ES-PM": "Illes Balears",
      "ES-PO": "Pontevedra",
      "ES-S": "Cantabria",
      "ES-SA": "Salamanca",
      "ES-SE": "Sevilla",
      "ES-SG": "Segovia",
      "ES-SO": "Soria",
      "ES-SS": "Gipuzkoa",
      "ES-T": "Tarragona",
      "ES-TE": "Teruel",
      "ES-TF": "Santa Cruz de Tenerife",
      "ES-TO": "Toledo",
      "ES-V": "Valencia",
      "ES-VA": "Valladolid",
      "ES-VI": "Álava",
      "ES-Z": "Zaragoza",
      "ES-ZA": "Zamora",
    },
  },
  RS: {
    // serbiaLow.svg is not the amCharts file as-is: amCharts' version has 30
    // districts (okrugs), but the wiki uses 7 broader regions. The 25 Serbian
    // okrugs were merged into those regions (a polygon union, which removes the
    // inner district borders), and Kosovo's 5 okrugs were removed because GeoGuessr
    // treats Kosovo as a separate country.
    //   Vojvodina:       Severnobački, Zapadnobački, Južnobački, Severnobanatski,
    //                    Srednjebanatski, Južnobanatski, Sremski
    //   Belgrade:        Beograd
    //   Šumadija:        Šumadijski, Pomoravski, Podunavski, Rasinski
    //   Western Serbia:  Kolubarski, Mačvanski, Zlatiborski, Moravički
    //   Raška:           Raški
    //   Eastern Serbia:  Braničevski, Borski, Zaječarski
    //   Southern Serbia: Nišavski, Toplički, Pirotski, Jablanički, Pčinjski
    viewBox: "0 0 544 712",
    load: () => raw(import("@/assets/maps/serbiaLow.svg?raw")),
    labels: {
      "Western Serbia": { label: "W. Serbia" },
      "Eastern Serbia": { label: "E. Serbia" },
      "Southern Serbia": { label: "S. Serbia" },
    },
  },
  SN: {
    // senegalLow.svg is the amCharts file with one fix: Saint-Louis's path ended
    // with a stray "L0,NaN" point, which browsers reject (stopping the shape and
    // logging an error), so that point was removed. Its 14 region titles match
    // the names in senegal.ts as-is.
    // The west is crowded with small regions, so those labels are placed by hand.
    viewBox: "-60 338 682 464",
    load: () => raw(import("@/assets/maps/senegalLow.svg?raw")),
    // Senegal is wider than tall (about 1.5:1), so it was tiny in the default
    // third-of-the-row column. Half the row is enough at that ratio.
    size: "half",
    labelScale: 0.85,
    labels: {
      // Dakar and Ziguinchor are too small for their labels, so those sit in the
      // ocean to their west. The others are spots where the label fits inside.
      "Dakar": { label: "Dakar", labelPosition: { x: -27, y: 546 } },
      "Thiès": { label: "Thiès", labelPosition: { x: 99, y: 507 } },
      "Diourbel": { label: "Diourbel", labelPosition: { x: 142, y: 539 } },
      "Fatick": { label: "Fatick", labelPosition: { x: 136, y: 576 } },
      "Kaolack": { label: "Kaolack", labelPosition: { x: 170, y: 648 } },
      "Sédhiou": { label: "Sédhiou", labelPosition: { x: 192, y: 740 } },
      "Ziguinchor": { label: "Ziguinchor", labelPosition: { x: 20, y: 748 } },
    },
  },
};

// True when a country has a map configured. Single source of truth so callers
// don't hardcode country IDs.
export function hasRegionMap(countryId: string): boolean {
  return countryId in MAP_CONFIGS;
}

// A country's map settings, available before its files have loaded (e.g. for
// the page layout and the map's placeholder size).
export function getMapConfig(countryId: string): RegionMapConfig | undefined {
  return MAP_CONFIGS[countryId];
}

/**
 * Reads every `<path>` of a raw SVG string into units keyed by `keyBy`: its
 * `title` (the region name, the default) or its `id`. A unit needs a key, a
 * `title` and shape data (`d`); other paths (e.g. decorative lines) are skipped.
 */
export function parseSvgUnits(
  svg: string,
  keyBy: "title" | "id" = "title",
): Record<string, MapUnit> {
  // amCharts SVGs start with a byte-order mark (BOM). Browsers reject XML with
  // anything before `<?xml`, which would leave the map with no regions.
  const withoutBom = svg.replace(/^\uFEFF/, "");
  const svgDocument = new DOMParser().parseFromString(withoutBom, "image/svg+xml");
  const units: Record<string, MapUnit> = {};

  for (const pathElement of Array.from(svgDocument.querySelectorAll("path"))) {
    const name = pathElement.getAttribute("title");
    const key = keyBy === "id" ? pathElement.getAttribute("id") : name;
    const pathData = pathElement.getAttribute("d");

    if (key && name && pathData) {
      units[key] = { name, d: pathData };
    }
  }

  return units;
}

/** Combines a map's config and its loaded files into a render-ready RegionMap. */
export function buildRegionMap(
  config: RegionMapConfig,
  source: { svg: string; outlines?: MapOutlines },
): RegionMap {
  const units = parseSvgUnits(source.svg, config.keyBy);
  for (const [key, name] of Object.entries(config.unitNames ?? {})) {
    if (units[key]) units[key] = { ...units[key], name };
  }

  return {
    viewBox: config.viewBox,
    units,
    labels: config.labels ?? {},
    viewLabels: config.viewLabels ?? {},
    viewDisplay: config.viewDisplay ?? {},
    outlines: source.outlines?.views ?? {},
    neighbours: source.outlines?.neighbours ?? {},
    insets: source.outlines?.insets ?? [],
    labelsBesideShapes: config.labelsBesideShapes ?? true,
    labelScale: config.labelScale ?? 1,
    size: config.size ?? "default",
    labelsOnPhones: config.labelsOnPhones ?? true,
  };
}

// One promise per country, so each map is downloaded and parsed only once.
const loadCache = new Map<string, Promise<RegionMap | undefined>>();
// Maps whose load has finished (undefined: the country has no map). Failed
// loads are left out, so they are tried again.
const loadedMaps = new Map<string, RegionMap | undefined>();

/**
 * A country's map if it has already loaded, so a page can draw it at once
 * instead of showing the loading placeholder again. Returns null when the
 * load has finished without a map, and undefined while it hasn't finished.
 */
export function peekRegionMap(countryId: string): RegionMap | null | undefined {
  if (!loadedMaps.has(countryId)) return undefined;
  return loadedMaps.get(countryId) ?? null;
}

/**
 * Loads and parses a country's map on demand. Resolves to undefined when the
 * country has no map, or when its files fail to load (e.g. offline): the page
 * then shows the region cards without a map instead of breaking. A failed load
 * is not cached, so the next call tries again.
 */
export function loadRegionMap(countryId: string): Promise<RegionMap | undefined> {
  const cached = loadCache.get(countryId);
  if (cached) return cached;

  const config = MAP_CONFIGS[countryId];
  const promise = (
    config
      ? config.load().then(
          (source) => buildRegionMap(config, source),
          (error: unknown) => {
            console.warn(`[RegionMap] Could not load the ${countryId} map`, error);
            return null;
          },
        )
      : Promise.resolve(undefined)
  ).then((map) => {
    // A failed download (null) is not remembered, so a later call (e.g. the
    // next visit to the page) downloads the map again.
    if (map === null) {
      loadCache.delete(countryId);
      return undefined;
    }
    loadedMaps.set(countryId, map);
    return map;
  });

  loadCache.set(countryId, promise);
  return promise;
}
