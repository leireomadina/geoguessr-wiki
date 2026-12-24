import australiaLow from "@/assets/maps/australiaLow.svg?raw";
import czechiaLow from "@/assets/maps/czechiaLow.svg?raw";
import polandLow from "@/assets/maps/polandLow.svg?raw";
import russiaLow from "@/assets/maps/russiaLow.svg?raw";
import senegalLow from "@/assets/maps/senegalLow.svg?raw";
import serbiaLow from "@/assets/maps/serbiaLow.svg?raw";
import type { RegionMap, RegionMapConfig, RegionShape } from "@/types/regionMap";

// Exported for the data-integrity tests; app code goes through hasRegionMap/getRegionMap.
export const MAP_CONFIGS: Record<string, RegionMapConfig> = {
  AU: {
    viewBox: "0 0 500 600",
    svg: australiaLow,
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
    svg: czechiaLow,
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
    svg: polandLow,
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
    svg: russiaLow,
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
    svg: serbiaLow,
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
    svg: senegalLow,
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

// Caches parsed maps so the SVG is only parsed once per country.
const parsedCache = new Map<string, RegionMap>();

// Extracts each `<path>`'s `title` (region name) and `d` (shape data) from a
// raw SVG string. Knows nothing about labels or configs.
export function parseSvgRegions(svg: string): Record<string, string> {
  // amCharts SVGs start with a byte-order mark (BOM). Browsers reject XML with
  // anything before `<?xml`, which would leave the map with no regions.
  const withoutBom = svg.replace(/^\uFEFF/, "");
  const svgDocument = new DOMParser().parseFromString(withoutBom, "image/svg+xml");
  const regions: Record<string, string> = {};

  for (const pathElement of Array.from(svgDocument.querySelectorAll("path"))) {
    const name = pathElement.getAttribute("title");
    const pathData = pathElement.getAttribute("d");

    if (name && pathData) {
      regions[name] = pathData;
    }
  }

  return regions;
}

// Merges each shape's `d` with its configured label (falling back to the region
// name), keeping only names that have both a shape and a label.
export function matchLabels(
  shapes: Record<string, string>,
  labels: Record<string, Omit<RegionShape, "d">> = {},
): Record<string, RegionShape> {
  const regions: Record<string, RegionShape> = {};

  for (const [name, pathData] of Object.entries(shapes)) {
    if (labels[name]) {
      regions[name] = { d: pathData, ...labels[name] };
    } else {
      regions[name] = { d: pathData, label: name };
    }
  }

  return regions;
}

/**
 * Parses a country's raw SVG text into a render-ready RegionMap:
 * - Reads each `<path>` and matches it by its `title` (region name) to the config's labels.
 * - Keeps regions that have a name, shape data (`d`), and a label.
 * - Caches the result per country so the SVG is only parsed once.
 */
export function getRegionMap(countryId: string): RegionMap | undefined {
  const cachedMap = parsedCache.get(countryId);
  if (cachedMap) return cachedMap;

  const config = MAP_CONFIGS[countryId];
  if (!config) return undefined; // no map configured for this country

  const map = {
    viewBox: config.viewBox,
    regions: matchLabels(parseSvgRegions(config.svg), config.labels),
    labelsBesideShapes: config.labelsBesideShapes ?? true,
    labelScale: config.labelScale ?? 1,
    size: config.size ?? "default",
    labelsOnPhones: config.labelsOnPhones ?? true,
  };

  parsedCache.set(countryId, map);

  return map;
}
