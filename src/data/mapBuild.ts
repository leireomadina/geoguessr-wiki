/**
 * Build-time map generation, run with `pnpm maps:build` (scripts/build-maps.ts).
 * Not imported by the app, so neither this file nor polygon-clipping ships in
 * the bundle.
 *
 * For each map in MAP_BUILDS it reads the untouched amCharts SVG and writes:
 * - a copy of the SVG with the configured fixes (paths dropped or moved), which
 *   is the file the app loads;
 * - a JSON file with what the app can't cheaply work out at runtime: one merged
 *   outline per multi-unit zone of every map view (a polygon union, so a zone
 *   has one border around it and no inner ones), the inset frames, and the
 *   viewBox that fits the result.
 *
 * Both files are checked in. mapBuild.test.ts fails when they are out of date
 * with the source SVG or the views in the country data, so changing a view
 * means editing the data and running `pnpm maps:build`, with no code change.
 */
import polygonClipping from "polygon-clipping";
import type { MultiPolygon, Pair, Polygon, Ring } from "polygon-clipping";
import type { MapView } from "@/types/country";
import type { MapOutlines } from "@/types/regionMap";

export interface MapBuildSpec {
  countryId: string;
  /** The amCharts SVG as downloaded, repo-relative. */
  source: string;
  /** The generated SVG the app loads, repo-relative. */
  output: string;
  /** The generated outlines JSON, repo-relative. */
  outlines: string;
  /** Ids of source paths to leave out. */
  drop?: string[];
  /** Units moved by (dx, dy) in viewBox units, e.g. into an inset. */
  moves?: { units: string[]; dx: number; dy: number }[];
  /** Units that get a decorative frame round them (an inset). */
  frame?: { units: string[]; padding: number };
  /** Space left round the content when computing the viewBox. */
  margin: number;
}

export const MAP_BUILDS: MapBuildSpec[] = [
  {
    // amCharts draws the Canaries at the lower right below a "divider" line,
    // and Ceuta and Melilla (enlarged) far south of their real place. The wiki
    // drops the divider and moves them:
    // - the Canaries up into a compact framed inset to the right of Melilla,
    //   below Almería and Murcia, near where amCharts had them;
    // - Ceuta and Melilla to their real place on the North African coast,
    //   from the file's Mercator bounds (<amcharts:ammap>: longitudes -9.30 to
    //   4.31 over x 271.95 to 689.6, top latitude 43.79 at y 0). Ceuta (35.89 N,
    //   5.32 W) lands at about (394, 316) and Melilla (35.29 N, 2.94 W) at about
    //   (467, 339). Ceuta's drawn shape is much bigger than the real city, so
    //   its top sits just south of Tarifa (y 311.8) instead of on its real
    //   latitude, to keep it off Andalusia.
    countryId: "ES",
    source: "src/assets/maps/sources/spainProvincesLow.svg",
    output: "src/assets/maps/generated/spainProvinces.svg",
    outlines: "src/assets/maps/generated/spainProvinces.outlines.json",
    drop: ["divider"],
    moves: [
      { units: ["ES-GC", "ES-TF"], dx: 50, dy: -86 },
      { units: ["ES-CE"], dx: 85, dy: -71 },
      { units: ["ES-ML"], dx: 116, dy: -82 },
    ],
    frame: { units: ["ES-GC", "ES-TF"], padding: 6 },
    margin: 5,
  },
];

type Point = [number, number];

