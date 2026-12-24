/**
 * Label settings for one area on the map:
 * - `label`: text shown near the shape on the map; short acronyms for long names (e.g. "NSW").
 * - `labelPosition` (optional): where to center the label, in the map's viewBox
 *   coordinates. Only for the few labels the automatic placement gets wrong
 *   (e.g. Prague, which sits inside Central Bohemia, or a long zone whose box
 *   centre falls outside it).
 *
 * The label's position and the shape's fill color are otherwise computed
 * automatically (from the shape's center and a warm/cool palette), so there are
 * no per-region CSS classes to maintain.
 */
export interface RegionLabel {
  label: string;
  labelPosition?: { x: number; y: number };
}

/** How much of the row a map takes next to the region panel (see RegionMapConfig). */
export type RegionMapSize = "default" | "half" | "wide";

/**
 * One base unit of a map, as read from the SVG:
 * - `name`: the unit's display name (its `title`, unless the config renames it).
 * - `d`: SVG path data (`d` attribute) copied exactly as-is from the source map.
 */
export interface MapUnit {
  name: string;
  d: string;
}

/**
 * What a generated outlines file holds (see src/data/mapBuild.ts):
 * - `viewBox`: the viewBox that fits the generated map.
 * - `views`: view id -> zone name -> merged outline path, for zones of 2+ units.
 * - `neighbours`: view id -> zone name -> the zones it touches, so neighbours
 *   can get clearly different hues.
 * - `insets`: decorative frames, e.g. round the Canaries.
 */
export interface MapOutlines {
  viewBox: string;
  views: Record<string, Record<string, string>>;
  neighbours: Record<string, Record<string, string[]>>;
  insets: { x: number; y: number; width: number; height: number }[];
}

/**
 * Per-view display settings that override the map-wide ones, plus `labels`:
 * set to false to draw no labels in that view (areas are still named on
 * hover, keyboard focus and in the region panel).
 */
export interface MapViewDisplay {
  labels?: boolean;
  labelsBesideShapes?: boolean;
  labelScale?: number;
  labelsOnPhones?: boolean;
}

/**
 * The loaded, render-ready map for a country:
 * - `viewBox`: `viewBox` attribute (e.g. "0 0 500 600") for the map's root `<svg>`; amCharts SVGs lack one.
 * - `units`: unit key (SVG `title` or `id`, see `keyBy`) -> the unit's name and shape.
 * - `labels`: unit key -> label settings, for views where each unit is its own area.
 * - `viewLabels`: view id -> zone name -> label settings.
 * - `viewDisplay`: view id -> display settings for that view.
 * - `outlines`: view id -> zone name -> merged outline (generated maps only).
 * - `neighbours`: view id -> zone name -> touching zones (generated maps only).
 * - `insets`: decorative inset frames (generated maps only).
 * - `labelsBesideShapes`: whether a label too big for its shape is placed next to it.
 * - `labelScale`: multiplier for every label's font size (1 = default).
 * - `size`: how much of the row the map takes on the country page.
 * - `labelsOnPhones`: whether labels are shown on phone-sized screens.
 */
export interface RegionMap {
  viewBox: string;
  units: Record<string, MapUnit>;
  labels: Record<string, RegionLabel>;
  viewLabels: Record<string, Record<string, RegionLabel>>;
  viewDisplay: Record<string, MapViewDisplay>;
  outlines: MapOutlines["views"];
  neighbours: MapOutlines["neighbours"];
  insets: MapOutlines["insets"];
  labelsBesideShapes: boolean;
  labelScale: number;
  size: RegionMapSize;
  labelsOnPhones: boolean;
}

/**
 * The raw config for a country's map (used to build a RegionMap):
 * - `viewBox`: same `viewBox` attribute that ends up on the loaded map.
 * - `load`: loads the map's files on demand (a dynamic import, so each map is
 *   its own chunk and only downloads on its country's page): the SVG text, and
 *   the generated outlines for maps built by `pnpm maps:build`.
 * - `keyBy` (optional): which `<path>` attribute identifies a unit: "title"
 *   (the region name, the default) or "id" (e.g. "ES-LU", for maps whose views
 *   group units into zones).
 * - `unitNames` (optional): unit key -> display name, when the SVG's `title`
 *   isn't the name the wiki uses (e.g. "Vizcaya" -> "Bizkaia").
 * - `labels`: unit key -> label settings (everything of a RegionLabel).
 *   Optional: when a unit has no entry, its label falls back to its name.
 * - `viewLabels` (optional): view id -> zone name -> label settings.
 * - `viewDisplay` (optional): view id -> display settings for that view.
 * - `labelsBesideShapes` (optional): set to false on dense maps (e.g. Russia)
 *   to hide a label that doesn't fit inside its shape instead of placing it
 *   next to it. Defaults to true.
 * - `labelScale` (optional): shrinks or grows every label, for maps whose
 *   viewBox units are much bigger or smaller on screen (e.g. 0.3 for Russia).
 *   Defaults to 1.
 * - `size` (optional): how much of the row the map takes next to the region
 *   panel, since a landscape map ends up tiny in a third of it:
 *   "default" (a third), "half" (e.g. Senegal, about 1.5:1) or "wide" (about
 *   70%, e.g. Russia, about 3:1). Defaults to "default".
 * - `labelsOnPhones` (optional): set to false on dense maps (e.g. Russia)
 *   whose labels are too small to read on a phone. The selected region's name
 *   still shows in the region panel. Defaults to true.
 */
export interface RegionMapConfig {
  viewBox: string;
  load: () => Promise<{ svg: string; outlines?: MapOutlines }>;
  keyBy?: "title" | "id";
  unitNames?: Record<string, string>;
  labels?: Record<string, RegionLabel>;
  viewLabels?: Record<string, Record<string, RegionLabel>>;
  viewDisplay?: Record<string, MapViewDisplay>;
  labelsBesideShapes?: boolean;
  labelScale?: number;
  size?: RegionMapSize;
  labelsOnPhones?: boolean;
}
