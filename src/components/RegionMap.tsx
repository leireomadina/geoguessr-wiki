import React, { useLayoutEffect, useRef, useState } from "react";
import type { MapArea } from "@/data/mapViews";
import { assignNeighbourColors, assignRegionColors } from "@/data/regionColors";
import type { RegionMap as RegionMapData } from "@/types/regionMap";
import "@/styles/RegionMap.css";

interface RegionMapProps {
  map: RegionMapData;
  /** The id of the view the areas come from (for its display settings). */
  viewId: string;
  areas: MapArea[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  /** Shows a colour legend of the areas (beside the map on desktop, below on phones). */
  legend?: boolean;
  /** Whether the region cards select on this map (only mentioned in its label if so). */
  regionCards?: boolean;
  /** Shows each area's name on hover, not only for areas of several units. */
  hoverNames?: boolean;
  /** Replaces the "… selected" announcement, e.g. "Provinces view, 52 areas" after a view switch. */
  announcement?: string;
}

// Splits a path's `d` data into its sub-paths (each new sub-path starts with an M command).
const splitSubPaths = (pathData: string): string[] => {
  const subPaths: string[] = [];
  let currentSubPath = "";

  for (const char of pathData) {
    if ((char === "M" || char === "m") && currentSubPath) {
      subPaths.push(currentSubPath);
      currentSubPath = "";
    }
    currentSubPath += char;
  }

  if (currentSubPath) subPaths.push(currentSubPath);

  return subPaths;
};

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
  area: number;
}

// The smallest box holding all the given boxes.
const unionBox = (boxes: Box[]): Box | undefined => {
  if (boxes.length === 0) return undefined;
  if (boxes.length === 1) return boxes[0];
  const minX = Math.min(...boxes.map((box) => box.x));
  const minY = Math.min(...boxes.map((box) => box.y));
  const maxX = Math.max(...boxes.map((box) => box.x + box.width));
  const maxY = Math.max(...boxes.map((box) => box.y + box.height));
  const width = maxX - minX;
  const height = maxY - minY;
  return { x: minX, y: minY, width, height, area: width * height };
};

// Label layout tuning: how much of a shape's width a label may occupy before
// it is placed beside the shape instead, and the gap between shape and label.
const LABEL_FIT_RATIO = 0.85;
const LABEL_OFFSET_PX = 8;

// Gap between the pointer and the hover text, in CSS pixels.
const HOVER_OFFSET_PX = 14;

