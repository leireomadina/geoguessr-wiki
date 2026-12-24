import { describe, expect, it, vi } from "vitest";
import { countries } from "@/data/countries";
import {
  buildRegionMap,
  getMapConfig,
  hasRegionMap,
  loadRegionMap,
  MAP_CONFIGS,
  parseSvgUnits,
  peekRegionMap,
} from "@/data/regionMaps";
import type { RegionMapConfig } from "@/types/regionMap";
import mainMaps from "./__fixtures__/regionMaps.main.json";

const svg = (paths: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg">${paths}</svg>`;

describe("parseSvgUnits", () => {
  it("maps each path's title to its name and d attribute", () => {
    const units = parseSvgUnits(
      svg(`
        <path title="Alpha" d="M0 0 L10 0 Z" />
        <path title="Beta" d="M5 5 L15 5 Z" />
      `),
    );

    expect(units).toEqual({
      Alpha: { name: "Alpha", d: "M0 0 L10 0 Z" },
      Beta: { name: "Beta", d: "M5 5 L15 5 Z" },
    });
  });

  it("keys units by id when asked, keeping the title as the name", () => {
    const units = parseSvgUnits(
      svg(`<path id="ES-LU" title="Lugo" d="M0 0 Z" />`),
      "id",
    );

    expect(units).toEqual({ "ES-LU": { name: "Lugo", d: "M0 0 Z" } });
  });

  it("skips paths without a title, a key or shape data", () => {
    const units = parseSvgUnits(
      svg(`
        <path id="divider" d="M0 0 L10 0 Z" />
        <path id="ES-X" title="No shape" />
        <path title="No id" d="M1 1 L2 2 Z" />
        <path id="ES-K" title="Kept" d="M3 3 L4 4 Z" />
      `),
      "id",
    );

    expect(units).toEqual({ "ES-K": { name: "Kept", d: "M3 3 L4 4 Z" } });
  });

  it("skips empty titles", () => {
    expect(parseSvgUnits(svg(`<path title="" d="M1 1 L2 2 Z" />`))).toEqual({});
  });

  it("keeps non-ASCII region names as-is", () => {
    // Real maps use accented names (e.g. Polish voivodeships)
    const units = parseSvgUnits(svg(`<path title="Łódzkie" d="M0 0 Z" />`));

    expect(units).toEqual({ Łódzkie: { name: "Łódzkie", d: "M0 0 Z" } });
  });

  it("strips a leading byte-order mark (BOM) before parsing", () => {
    // amCharts SVGs start with a BOM. Browsers reject XML with anything before
    // `<?xml` (so the map showed no regions), but jsdom accepts it, so check what
    // reaches the parser instead of the result. e2e/region-map.spec.ts covers the browser.
    const parse = vi.spyOn(DOMParser.prototype, "parseFromString");
    const bomSvg = `\uFEFF<?xml version="1.0" encoding="utf-8"?>${svg(`<path title="Alpha" d="M0 0 Z" />`)}`;

    const units = parseSvgUnits(bomSvg);

    expect(parse.mock.calls[0][0].startsWith("\uFEFF")).toBe(false);
    expect(units).toEqual({ Alpha: { name: "Alpha", d: "M0 0 Z" } });
    parse.mockRestore();
  });

  it("returns an empty object for an SVG without paths", () => {
    expect(parseSvgUnits(svg(""))).toEqual({});
  });
});

describe("buildRegionMap", () => {
  const source = {
    svg: svg(`
      <path id="A1" title="Alpha" d="M0 0 Z" />
      <path id="B1" title="Beta" d="M1 1 Z" />
    `),
  };

  it("fills in the defaults for a minimal config", () => {
    const map = buildRegionMap({ viewBox: "0 0 10 10", load: async () => source }, source);

    expect(map).toEqual({
      viewBox: "0 0 10 10",
      units: { Alpha: { name: "Alpha", d: "M0 0 Z" }, Beta: { name: "Beta", d: "M1 1 Z" } },
      labels: {},
      viewLabels: {},
      viewDisplay: {},
      outlines: {},
      neighbours: {},
      insets: [],
      labelsBesideShapes: true,
      labelScale: 1,
      size: "default",
      labelsOnPhones: true,
    });
  });

  it("renames units, and keeps the generated outlines and insets", () => {
    const outlines = {
      viewBox: "0 0 10 10",
      views: { zones: { Both: "M0 0 L1 1 Z" } },
      neighbours: { zones: { Both: [] } },
      insets: [{ x: 0, y: 0, width: 5, height: 5 }],
    };
    const config: RegionMapConfig = {
      viewBox: "0 0 10 10",
      load: async () => source,
      keyBy: "id",
      unitNames: { A1: "Álpha", Missing: "Ignored" },
    };

    const map = buildRegionMap(config, { ...source, outlines });

    expect(map.units).toEqual({
      A1: { name: "Álpha", d: "M0 0 Z" },
      B1: { name: "Beta", d: "M1 1 Z" },
    });
    expect(map.outlines).toEqual(outlines.views);
    expect(map.insets).toEqual(outlines.insets);
    expect(map.neighbours).toEqual(outlines.neighbours);
  });
});

describe("hasRegionMap and getMapConfig", () => {
  it.each(["AU", "CZ", "ES", "PL"])("find a map for %s", (id) => {
    expect(hasRegionMap(id)).toBe(true);
    expect(getMapConfig(id)).toBe(MAP_CONFIGS[id]);
  });

  it("find nothing for a country without a map", () => {
    const country = countries.find((c) => !hasRegionMap(c.id))!;
    expect(hasRegionMap(country.id)).toBe(false);
    expect(getMapConfig(country.id)).toBeUndefined();
  });

  it("are case-sensitive (country ids are uppercase)", () => {
    expect(hasRegionMap("pl")).toBe(false);
  });

  it("find nothing for an empty id", () => {
    expect(hasRegionMap("")).toBe(false);
  });
});

describe("loadRegionMap", () => {
  it("resolves to undefined for a country without a map", async () => {
    await expect(loadRegionMap("XX")).resolves.toBeUndefined();
  });

  it("loads the configured viewBox and the parsed units with labels", async () => {
    const map = await loadRegionMap("AU");

    expect(map?.viewBox).toBe("0 0 500 600");
    expect(map?.labels["New South Wales"]).toMatchObject({ label: "NSW" });
    expect(map?.units["New South Wales"].d).not.toBe("");
  });

  it("loads each map once and returns the same promise on later calls", () => {
    expect(loadRegionMap("PL")).toBe(loadRegionMap("PL"));
  });

  it("resolves to undefined, with a warning, when the map's files fail to load", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    MAP_CONFIGS.XF = { viewBox: "0 0 1 1", load: () => Promise.reject(new Error("offline")) };

    await expect(loadRegionMap("XF")).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("XF"), expect.any(Error));

    delete MAP_CONFIGS.XF;
    warn.mockRestore();
  });

  it("downloads the map again on the next call after a failed load", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const load = vi
      .fn<RegionMapConfig["load"]>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ svg: svg(`<path title="Alpha" d="M0 0 Z" />`) });
    MAP_CONFIGS.XR = { viewBox: "0 0 1 1", load };

    await expect(loadRegionMap("XR")).resolves.toBeUndefined();
    expect(peekRegionMap("XR")).toBeUndefined();
    const retried = await loadRegionMap("XR");

    expect(load).toHaveBeenCalledTimes(2);
    expect(retried?.units.Alpha.d).toBe("M0 0 Z");
    expect(peekRegionMap("XR")).toBe(retried);

    delete MAP_CONFIGS.XR;
    warn.mockRestore();
  });

  it("keeps a country without a map cached", async () => {
    const first = loadRegionMap("XN");

    expect(loadRegionMap("XN")).toBe(first);
    await expect(first).resolves.toBeUndefined();
    expect(loadRegionMap("XN")).toBe(first);
    expect(peekRegionMap("XN")).toBeNull();
  });
});

