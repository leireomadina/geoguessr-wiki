import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import RegionMap from "@/components/RegionMap";
import { countries } from "@/data/countries";
import { buildAreas, getMapViews } from "@/data/mapViews";
import { HUE_GROUPS } from "@/data/regionColors";
import { hasRegionMap, loadRegionMap } from "@/data/regionMaps";
import type { Region } from "@/types/country";

const country = countries.find((c) => hasRegionMap(c.id) && !c.mapViews && !!c.regions?.length)!;
const regions = country.regions!;
const map = (await loadRegionMap(country.id))!;

const spain = countries.find((c) => c.id === "ES")!;
const spainMap = (await loadRegionMap("ES"))!;
const spainView = (id: string) => spain.mapViews!.find((view) => view.id === id)!;

// jsdom reports a style colour as "rgb(r, g, b)"; the palette is in hex.
function rgbToHex(color: string) {
  const match = /rgb\((\d+), (\d+), (\d+)\)/.exec(color);
  if (!match) return color;
  return `#${match.slice(1).map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`;
}

function renderMap(selectedIndex = 0, mapRegions: Region[] = regions) {
  const onSelect = vi.fn();
  const view = getMapViews({ ...country, regions: mapRegions })[0];
  render(
    <RegionMap
      map={map}
      viewId={view.id}
      areas={buildAreas(map, view)}
      selectedIndex={selectedIndex}
      onSelect={onSelect}
      regionCards
    />,
  );
  return { onSelect, user: userEvent.setup() };
}

function renderSpain(viewId: string, props: Partial<ComponentProps<typeof RegionMap>> = {}) {
  const view = spainView(viewId);
  render(
    <RegionMap
      map={spainMap}
      viewId={view.id}
      areas={buildAreas(spainMap, view)}
      selectedIndex={0}
      onSelect={() => {}}
      legend={!!view.legend}
      regionCards={!!view.regionCards}
      hoverNames
      {...props}
    />,
  );
}

