import { describe, expect, it } from "vitest";
import { countries } from "@/data/countries";
import {
  buildMap,
  MAP_BUILDS,
  mergeUnits,
  pathToRings,
  polygonsToPath,
  serializeOutlines,
  translatePath,
} from "@/data/mapBuild";
import type { MapBuildSpec } from "@/data/mapBuild";

// The map files as text, by repo-relative path (e.g. "src/assets/maps/x.svg")
const mapFiles = import.meta.glob<string>("/src/assets/maps/**/*.{svg,json}", {
  query: "?raw",
  import: "default",
  eager: true,
});
const read = (path: string) => {
  const text = mapFiles[`/${path}`];
  if (text === undefined) throw new Error(`No map file ${path}`);
  return text;
};

describe("pathToRings", () => {
  it("reads absolute and relative straight lines into closed rings", () => {
    expect(pathToRings("M0,0L10,0l0,10H0zM20,20h5v5h-5V20Z")).toEqual([
      [
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10],
      ],
      [
        [20, 20],
        [25, 20],
        [25, 25],
        [20, 25],
        [20, 20],
      ],
    ]);
  });

  it("treats extra pairs after a move as lines, and a relative move as relative", () => {
    expect(pathToRings("M0 0 10 0 10 10zm5 5 1 0 0 1z")).toEqual([
      [
        [0, 0],
        [10, 0],
        [10, 10],
      ],
      [
        [5, 5],
        [6, 5],
        [6, 6],
      ],
    ]);
  });

  it("drops rings too small to be shapes", () => {
    expect(pathToRings("M0,0L1,1Z")).toEqual([]);
  });

  it("fails on curves instead of merging them wrongly", () => {
    expect(() => pathToRings("M0,0C1,1,2,2,3,3Z")).toThrow('Unsupported path command "C"');
  });
});

describe("translatePath", () => {
  it("moves absolute coordinates and keeps relative steps", () => {
    expect(translatePath("M1,2l3,4L5,6H7V8h1v1z", 10, 20)).toBe("M11,22l3,4L15,26H17V28h1v1z");
  });

  it("moves a leading relative move, which is absolute", () => {
    expect(translatePath("m1,2l1,1zm3,3l1,1z", 10, 10)).toBe("m11,12l1,1zm3,3l1,1z");
  });

  it("keeps implicit repeated pairs", () => {
    expect(translatePath("M0,0 1,1", 1, 1)).toBe("M1,1 2,2");
  });

  it("fails on curves", () => {
    expect(() => translatePath("M0,0Q1,1,2,2", 1, 1)).toThrow("Unsupported");
  });
});

describe("polygonsToPath", () => {
  it("writes each ring as one closed sub-path, rounded to 2 decimals", () => {
    expect(
      polygonsToPath([
        [
          [
            [0, 0],
            [1.234, 0],
            [1, 1],
            [0, 0],
          ],
        ],
      ]),
    ).toBe("M0,0L1.23,0L1,1Z");
  });
});

describe("mergeUnits", () => {
  it("merges neighbours into one outline without their shared border", () => {
    expect(mergeUnits(["M0,0H10V10H0Z", "M10,0H20V10H10Z"])).toBe("M0,0L20,0L20,10L0,10Z");
  });

  it("fills hair-thin gaps between neighbours", () => {
    // Two units whose shared border doesn't quite meet leave a 4 x 0.5 gap
    const top = "M0,0H10V5H0Z";
    const bottom = "M0,5H3V5.5H7V5H10V10H0Z";
    expect(mergeUnits([top, bottom])).toBe("M0,0L10,0L10,10L0,10Z");
  });

  it("closes a crack between neighbours that opens onto the edge", () => {
    // The right unit's left side leans away, leaving a wedge open at the top:
    // without closing, the outline would run down it as a stray line.
    expect(mergeUnits(["M0,0H10V10H0Z", "M10.4,0H20V10H10Z"])).toBe("M0,0L20,0L20,10L0,10Z");
  });

  it("keeps the coast's concave corners exactly as drawn", () => {
    const lShape = "M0,0H10V5H5V10H0Z";
    expect(mergeUnits([lShape, "M10,0H20V5H10Z"])).toBe("M0,0L20,0L20,5L5,5L5,10L0,10Z");
  });

  it("keeps a hole only where a unit outside the zone fills it (an enclave)", () => {
    const withHole = "M0,0H10V10H0ZM3,3V7H7V3Z";
    const neighbour = "M10,0H20V10H10Z";
    const enclave = "M3,3H7V7H3Z";

    expect(pathToRings(mergeUnits([withHole, neighbour], [enclave]))).toHaveLength(2);
    expect(pathToRings(mergeUnits([withHole, neighbour]))).toHaveLength(1);
  });
});

