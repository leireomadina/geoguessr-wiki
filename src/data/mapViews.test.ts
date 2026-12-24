import { describe, expect, it } from "vitest";
import { countries } from "@/data/countries";
import { buildAreas, getMapViews, IMPLICIT_VIEW_ID, listNames, resolveView } from "@/data/mapViews";
import { loadRegionMap, MAP_CONFIGS } from "@/data/regionMaps";
import type { Country, MapView } from "@/types/country";
import type { RegionMap } from "@/types/regionMap";

const baseCountry: Country = {
  id: "XA",
  name: "Fixtureland",
  continent: "Europe",
  difficulty: "easy",
  drivingSide: "right",
  studyLinks: [],
  regions: [{ name: "Alpha" }, { name: "Beta" }],
};

const views: MapView[] = [
  { id: "zones", name: "Zones", zones: [{ name: "Both", units: ["A1", "B1"] }] },
  { id: "units", name: "Units" },
];

const map: RegionMap = {
  viewBox: "0 0 10 10",
  units: {
    B1: { name: "Beta", d: "M1 1 Z" },
    A1: { name: "Alpha", d: "M0 0 Z" },
  },
  labels: { A1: { label: "A" } },
  viewLabels: { zones: { Both: { label: "B+A", labelPosition: { x: 1, y: 2 } } } },
  viewDisplay: {},
  outlines: { zones: { Both: "M0 0 L1 1 Z" } },
  neighbours: {},
  insets: [],
  labelsBesideShapes: true,
  labelScale: 1,
  size: "default",
  labelsOnPhones: true,
};

describe("listNames", () => {
  it.each([
    [[], ""],
    [["Girona"], "Girona"],
    [["Girona", "Lleida"], "Girona and Lleida"],
    [["Huesca", "Girona", "Lleida"], "Huesca, Girona and Lleida"],
  ])("joins %j as %j", (names, expected) => {
    expect(listNames(names)).toBe(expected);
  });
});

describe("getMapViews", () => {
  it("builds one view from the regions for a country without map views", () => {
    expect(getMapViews(baseCountry)).toEqual([
      {
        id: IMPLICIT_VIEW_ID,
        name: "Regions",
        regionCards: true,
        zones: [
          { name: "Alpha", units: ["Alpha"] },
          { name: "Beta", units: ["Beta"] },
        ],
      },
    ]);
  });

  it("builds an empty view for a country without regions", () => {
    expect(getMapViews({ ...baseCountry, regions: undefined })[0].zones).toEqual([]);
  });

  it("returns the country's own views when it has some", () => {
    expect(getMapViews({ ...baseCountry, mapViews: views })).toBe(views);
  });
});

describe("resolveView", () => {
  const country = { ...baseCountry, mapViews: views, defaultView: "units" };

  it("picks the view named in the URL", () => {
    expect(resolveView(country, views, "zones").id).toBe("zones");
  });

  it.each([null, "", "nope"])("falls back to the default view for %j", (requested) => {
    expect(resolveView(country, views, requested).id).toBe("units");
  });

  it("falls back to the first view without a default", () => {
    expect(resolveView({ ...country, defaultView: undefined }, views, null).id).toBe("zones");
  });
});

describe("buildAreas", () => {
  it("draws a zone from its units, with its outline and label", () => {
    expect(buildAreas(map, views[0])).toEqual([
      {
        name: "Both",
        label: "B+A",
        labelPosition: { x: 1, y: 2 },
        units: [
          { key: "A1", name: "Alpha", d: "M0 0 Z" },
          { key: "B1", name: "Beta", d: "M1 1 Z" },
        ],
        outline: "M0 0 L1 1 Z",
        notes: [],
      },
    ]);
  });

  it("makes every unit an area in a base view, in name order, with unit labels", () => {
    const areas = buildAreas(map, views[1]);

    expect(areas.map((area) => [area.name, area.label])).toEqual([
      ["Alpha", "A"],
      ["Beta", "Beta"],
    ]);
    expect(areas[0].outline).toBeUndefined();
  });

  it("attaches the view's notes to the areas holding those units", () => {
    const view = { ...views[0], notes: { B1: "Mixed" } };

    expect(buildAreas(map, view)[0].notes).toEqual([{ units: ["Beta"], note: "Mixed" }]);
  });

  describe("groups units that share a note", () => {
    const keys = ["U1", "U2", "U3", "U4", "U5"];
    const fiveUnits: RegionMap = {
      ...map,
      units: Object.fromEntries(keys.map((key, i) => [key, { name: `Unit ${i + 1}`, d: "M0 0 Z" }])),
    };
    // The zone lists its units out of key order, so grouping must follow it
    const zone = { name: "Zone", units: ["U3", "U1", "U5", "U2", "U4"] };
    const notesFor = (notes: Record<string, string>) =>
      buildAreas(fiveUnits, { id: "z", name: "Z", zones: [zone], notes })[0].notes;

    it("keeps a note on one unit as it is", () => {
      expect(notesFor({ U2: "Alone." })).toEqual([{ units: ["Unit 2"], note: "Alone." }]);
    });

    it("shows a note two units share once, naming both in zone order", () => {
      expect(notesFor({ U1: "Same.", U3: "Same." })).toEqual([{ units: ["Unit 3", "Unit 1"], note: "Same." }]);
    });

    it("shows a note three units share once", () => {
      expect(notesFor({ U2: "Same.", U4: "Same.", U5: "Same." })).toEqual([
        { units: ["Unit 5", "Unit 2", "Unit 4"], note: "Same." },
      ]);
    });

    it("keeps different notes apart, ordered by each one's first unit", () => {
      expect(notesFor({ U1: "Pyrenean.", U2: "Steppe.", U3: "Mixed. Pyrenean.", U4: "Pyrenean." })).toEqual([
        { units: ["Unit 3"], note: "Mixed. Pyrenean." },
        { units: ["Unit 1", "Unit 4"], note: "Pyrenean." },
        { units: ["Unit 2"], note: "Steppe." },
      ]);
    });
  });

  it("keeps an area whose units aren't on the map, with no units", () => {
    const view: MapView = { id: "x", name: "X", zones: [{ name: "Ghost", units: ["Nope"] }] };

    expect(buildAreas(map, view)[0]).toMatchObject({ name: "Ghost", label: "Ghost", units: [] });
  });
});