const RegionMap: React.FC<RegionMapProps> = ({
  map,
  viewId,
  areas,
  selectedIndex,
  onSelect,
  legend = false,
  regionCards = true,
  hoverNames = false,
  announcement,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState<{ text: string; x: number; y: number } | null>(null);

  const display = map.viewDisplay[viewId] ?? {};
  const labelsBesideShapes = display.labelsBesideShapes ?? map.labelsBesideShapes;
  const labelScale = display.labelScale ?? map.labelScale;
  const labelsOnPhones = display.labelsOnPhones ?? map.labelsOnPhones;
  const showLabels = display.labels ?? true;
  const neighbours = map.neighbours[viewId];

  // Positions each label automatically: centered on the area when it fits,
  // or placed beside the area when it is too small for the text.
  // An area's box comes from the main sub-path of each of its units: source
  // maps sometimes include tiny extra sub-paths (e.g. a dot in a corner) that
  // would drag the label off the actual region. The same boxes, one per area,
  // also drive the automatic fill colors, so adjacent areas never match.
  useLayoutEffect(() => {
    const svgElement = svgRef.current;
    if (!svgElement) return;

    // Dev-only consistency check: an area renders only when its units exist
    // on the map (by SVG <path title>, or id on maps keyed by id). A typo,
    // accent, or whitespace difference would otherwise drop the region
    // silently, so warn loudly in dev (tree-shaken from production builds).
    if (import.meta.env.DEV) {
      for (const area of areas) {
        if (area.units.length === 0) {
          console.warn(
            `[RegionMap] No map shape for region "${area.name}" - check that the SVG <path title> matches Region.name in the country data.`,
          );
        }
      }
      const drawnUnits = new Set(areas.flatMap((area) => area.units.map((unit) => unit.key)));
      for (const key of Object.keys(map.units)) {
        if (!drawnUnits.has(key)) {
          console.warn(
            `[RegionMap] Map shape "${key}" has no matching region in the country data.`,
          );
        }
      }
    }

    const viewBoxWidth = Number(map.viewBox.split(" ")[2]);
    const viewBoxMaxX = Number(map.viewBox.split(" ")[0]) + viewBoxWidth;

    const mainSubPathBox = (shapeElement: SVGPathElement): Box | undefined => {
      const pathData = shapeElement.getAttribute("d") ?? "";
      let largestBox: Box | undefined;

      for (const subPath of splitSubPaths(pathData)) {
        const measureElement = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        measureElement.setAttribute("d", subPath);
        svgElement.appendChild(measureElement);

        const bbox = measureElement.getBBox();
        measureElement.remove();

        const subPathBox = {
          x: bbox.x,
          y: bbox.y,
          width: bbox.width,
          height: bbox.height,
          area: bbox.width * bbox.height,
        };

        if (!largestBox || subPathBox.area > largestBox.area) {
          largestBox = subPathBox;
        }
      }

      return largestBox;
    };

    const areaGroups = Array.from(
      svgElement.querySelectorAll<SVGGElement>(".region-map-group"),
    );
    const shapesOf = (group: SVGGElement) =>
      Array.from(group.querySelectorAll<SVGPathElement>(".region-shape"));

    const areaBoxes = areaGroups.map((group) =>
      unionBox(
        shapesOf(group)
          .map(mainSubPathBox)
          .filter((box): box is Box => box !== undefined),
      ),
    );

    // Maps with generated neighbours (e.g. Spain's zones) colour from the real
    // borders, so touching areas get clearly different hues; the others from
    // overlapping boxes, as always.
    // With a legend, every area counts as every other's neighbour, so no two
    // legend entries share a hue.
    const areaNames = areaGroups.map((group) => group.dataset.area ?? "");
    const colourNeighbours =
      neighbours && legend
        ? Object.fromEntries(areaNames.map((name) => [name, areaNames.filter((other) => other !== name)]))
        : neighbours;
    const fillColors = colourNeighbours
      ? assignNeighbourColors(areaNames, colourNeighbours)
      : assignRegionColors(areaBoxes);

    for (let groupIndex = 0; groupIndex < areaGroups.length; groupIndex++) {
      const group = areaGroups[groupIndex];
      const labelElement = group.querySelector<SVGTextElement>(".region-label");
      const areaBox = areaBoxes[groupIndex];
      if (!areaBox) continue;

      const fill = fillColors[groupIndex] ?? "";
      for (const shapeElement of shapesOf(group)) shapeElement.style.fill = fill;
      const swatch = bodyRef.current?.querySelector<HTMLElement>(
        `[data-legend-area="${group.dataset.area}"]`,
      );
      if (swatch) swatch.style.background = fill;

      if (!labelElement) continue;

      // A label with a hand-picked position in the map config keeps it.
      if (labelElement.hasAttribute("data-fixed")) continue;

      // Show the label before measuring it: a label hidden on an earlier run
      // would otherwise measure 0 wide.
      labelElement.style.display = "";
      const labelBox = labelElement.getBBox();
      const centerX = areaBox.x + areaBox.width / 2;
      const centerY = areaBox.y + areaBox.height / 2;
      const labelFits = labelBox.width <= areaBox.width * LABEL_FIT_RATIO;
      labelElement.setAttribute("y", String(centerY));
      labelElement.setAttribute("dominant-baseline", "central");

      if (labelFits) {
        labelElement.setAttribute("x", String(centerX));
        labelElement.setAttribute("text-anchor", "middle");
      } else if (!labelsBesideShapes) {
        // Dense maps (e.g. Russia) hide a label that doesn't fit instead of
        // placing it beside the shape. The region stays selectable through
        // its card.
        labelElement.style.display = "none";
      } else if (
        areaBox.x + areaBox.width + LABEL_OFFSET_PX + labelBox.width <=
        viewBoxMaxX
      ) {
        labelElement.setAttribute(
          "x",
          String(areaBox.x + areaBox.width + LABEL_OFFSET_PX),
        );
        labelElement.setAttribute("text-anchor", "start");
      } else {
        labelElement.setAttribute("x", String(areaBox.x - LABEL_OFFSET_PX));
        labelElement.setAttribute("text-anchor", "end");
      }
    }
  }, [map, areas, labelsBesideShapes, neighbours, legend]);

  // Hover text for areas made of several units, e.g. "North · Lugo" (and,
  // with `hoverNames`, every area's name), next to the pointer inside the map.
  const showHover = (event: React.PointerEvent, text: string) => {
    const body = bodyRef.current;
    if (!body) return;
    const bounds = body.getBoundingClientRect();
    setHover({
      text,
      x: event.clientX - bounds.left + HOVER_OFFSET_PX,
      y: event.clientY - bounds.top + HOVER_OFFSET_PX,
    });
  };

  // On keyboard focus (and the focus a click gives), the area's name shows
  // over its centre, so every area is named without a pointer too.
  const showFocusHover = (group: SVGGElement, text: string) => {
    const body = bodyRef.current;
    if (!body) return;
    const bounds = body.getBoundingClientRect();
    const box = group.getBoundingClientRect();
    setHover({
      text,
      x: box.left + box.width / 2 - bounds.left,
      y: box.top + box.height / 2 - bounds.top,
    });
  };

  // Keeps the hover text inside the map, e.g. for an area at the right edge
  // of a phone screen.
  useLayoutEffect(() => {
    const span = hoverRef.current;
    const body = bodyRef.current;
    if (!hover || !span || !body) return;
    span.style.left = `${Math.max(0, Math.min(hover.x, body.clientWidth - span.offsetWidth))}px`;
    span.style.top = `${Math.max(0, Math.min(hover.y, body.clientHeight - span.offsetHeight))}px`;
  }, [hover]);

  const drawnAreas = areas.filter((area) => area.units.length > 0);
  const legendAreas = legend ? drawnAreas : [];

  return (
    <div
      ref={bodyRef}
      className={`region-map-body${legendAreas.length > 0 ? " region-map-body--legend" : ""}`}
    >
      <svg
        ref={svgRef}
        className={`region-map${labelsOnPhones ? "" : " region-map--no-phone-labels"}`}
        viewBox={map.viewBox}
        style={
          {
            "--region-label-scale": labelScale,
          } as React.CSSProperties
        }
        role="group"
        aria-label={`Interactive region map for ${drawnAreas.length} regions${regionCards ? " - use the region cards to select" : ""}`}
        onPointerLeave={() => setHover(null)}
      >
        {map.insets.map((inset, insetIndex) => (
          <rect
            key={insetIndex}
            className="region-map-inset"
            aria-hidden="true"
            x={inset.x}
            y={inset.y}
            width={inset.width}
            height={inset.height}
          />
        ))}
        {areas.map((area, areaIndex) => {
          if (area.units.length === 0) return null;

          const selected = areaIndex === selectedIndex;
          const grouped = area.units.length > 1;
          const hoverText = (unitName: string) =>
            grouped ? `${area.name} · ${unitName}` : area.name;
          const hasHover = grouped || hoverNames;

          return (
            <g
              key={area.name}
              data-area={area.name}
              role="button"
              tabIndex={0}
              aria-label={`Select ${area.name}`}
              aria-pressed={selected}
              onClick={() => onSelect(areaIndex)}
              onFocus={
                hasHover
                  ? (event) => showFocusHover(event.currentTarget, area.name)
                  : undefined
              }
              onBlur={hasHover ? () => setHover(null) : undefined}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(areaIndex);
                }
              }}
              className={`region-map-group${grouped ? " region-map-group--zone" : ""}${selected ? " selected" : ""}`}
            >
              {area.units.map((unit) => (
                <path
                  key={unit.key}
                  className={`region-shape${grouped ? " region-shape--inner" : ""}${selected ? " selected" : ""}`}
                  d={unit.d}
                  onPointerMove={
                    hasHover
                      ? (event) => showHover(event, hoverText(unit.name))
                      : undefined
                  }
                  onPointerLeave={hasHover ? () => setHover(null) : undefined}
                />
              ))}
              {grouped && area.outline && (
                <path className="region-outline" d={area.outline} />
              )}
              {!showLabels ? null : area.labelPosition ? (
                <text
                  className="region-label"
                  data-fixed=""
                  x={area.labelPosition.x}
                  y={area.labelPosition.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {area.label}
                </text>
              ) : (
                <text className="region-label">{area.label}</text>
              )}
            </g>
          );
        })}
      </svg>
      {hover && (
        <span ref={hoverRef} className="region-map-hover" aria-hidden="true">
          {hover.text}
        </span>
      )}
      {legendAreas.length > 0 && (
        <ul className="region-map-legend">
          {legendAreas.map((area) => (
            <li key={area.name} className="region-map-legend-item">
              <span
                className="region-map-legend-swatch"
                data-legend-area={area.name}
                aria-hidden="true"
              />
              {area.name}
            </li>
          ))}
        </ul>
      )}
      <span className="sr-only" aria-live="polite">
        {announcement ??
          (areas[selectedIndex] ? `${areas[selectedIndex].name} selected` : "")}
      </span>
    </div>
  );
};

export default RegionMap;