// Any command letter (so unsupported ones reach the error below) or a number
const TOKEN = /[A-DF-Za-df-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g;

/**
 * Turns path data into closed rings of absolute points. amCharts maps only use
 * straight lines (M, L, H, V, Z and their relative forms); anything else throws,
 * so a new map with curves fails loudly instead of being merged wrongly.
 */
export function pathToRings(pathData: string): Point[][] {
  const tokens = pathData.match(TOKEN) ?? [];
  const rings: Point[][] = [];
  let ring: Point[] = [];
  let command = "";
  let x = 0;
  let y = 0;
  let index = 0;
  const next = () => Number(tokens[index++]);

  while (index < tokens.length) {
    if (/[a-z]/i.test(tokens[index])) command = tokens[index++];

    switch (command) {
      case "M":
      case "m": {
        const relative = command === "m";
        const nx = next();
        const ny = next();
        x = relative ? x + nx : nx;
        y = relative ? y + ny : ny;
        ring = [[x, y]];
        rings.push(ring);
        // Extra coordinate pairs after a move are line-tos
        command = relative ? "l" : "L";
        break;
      }
      case "L":
        x = next();
        y = next();
        ring.push([x, y]);
        break;
      case "l":
        x += next();
        y += next();
        ring.push([x, y]);
        break;
      case "H":
        x = next();
        ring.push([x, y]);
        break;
      case "h":
        x += next();
        ring.push([x, y]);
        break;
      case "V":
        y = next();
        ring.push([x, y]);
        break;
      case "v":
        y += next();
        ring.push([x, y]);
        break;
      case "Z":
      case "z":
        [x, y] = ring[0] ?? [x, y];
        break;
      default:
        throw new Error(`Unsupported path command "${command || tokens[index]}"`);
    }
  }

  return rings.filter((points) => points.length >= 3);
}

const formatNumber = (value: number) => String(Math.round(value * 100) / 100);

/** Writes polygons back as compact absolute path data, one closed sub-path per ring. */
export function polygonsToPath(polygons: MultiPolygon): string {
  return polygons
    .flatMap((polygon) =>
      polygon.map((ring) => {
        // polygon-clipping repeats the first point at the end; Z closes the ring instead
        const points = ring.slice(0, -1);
        return (
          points.map(([px, py], i) => `${i === 0 ? "M" : "L"}${formatNumber(px)},${formatNumber(py)}`).join("") + "Z"
        );
      }),
    )
    .join("");
}

/**
 * Moves path data by (dx, dy). Only absolute coordinates change, so the rest of
 * the path (relative steps) is kept as it is.
 */
export function translatePath(pathData: string, dx: number, dy: number): string {
  const tokens = pathData.match(TOKEN) ?? [];
  const parts: string[] = [];
  let command = "";
  let index = 0;
  let first = true;
  const next = () => Number(tokens[index++]);

  while (index < tokens.length) {
    if (/[a-z]/i.test(tokens[index])) {
      command = tokens[index++];
      parts.push(command);
      if (command === "Z" || command === "z") continue;
    } else if (parts.length > 0 && !/[a-z]$/i.test(parts[parts.length - 1])) {
      parts.push(" ");
    }

    switch (command) {
      case "M":
      case "L":
        parts.push(`${formatNumber(next() + dx)},${formatNumber(next() + dy)}`);
        break;
      case "m":
        // A leading relative move is absolute (SVG spec)
        parts.push(
          first
            ? `${formatNumber(next() + dx)},${formatNumber(next() + dy)}`
            : `${formatNumber(next())},${formatNumber(next())}`,
        );
        break;
      case "l":
        parts.push(`${formatNumber(next())},${formatNumber(next())}`);
        break;
      case "H":
        parts.push(formatNumber(next() + dx));
        break;
      case "V":
        parts.push(formatNumber(next() + dy));
        break;
      case "h":
      case "v":
        parts.push(formatNumber(next()));
        break;
      default:
        throw new Error(`Unsupported path command "${command || tokens[index]}"`);
    }
    first = false;
  }

  return parts.join("");
}

// A unit's own shape: its rings combined even-odd, so a ring inside another is
// a hole (an enclave such as Treviño inside Álava) and the others are islands.
function unitPolygon(pathData: string): MultiPolygon {
  const rings = pathToRings(pathData).map((points): Ring => points);
  const [firstRing, ...otherRings] = rings;
  return polygonClipping.xor([firstRing], ...otherRings.map((ring) => [ring]));
}

// Neighbouring units in amCharts files don't share exactly the same border
// points, so a plain union leaves thin gaps along the borders it removes. A gap
// closed on all sides is a hole; one that opens onto the zone's edge is a crack
// in the outer ring, which the outline then follows deep into the zone as a
// stray black line. Merging therefore "closes" the union: it grows the shape by
// half of GAP_WIDTH and shrinks it back, which fills every gap narrower than
// GAP_WIDTH and moves the real border by at most half of it (well under a pixel).
export const GAP_WIDTH = 0.6;

// The area swept by a segment moved round a square of side GAP_WIDTH: the
// convex hull of the square's corners at both ends.
function sweptSegment([ax, ay]: Pair, [bx, by]: Pair): Polygon {
  const r = GAP_WIDTH / 2;
  const corners: Pair[] = [];
  for (const [x, y] of [
    [ax, ay],
    [bx, by],
  ]) {
    for (const dx of [-r, r]) for (const dy of [-r, r]) corners.push([x + dx, y + dy]);
  }
  corners.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const turn = (o: Pair, p: Pair, q: Pair) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const half = (points: Pair[]) => {
    const chain: Pair[] = [];
    for (const point of points) {
      while (chain.length >= 2 && turn(chain[chain.length - 2], chain[chain.length - 1], point) <= 0) chain.pop();
      chain.push(point);
    }
    return chain.slice(0, -1);
  };
  const hull = [...half(corners), ...half([...corners].reverse())];
  return [[...hull, hull[0]]];
}

// The band of width GAP_WIDTH centred on every edge of the shape
const borderBand = (shape: MultiPolygon): Polygon[] =>
  shape.flatMap((polygon) => polygon.flatMap((ring) => ring.slice(1).map((point, i) => sweptSegment(ring[i], point))));

const ringArea = (ring: Ring) => {
  let doubled = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    doubled += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return Math.abs(doubled / 2);
};

const shapeArea = (shape: MultiPolygon) =>
  shape.reduce((sum, [outer, ...holes]) => sum + ringArea(outer) - holes.reduce((h, hole) => h + ringArea(hole), 0), 0);

/**
 * Merges units into one outline, closing the gaps left between them. A hole
 * that is left is kept only when units outside the zone (`outside`) cover most
 * of it, as at a real enclave such as Treviño; any other hole is a wider gap
 * between the zone's own units and is filled.
 */
export function mergeUnits(pathData: string[], outside: string[] = []): string {
  const shapes = pathData.map(unitPolygon);
  const [firstShape, ...otherShapes] = shapes;
  const merged = polygonClipping.union(firstShape, ...otherShapes);
  const grown = polygonClipping.union(merged, ...borderBand(merged));
  const closed = polygonClipping.difference(grown, ...borderBand(grown));

  // Closing also rounds off the coast's concave corners. Only what it added
  // between two different units is a gap; the rest is dropped, so the coast
  // stays exactly as drawn.
  const unitRings = shapes.map((shape) => shape.flat());
  const touches = (piece: Polygon, rings: Ring[]) =>
    piece[0].some((point) => rings.some((ring) => onRing(point, ring)));
  const gaps = polygonClipping
    .difference(closed, merged)
    .filter((piece) => unitRings.filter((rings) => touches(piece, rings)).length >= 2);
  const filled = polygonClipping.union(merged, ...gaps);

  let outsideShapes: MultiPolygon[] | undefined;
  const isEnclave = (hole: Ring) =>
    (outsideShapes ??= outside.map(unitPolygon)).reduce(
      (covered, shape) => covered + shapeArea(polygonClipping.intersection([hole], shape)),
      0,
    ) >
    ringArea(hole) / 2;
  return polygonsToPath(filled.map(([outer, ...holes]) => [outer, ...holes.filter(isEnclave)]));
}

// Whether a point lies on a ring's border (to within rounding)
function onRing([x, y]: Pair, ring: Ring): boolean {
  for (let i = 0; i < ring.length - 1; i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const length = dx * dx + dy * dy;
    const t = length ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length)) : 0;
    if (Math.hypot(x - ax - t * dx, y - ay - t * dy) < 0.01) return true;
  }
  return false;
}