// The five maps that existed before map views must load exactly as before: the
// fixture holds their region names and a hash of their path data, taken from
// main before maps were loaded on demand.
describe.each(Object.entries(mainMaps))("the %s map, as on main", (id, expected) => {
  it("loads the same region names and path data", async () => {
    const map = (await loadRegionMap(id))!;
    const names = Object.keys(map.units).sort();
    const text = names.map((name) => `${name}\n${map.units[name].d}\n`).join("");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");

    expect(names).toEqual(expected.names);
    for (const name of names) expect(map.units[name].name, `${id} ${name}`).toBe(name);
    expect(hash, `${id} path data`).toBe(expected.pathsSha256);
  });
});

// Data integrity for maps whose units are the country's regions (no map
// views): a region only appears on the map when its name exactly matches an
// SVG <path title>. RegionMap only warns about mismatches in dev, so these
// checks make the same mistakes (typos, accents, whitespace) fail CI.
// Maps with views are checked in mapViews.test.ts.
describe.each(Object.keys(MAP_CONFIGS))("region map data for %s", (id) => {
  const config = MAP_CONFIGS[id];
  const country = countries.find((c) => c.id === id);
  const regionNames = country?.regions?.map((region) => region.name) ?? [];
  const unitKeys = async () => Object.keys(parseSvgUnits((await config.load()).svg, config.keyBy));

  it("belongs to an existing country with regions", () => {
    expect(country, `${id} is not in the country data`).toBeDefined();
    expect(regionNames.length, `${id} has a map but no regions`).toBeGreaterThan(0);
  });

  it.runIf(!country?.mapViews)("has a map shape for every region", async () => {
    const shapes = new Set(await unitKeys());
    for (const name of regionNames) {
      expect(shapes.has(name), `${id} region "${name}" has no SVG <path title>`).toBe(true);
    }
  });

  it.runIf(!country?.mapViews)("has a region for every map shape", async () => {
    const regions = new Set(regionNames);
    for (const name of await unitKeys()) {
      expect(regions.has(name), `${id} SVG shape "${name}" has no region in the country data`).toBe(true);
    }
  });

  it("only configures labels and names for existing map units", async () => {
    const units = new Set(await unitKeys());
    for (const [key, { label }] of Object.entries(config.labels ?? {})) {
      expect(units.has(key), `${id} label for "${key}" matches no SVG shape`).toBe(true);
      expect(label.trim(), `${id} label for "${key}"`).not.toBe("");
    }
    for (const [key, name] of Object.entries(config.unitNames ?? {})) {
      expect(units.has(key), `${id} name for "${key}" matches no SVG shape`).toBe(true);
      expect(name.trim(), `${id} name for "${key}"`).not.toBe("");
    }
  });

  it("has a viewBox of 4 numbers with a positive width and height", () => {
    const parts = config.viewBox.trim().split(/\s+/).map(Number);
    expect(parts, `${id} viewBox "${config.viewBox}"`).toHaveLength(4);
    expect(parts.every(Number.isFinite), `${id} viewBox "${config.viewBox}"`).toBe(true);
    expect(parts[2], `${id} viewBox width`).toBeGreaterThan(0);
    expect(parts[3], `${id} viewBox height`).toBeGreaterThan(0);
  });

  it("matches the generated viewBox, for generated maps", async () => {
    const { outlines } = await config.load();
    if (outlines) expect(config.viewBox, `${id} viewBox`).toBe(outlines.viewBox);
  });

  it("has no NaN or Infinity in its shape data", async () => {
    // Browsers stop drawing a path at an invalid number and log an error.
    // amCharts' Senegal map shipped with a stray "L0,NaN" point.
    const { svg } = await config.load();
    for (const [key, unit] of Object.entries(parseSvgUnits(svg, config.keyBy))) {
      expect(unit.d, `${id} SVG shape "${key}" d`).not.toMatch(/NaN|Infinity/);
    }
  });
});