describe("RegionMap", () => {
  it("renders one selectable shape per region", () => {
    renderMap();

    for (const region of regions) {
      expect(screen.getByRole("button", { name: `Select ${region.name}` })).toBeInTheDocument();
    }
    expect(screen.getByRole("group", { name: /use the region cards to select/ })).toBeInTheDocument();
  });

  it("draws a single-unit region as one plain shape, as before map views", () => {
    renderMap();

    const group = screen.getByRole("button", { name: `Select ${regions[1].name}` });
    expect(group.querySelectorAll("path")).toHaveLength(1);
    expect(group.querySelector("path")).toHaveClass("region-shape", { exact: true });
  });

  it("marks only the selected region as pressed", () => {
    renderMap(1);

    const pressed = screen
      .getAllByRole("button")
      .filter((button) => button.getAttribute("aria-pressed") === "true");
    expect(pressed.map((button) => button.getAttribute("aria-label"))).toEqual([
      `Select ${regions[1].name}`,
    ]);
  });

  it("announces the selected region to screen readers", () => {
    renderMap(1);

    expect(screen.getByText(`${regions[1].name} selected`)).toBeInTheDocument();
  });

  it("calls onSelect with the region's index when a shape is clicked", async () => {
    const { onSelect, user } = renderMap();

    await user.click(screen.getByRole("button", { name: `Select ${regions[2].name}` }));

    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it.each(["{Enter}", " "])("calls onSelect when %j is pressed on a focused shape", async (key) => {
    const { onSelect, user } = renderMap();

    screen.getByRole("button", { name: `Select ${regions[2].name}` }).focus();
    await user.keyboard(key);

    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it("shows no hover text or legend on a map without views", () => {
    renderMap();

    const shape = screen.getByRole("button", { name: `Select ${regions[0].name}` }).querySelector("path")!;
    fireEvent.pointerMove(shape, { clientX: 10, clientY: 10 });

    expect(document.querySelector(".region-map-hover")).toBeNull();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("skips regions that have no shape on the map, warning in dev", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    renderMap(0, [...regions, { name: "Not on the map" }]);

    expect(screen.getAllByRole("button")).toHaveLength(regions.length);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"Not on the map"'));
    warn.mockRestore();
  });

  it("warns in dev about map shapes no region uses", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    renderMap(0, regions.slice(1));

    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`"${regions[0].name}" has no matching region`));
    warn.mockRestore();
  });
});

describe("RegionMap with zones (Spain)", () => {
  it("draws each zone as a group of its units with one merged outline", () => {
    renderSpain("zones");

    const north = screen.getByRole("button", { name: "Select North" });
    expect(north.querySelectorAll(".region-shape.region-shape--inner")).toHaveLength(9);
    expect(north.querySelectorAll(".region-outline")).toHaveLength(1);
    expect(screen.getAllByRole("button")).toHaveLength(6);
  });

  it("selects the whole zone", () => {
    renderSpain("zones", { selectedIndex: 1 });

    const zone = screen.getByRole("button", { name: "Select Ebro Valley" });
    expect(zone).toHaveAttribute("aria-pressed", "true");
    expect(zone).toHaveClass("selected");
    for (const shape of zone.querySelectorAll(".region-shape")) expect(shape).toHaveClass("selected");
  });

  it("shows the zone and the unit under the pointer, e.g. 'North · Lugo'", () => {
    renderSpain("zones");

    const lugo = screen
      .getByRole("button", { name: "Select North" })
      .querySelector(`path[d="${spainMap.units["ES-LU"].d}"]`)!;
    fireEvent.pointerMove(lugo, { clientX: 20, clientY: 30 });

    expect(screen.getByText("North · Lugo")).toBeInTheDocument();

    fireEvent.pointerLeave(lugo);
    expect(screen.queryByText("North · Lugo")).not.toBeInTheDocument();
  });

  it("shows a single unit's name on hover when asked", () => {
    renderSpain("provinces");

    const lugo = screen.getByRole("button", { name: "Select Lugo" }).querySelector("path")!;
    fireEvent.pointerMove(lugo, { clientX: 20, clientY: 30 });

    expect(document.querySelector(".region-map-hover")).toHaveTextContent("Lugo");
  });

  it("draws no labels in the Provinces view, but names a unit on keyboard focus", () => {
    renderSpain("provinces");

    expect(document.querySelectorAll(".region-label")).toHaveLength(0);

    fireEvent.focus(screen.getByRole("button", { name: "Select Lugo" }));
    expect(document.querySelector(".region-map-hover")).toHaveTextContent("Lugo");
  });

  it.each(["zones", "communities"])("gives touching areas different hues in the %s view", (viewId) => {
    renderSpain(viewId);

    const fillOf = (name: string) =>
      (document.querySelector(`[data-area="${CSS.escape(name)}"] .region-shape`) as SVGElement).style.fill;
    const hueOf = (name: string) => HUE_GROUPS[rgbToHex(fillOf(name))];
    for (const [area, touching] of Object.entries(spainMap.neighbours[viewId])) {
      for (const other of touching) expect(hueOf(other), `${area} / ${other}`).not.toBe(hueOf(area));
    }
  });

  it("lists the zones in a legend, in the Zones view only", () => {
    renderSpain("zones");

    const items = screen.getAllByRole("listitem").map((item) => item.textContent);
    expect(items).toEqual(spainView("zones").zones!.map((zone) => zone.name));
  });

  it("frames the Canaries inset with a decorative line", () => {
    renderSpain("provinces");

    const inset = document.querySelector(".region-map-inset")!;
    expect(inset).toHaveAttribute("aria-hidden", "true");
    expect(Number(inset.getAttribute("width"))).toBeGreaterThan(0);
  });

  it("doesn't mention region cards in a view without them", () => {
    renderSpain("provinces");

    expect(screen.getByRole("group", { name: "Interactive region map for 52 regions" })).toBeInTheDocument();
  });

  it("announces a given message instead of the selection", () => {
    renderSpain("provinces", { announcement: "Provinces view, 52 areas" });

    expect(screen.getByText("Provinces view, 52 areas")).toBeInTheDocument();
  });
});
