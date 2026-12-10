import type { Country, MapView } from "@/types/country";
import type { RegionLabel, RegionMap } from "@/types/regionMap";

/** The id of the one view built for a country without `mapViews`. */
export const IMPLICIT_VIEW_ID = "regions";

/**
 * A country's map views. A country without `mapViews` gets one view built from
 * its `regions` (each region is one unit of the map, keyed by its name), so it
 * behaves exactly as before map views existed.
 */
export function getMapViews(country: Country): MapView[] {
  if (country.mapViews?.length) return country.mapViews;

  return [
    {
      id: IMPLICIT_VIEW_ID,
      name: "Regions",
      regionCards: true,
      zones: (country.regions ?? []).map((region) => ({
        name: region.name,
        units: [region.name],
      })),
    },
  ];
}

/** The view named by `?view=`, or the country's default view for a missing or unknown value. */
export function resolveView(country: Country, views: MapView[], requestedId: string | null): MapView {
  return (
    views.find((view) => view.id === requestedId) ?? views.find((view) => view.id === country.defaultView) ?? views[0]
  );
}

/** One base unit of an area, ready to draw. */
export interface AreaUnit {
  key: string;
  name: string;
  d: string;
}

/**
 * One selectable area of a view: a zone, or a single unit in a base view.
 * - `units`: the unit shapes it is drawn from (empty if none is on the map).
 * - `outline`: the merged outline of a multi-unit area, when generated.
 * - `notes`: the view's notes for the area's units. Units with exactly the
 *   same note share one entry, with their names in the area's unit order;
 *   entries follow the order of each one's first unit.
 */
export interface MapArea extends RegionLabel {
  name: string;
  units: AreaUnit[];
  outline?: string;
  notes: { units: string[]; note: string }[];
}

/** Joins names into a list for reading: "A", "A and B", "A, B and C". */
export function listNames(names: string[]): string {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Turns a view into the areas the map draws, in the view's order. */
export function buildAreas(map: RegionMap, view: MapView): MapArea[] {
  const viewLabels = map.viewLabels[view.id] ?? {};
  const unitOf = (key: string): AreaUnit[] =>
    map.units[key] ? [{ key, name: map.units[key].name, d: map.units[key].d }] : [];
  const notesOf = (units: AreaUnit[]) => {
    const byNote = new Map<string, string[]>();
    for (const unit of units) {
      const note = view.notes?.[unit.key];
      if (note) byNote.set(note, [...(byNote.get(note) ?? []), unit.name]);
    }
    return [...byNote].map(([note, names]) => ({ units: names, note }));
  };

  if (!view.zones) {
    // A base view: every unit is its own area, in name order.
    return Object.keys(map.units)
      .map((key) => {
        const units = unitOf(key);
        const name = units[0].name;
        const label: RegionLabel = viewLabels[key] ?? map.labels[key] ?? { label: name };
        return { name, ...label, units, notes: notesOf(units) };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  return view.zones.map((zone) => {
    const units = zone.units.flatMap(unitOf);
    const label: RegionLabel = viewLabels[zone.name] ?? map.labels[zone.name] ?? { label: zone.name };
    return {
      name: zone.name,
      ...label,
      units,
      outline: units.length > 1 ? map.outlines[view.id]?.[zone.name] : undefined,
      notes: notesOf(units),
    };
  });
}