describe("buildMap", () => {
  const spec: MapBuildSpec = {
    countryId: "XA",
    source: "fixture.svg",
    output: "out.svg",
    outlines: "out.json",
    drop: ["divider"],
    moves: [{ units: ["X-B"], dx: -100, dy: 0 }],
    frame: { units: ["X-B"], padding: 1 },
    margin: 2,
  };
  const source = [
    "<!-- source -->",
    "<svg>",
    '\t<path id="divider" d="M0,0H1V1Z"/>',
    '\t<path id="X-A" title="A" d="M0,0H10V10H0Z"/>',
    '\t<path id="X-B" title="B" d="M110,0h10v10h-10z"/>',
    '\t<path id="X-C" title="C" d="M10,0H20V10H10Z"/>',
    "</svg>",
  ].join("\n");

  it("drops and moves paths, and marks the file as generated", () => {
    const { svg } = buildMap(spec, source);

    expect(svg).not.toContain("divider");
    expect(svg).toContain('d="M10,0h10v10h-10z"');
    expect(svg).toContain("<!-- source -->\n<!-- Generated from fixture.svg");
  });

  it("merges the units of multi-unit zones, frames the inset, and fits the viewBox", () => {
    const { outlines } = buildMap(spec, source, [
      {
        id: "zones",
        name: "Zones",
        zones: [
          { name: "AC", units: ["X-A", "X-C"] },
          { name: "B", units: ["X-B"] },
        ],
      },
      { id: "units", name: "Units" },
    ]);

    expect(outlines).toEqual({
      viewBox: "-2 -3 25 16",
      views: { zones: { AC: "M0,0L20,0L20,10L0,10Z" } },
      neighbours: { zones: { AC: ["B"], B: ["AC"] } },
      insets: [{ x: 9, y: -1, width: 12, height: 12 }],
    });
  });

  it("fails on a zone unit that isn't on the map", () => {
    expect(() =>
      buildMap(spec, source, [
        {
          id: "zones",
          name: "Zones",
          zones: [{ name: "Bad", units: ["X-A", "X-Z"] }],
        },
      ]),
    ).toThrow('XA zones/Bad: no unit "X-Z"');
  });
});