// Two units are neighbours when their borders come this close (in viewBox
// units): amCharts' shared borders don't match exactly, so "touching" needs a
// tolerance. Small enough that units across the sea never count.
export const NEIGHBOUR_DISTANCE = 0.75;

/** Unit key -> the units whose borders touch it. */
export function findUnitNeighbours(unitPaths: Record<string, string>): Map<string, Set<string>> {
  const cell = (value: number) => Math.floor(value / NEIGHBOUR_DISTANCE);
  const grid = new Map<string, { unit: string; point: Point }[]>();
  const neighbours = new Map<string, Set<string>>(Object.keys(unitPaths).map((unit) => [unit, new Set<string>()]));

  for (const [unit, pathData] of Object.entries(unitPaths)) {
    for (const point of pathToRings(pathData).flat()) {
      const key = `${cell(point[0])},${cell(point[1])}`;
      const bucket = grid.get(key) ?? [];
      bucket.push({ unit, point });
      grid.set(key, bucket);
    }
  }

  for (const [key, bucket] of grid) {
    const [cx, cy] = key.split(",").map(Number);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (const other of grid.get(`${cx + dx},${cy + dy}`) ?? []) {
          for (const { unit, point } of bucket) {
            if (unit === other.unit) continue;
            const distance = Math.hypot(point[0] - other.point[0], point[1] - other.point[1]);
            if (distance <= NEIGHBOUR_DISTANCE) {
              neighbours.get(unit)!.add(other.unit);
            }
          }
        }
      }
    }
  }

  return neighbours;
}

interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function boundsOf(pathData: string[]): Bounds {
  const points = pathData.flatMap((d) => pathToRings(d).flat());
  return {
    minX: Math.min(...points.map(([px]) => px)),
    minY: Math.min(...points.map(([, py]) => py)),
    maxX: Math.max(...points.map(([px]) => px)),
    maxY: Math.max(...points.map(([, py]) => py)),
  };
}