// Data integrity for every country with map views: views can only be data
// changes if mistakes in that data fail CI.
describe.each(countries.filter((c) => c.mapViews))("map views of $id", (country) => {
  const countryViews = country.mapViews!;
  const config = MAP_CONFIGS[country.id];
  const loadMap = async () => (await loadRegionMap(country.id))!;

  it("has a map", () => {
    expect(config, `${country.id} has map views but no map`).toBeDefined();
  });

  it("has unique view ids and names, and a default view that exists", () => {
    expect(new Set(countryViews.map((view) => view.id)).size).toBe(countryViews.length);
    expect(new Set(countryViews.map((view) => view.name)).size).toBe(countryViews.length);
    if (country.defaultView) {
      expect(
        countryViews.map((view) => view.id),
        `${country.id} defaultView`,
      ).toContain(country.defaultView);
    }
  });

  it("names every unit of the map", async () => {
    const units = (await loadMap()).units;
    for (const key of Object.keys(units)) {
      expect(config.unitNames?.[key], `${country.id} unitNames["${key}"]`).toBeTruthy();
    }
  });

  describe.each(countryViews)("view $id", (view) => {
    it("puts every unit of the map in exactly one zone, using only existing units", async () => {
      if (!view.zones) return;
      const units = Object.keys((await loadMap()).units);
      const seen = new Map<string, string>();

      for (const zone of view.zones) {
        expect(zone.units.length, `${country.id} ${view.id}/${zone.name} has no units`).toBeGreaterThan(0);
        for (const unit of zone.units) {
          expect(units, `${country.id} ${view.id}/${zone.name}: unknown unit`).toContain(unit);
          expect(seen.get(unit), `${country.id} ${view.id}: ${unit} is in two zones`).toBeUndefined();
          seen.set(unit, zone.name);
        }
      }
      expect([...seen.keys()].sort(), `${country.id} ${view.id}: units in no zone`).toEqual([...units].sort());
    });

    it("has unique zone names", () => {
      const names = view.zones?.map((zone) => zone.name) ?? [];
      expect(new Set(names).size, `${country.id} ${view.id} zone names`).toBe(names.length);
    });

    it("only has notes on units in the view", async () => {
      const units = new Set(
        view.zones ? view.zones.flatMap((zone) => zone.units) : Object.keys((await loadMap()).units),
      );
      for (const [unit, note] of Object.entries(view.notes ?? {})) {
        expect(units.has(unit), `${country.id} ${view.id}: note on unknown unit ${unit}`).toBe(true);
        expect(note.trim(), `${country.id} ${view.id}: note on ${unit}`).not.toBe("");
      }
    });

    it("matches every region card to a zone, when the cards belong to it", () => {
      if (!view.regionCards) return;
      const zones = new Set(view.zones?.map((zone) => zone.name));
      for (const region of country.regions ?? []) {
        expect(zones.has(region.name), `${country.id} region "${region.name}" has no zone`).toBe(true);
      }
    });
  });

  it("only configures labels and display settings for existing views and zones", () => {
    const zonesByView = new Map(countryViews.map((view) => [view.id, view.zones]));
    for (const [viewId, labels] of Object.entries(config.viewLabels ?? {})) {
      const zones = zonesByView.get(viewId);
      expect(zonesByView.has(viewId), `${country.id} viewLabels for unknown view ${viewId}`).toBe(true);
      for (const zoneName of Object.keys(labels)) {
        expect(
          zones?.some((zone) => zone.name === zoneName),
          `${country.id} ${viewId} label for "${zoneName}"`,
        ).toBe(true);
      }
    }
    for (const viewId of Object.keys(config.viewDisplay ?? {})) {
      expect(zonesByView.has(viewId), `${country.id} viewDisplay for unknown view ${viewId}`).toBe(true);
    }
  });

  it("has exactly one view with the region cards, when the country has regions", () => {
    if (!country.regions?.length) return;
    expect(countryViews.filter((view) => view.regionCards)).toHaveLength(1);
  });
});