// A crack: two points of one ring, far apart along it, that nearly touch with
// only a thin sliver between them. Drawn, it shows as a stray line.
function findCracks(ring: [number, number][]): string[] {
  const twiceArea = (points: [number, number][]) =>
    Math.abs(
      points.reduce((sum, [x, y], i) => {
        const [nx, ny] = points[(i + 1) % points.length];
        return sum + x * ny - nx * y;
      }, 0),
    );
  const along = [0];
  ring.forEach(([x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    along.push(along[i] + Math.hypot(nx - x, ny - y));
  });
  const perimeter = along[ring.length];
  const cracks: string[] = [];
  for (let i = 0; i < ring.length; i++) {
    for (let j = i + 2; j < ring.length; j++) {
      const inside = along[j] - along[i];
      if (Math.min(inside, perimeter - inside) < 3) continue;
      if (Math.hypot(ring[i][0] - ring[j][0], ring[i][1] - ring[j][1]) > 0.3) continue;
      const loop = ring.slice(i, j + 1);
      const rest = [...ring.slice(j), ...ring.slice(0, i + 1)];
      // Mean width of the loop cut off between the two points
      if (twiceArea(loop) / inside < 0.3 || twiceArea(rest) / (perimeter - inside) < 0.3) {
        cracks.push(`(${ring[i].join(", ")})`);
      }
    }
  }
  return cracks;
}

describe("findCracks (test helper)", () => {
  it("finds a crack running into a shape, and nothing in a plain square", () => {
    const crack: [number, number][] = [
      [0, 0],
      [10, 0],
      [10.1, 8],
      [10.2, 0],
      [20, 0],
      [20, 10],
      [0, 10],
    ];
    expect(findCracks(crack)).not.toEqual([]);
    expect(
      findCracks([
        [0, 0],
        [20, 0],
        [20, 10],
        [0, 10],
      ]),
    ).toEqual([]);
  });
});

// The generated files are checked in, so they must match what `pnpm maps:build`
// makes from the source SVG and the current views in the country data.
// Holes the merged outlines must keep, by view/zone: the unit of the enclave
const KNOWN_ENCLAVES: Record<string, Record<string, string[]>> = {
  ES: {
    // Treviño (Burgos) inside Álava
    "zones/North": ["ES-BU"],
    // Valle de Villaverde (Cantabria) inside Bizkaia, and Treviño
    "communities/Basque Country": ["ES-S", "ES-BU"],
    // A small piece of Madrid between Ávila and Segovia
    "communities/Castilla y Leon": ["ES-M"],
    // Rincón de Ademuz (Valencia) between Teruel and Cuenca
    "zones/Meseta": ["ES-V"],
  },
};
// The smallest separate piece of land an outline may have (an islet)
const MIN_PIECE_AREA = 5;
const polygonArea = (ring: [number, number][]) =>
  ring.reduce((sum, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    return sum + (x * ny - nx * y) / 2;
  }, 0);

describe.each(MAP_BUILDS)("generated map files for $countryId", (spec) => {
  const country = countries.find((c) => c.id === spec.countryId);
  const built = buildMap(spec, read(spec.source), country?.mapViews ?? []);

  it("have merged outlines with no cracks, no tiny pieces, and holes only at enclaves", () => {
    const unitRings = Object.fromEntries(
      [...built.svg.matchAll(/<path id="([^"]+)"[^>]* d="([^"]+)"/g)].map(([, id, d]) => [id, pathToRings(d)]),
    );
    const inRing = ([x, y]: [number, number], ring: [number, number][]) =>
      ring.reduce((inside, [ax, ay], i) => {
        const [bx, by] = ring[(i + 1) % ring.length];
        return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !inside : inside;
      }, false);
    // A hole is a ring inside another ring of the same outline; it should lie
    // over a unit of another zone, named here by the enclave's unit.
    const holesFound: Record<string, string[]> = {};
    for (const [viewId, zones] of Object.entries(built.outlines.views)) {
      for (const [zone, pathData] of Object.entries(zones)) {
        const rings = pathToRings(pathData);
        for (const ring of rings) {
          expect(findCracks(ring), `${viewId}/${zone} has a crack`).toEqual([]);
          const holeOf = rings.find((other) => other !== ring && inRing(ring[0], other));
          if (!holeOf) {
            expect(Math.abs(polygonArea(ring)), `${viewId}/${zone} has a tiny piece`).toBeGreaterThan(MIN_PIECE_AREA);
            continue;
          }
          const [cx, cy] = ring.reduce(([sx, sy], [x, y]) => [sx + x / ring.length, sy + y / ring.length], [0, 0]);
          // Even-odd over the unit's rings, so a unit's own holes don't count
          const enclave = Object.keys(unitRings).find(
            (unit) => unitRings[unit].filter((r) => inRing([cx, cy], r)).length % 2 === 1,
          );
          (holesFound[`${viewId}/${zone}`] ??= []).push(enclave ?? "nothing");
        }
      }
    }
    expect(holesFound).toEqual(KNOWN_ENCLAVES[spec.countryId] ?? {});
  });

  it("are up to date (run `pnpm maps:build` after changing the views or the source SVG)", () => {
    expect(read(spec.output) === built.svg, `${spec.output} is out of date`).toBe(true);
    expect(read(spec.outlines), `${spec.outlines} is out of date`).toBe(serializeOutlines(built.outlines));
  });
});