const PATH_ELEMENT = /^[ \t]*<path\b[^>]*\/>[ \t]*\r?\n?/gm;
const attribute = (element: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(element)?.[1];

/**
 * Builds one map: the fixed SVG and its outlines. Pure, so the test can rebuild
 * the map in memory and compare it with the checked-in files.
 */
export function buildMap(
  spec: MapBuildSpec,
  sourceSvg: string,
  views: MapView[] = [],
): { svg: string; outlines: MapOutlines } {
  const drop = new Set(spec.drop ?? []);
  const moves = new Map((spec.moves ?? []).flatMap((move) => move.units.map((unit) => [unit, move] as const)));
  const unitPaths: Record<string, string> = {};

  const svg = sourceSvg
    .replace(PATH_ELEMENT, (element) => {
      const id = attribute(element, "id");
      if (id && drop.has(id)) return "";

      const pathData = attribute(element, "d");
      if (!id || !pathData) return element;

      const move = moves.get(id);
      if (move) {
        const movedData = translatePath(pathData, move.dx, move.dy);
        unitPaths[id] = movedData;
        return element.replace(` d="${pathData}"`, ` d="${movedData}"`);
      }

      unitPaths[id] = pathData;
      return element;
    })
    .replace(
      /(<!--[^]*?-->)/,
      `$1\n<!-- Generated from ${spec.source} by \`pnpm maps:build\` (src/data/mapBuild.ts). Do not edit by hand. -->`,
    );

  const outlineViews: MapOutlines["views"] = {};
  const neighbourViews: MapOutlines["neighbours"] = {};
  const unitNeighbours = findUnitNeighbours(unitPaths);
  for (const view of views) {
    // Which zones touch, so the map can give neighbours clearly different hues
    if (view.zones) {
      const zoneOf = new Map(view.zones.flatMap((zone) => zone.units.map((unit) => [unit, zone.name] as const)));
      neighbourViews[view.id] = Object.fromEntries(
        view.zones.map((zone) => {
          const touching = new Set(
            zone.units.flatMap((unit) => [...(unitNeighbours.get(unit) ?? [])].map((other) => zoneOf.get(other))),
          );
          return [
            zone.name,
            view.zones!.map((other) => other.name).filter((name) => name !== zone.name && touching.has(name)),
          ];
        }),
      );
    }

    for (const zone of view.zones ?? []) {
      if (zone.units.length < 2) continue;
      const zonePaths = zone.units.map((unit) => {
        const pathData = unitPaths[unit];
        if (!pathData) throw new Error(`${spec.countryId} ${view.id}/${zone.name}: no unit "${unit}"`);
        return pathData;
      });
      outlineViews[view.id] ??= {};
      const outsidePaths = Object.entries(unitPaths)
        .filter(([unit]) => !zone.units.includes(unit))
        .map(([, pathData]) => pathData);
      outlineViews[view.id][zone.name] = mergeUnits(zonePaths, outsidePaths);
    }
  }

  const insets: MapOutlines["insets"] = [];
  if (spec.frame) {
    const bounds = boundsOf(spec.frame.units.map((unit) => unitPaths[unit]));
    const padding = spec.frame.padding;
    insets.push({
      x: Number(formatNumber(bounds.minX - padding)),
      y: Number(formatNumber(bounds.minY - padding)),
      width: Number(formatNumber(bounds.maxX - bounds.minX + 2 * padding)),
      height: Number(formatNumber(bounds.maxY - bounds.minY + 2 * padding)),
    });
  }

  // The viewBox fits every unit and frame, plus the margin, in whole units.
  const content = boundsOf(Object.values(unitPaths));
  for (const inset of insets) {
    content.minX = Math.min(content.minX, inset.x);
    content.minY = Math.min(content.minY, inset.y);
    content.maxX = Math.max(content.maxX, inset.x + inset.width);
    content.maxY = Math.max(content.maxY, inset.y + inset.height);
  }
  const minX = Math.floor(content.minX - spec.margin);
  const minY = Math.floor(content.minY - spec.margin);
  const viewBox = [
    minX,
    minY,
    Math.ceil(content.maxX + spec.margin) - minX,
    Math.ceil(content.maxY + spec.margin) - minY,
  ].join(" ");

  return {
    svg,
    outlines: {
      viewBox,
      views: outlineViews,
      neighbours: neighbourViews,
      insets,
    },
  };
}

/** The outlines file's exact text, so the script and the test agree byte for byte. */
export const serializeOutlines = (outlines: MapOutlines) => `${JSON.stringify(outlines, null, 2)}\n`;
