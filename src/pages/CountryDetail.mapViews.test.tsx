import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "@/App";
import { countries } from "@/data/countries";

// Spain is the pilot country with map views: Zones (default), Communities
// (where the region cards belong) and Provinces.
const spain = countries.find((c) => c.id === "ES")!;
const zones = spain.mapViews!.find((view) => view.id === "zones")!.zones!;

// Shows the router's current URL, so tests can check what the page wrote to it.
function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname + location.search}</output>;
}

function renderSpain(path = "/country/ES") {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/", path]} initialIndex={1}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  );
  return { user };
}

const switcher = () => screen.getByRole("group", { name: "Map view" });
const radio = (name: string) => within(switcher()).getByRole("radio", { name });
const panel = () => screen.getByText(/^Region \d+ \/ \d+$/).closest("aside")!;
const location = () => screen.getByTestId("location").textContent;
const mapLoaded = () => screen.findByRole("group", { name: /Interactive region map/ });

describe("Country page map views (Spain)", () => {
  it("opens on the default view, Zones, with a radio per view", async () => {
    renderSpain();
    await mapLoaded();

    expect(
      within(switcher())
        .getAllByRole("radio")
        .map((r) => r.closest("label")!.textContent),
    ).toEqual(["Zones", "Communities", "Provinces"]);
    expect(radio("Zones")).toBeChecked();
    expect(screen.getAllByRole("button", { name: /^Select / })).toHaveLength(zones.length);
    expect(within(panel()).getByRole("heading", { name: "North" })).toBeInTheDocument();
  });

  it("switches views, writing ?view= without a new history entry", async () => {
    const { user } = renderSpain();
    await mapLoaded();

    await user.click(radio("Provinces"));

    expect(radio("Provinces")).toBeChecked();
    expect(location()).toBe("/country/ES?view=provinces");
    expect(await screen.findByRole("button", { name: "Select Lugo" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Select / })).toHaveLength(52);

    // replaceState: Back leaves the page instead of going back to Zones
    await user.click(screen.getByRole("button", { name: "←" }));
    expect(location()).toBe("/");
  });

  it("announces the new view in the map's live region", async () => {
    const { user } = renderSpain();
    await mapLoaded();

    await user.click(radio("Provinces"));

    expect(screen.getByText("Provinces view, 52 areas")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Select Lugo" }));
    expect(screen.getByText("Lugo selected")).toBeInTheDocument();
  });

  it("resets the selection when the view changes", async () => {
    const { user } = renderSpain();
    await mapLoaded();

    await user.click(screen.getByRole("button", { name: "Select South" }));
    expect(screen.getByText(`Region 5 / ${zones.length}`)).toBeInTheDocument();

    await user.click(radio("Communities"));

    expect(screen.getByText("Region 1 / 19")).toBeInTheDocument();
    expect(within(panel()).getByRole("heading", { name: "Andalusia" })).toBeInTheDocument();
  });

  it("moves between views with the arrow keys, and Tab enters on the selected view", async () => {
    const { user } = renderSpain("/country/ES?view=communities");
    await mapLoaded();

    // Tab enters the group on the checked radio: back from the map's first area
    screen.getAllByRole("button", { name: /^Select / })[0].focus();
    await user.tab({ shift: true });
    expect(radio("Communities")).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(radio("Provinces")).toBeChecked();
    expect(location()).toBe("/country/ES?view=provinces");

    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(radio("Zones")).toBeChecked();
    expect(radio("Zones")).toHaveFocus();

    // The radios share one tab stop: Tab leaves the group for the map
    await user.tab();
    expect(document.activeElement).toBe(await screen.findByRole("button", { name: "Select North" }));
  });

  it("reads the view from the URL on load", async () => {
    renderSpain("/country/ES?view=communities");
    await mapLoaded();

    expect(radio("Communities")).toBeChecked();
    expect(screen.getAllByRole("button", { name: /^Select / })).toHaveLength(19);
  });

  it("falls back to the default view for an unknown ?view=", async () => {
    renderSpain("/country/ES?view=counties");
    await mapLoaded();

    expect(radio("Zones")).toBeChecked();
    expect(screen.getAllByRole("button", { name: /^Select / })).toHaveLength(zones.length);
  });

  it("shows Navarra's note when the zone holding it is selected", async () => {
    const { user } = renderSpain();
    await mapLoaded();

    expect(screen.queryByText(/Mixed: the north/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Select Ebro Valley" }));

    expect(within(panel()).getByText(/Mixed: the north \(Pyrenean valleys/)).toBeInTheDocument();
    expect(within(panel()).getByText("Navarra:")).toBeInTheDocument();
  });

  it("shows a note shared by several provinces once, naming them together", async () => {
    const { user } = renderSpain();
    await mapLoaded();
    const pyrenean = "The north is Pyrenean: green valleys, stone villages, steep roofs.";

    await user.click(screen.getByRole("button", { name: "Select Ebro Valley" }));
    const ebroNotes = within(panel()).getAllByText(
      (_, element) => element?.classList.contains("region-detail-note") ?? false,
    );
    expect(ebroNotes.map((note) => note.textContent)).toEqual([
      expect.stringMatching(/^Navarra: Mixed: .* steep roofs\.$/),
      `Huesca: ${pyrenean}`,
    ]);

    screen.getByRole("button", { name: "Select Mediterranean" }).focus();
    await user.keyboard("{Enter}");
    const mediterraneanNotes = within(panel()).getAllByText(
      (_, element) => element?.classList.contains("region-detail-note") ?? false,
    );
    expect(mediterraneanNotes.map((note) => note.textContent)).toEqual([`Girona and Lleida: ${pyrenean}`]);
  });

  it("shows the legend in the Zones view only", async () => {
    const { user } = renderSpain();
    await mapLoaded();

    const legend = () => document.querySelector(".region-map-legend");
    expect(within(legend() as HTMLElement).getAllByRole("listitem")).toHaveLength(zones.length);

    await user.click(radio("Communities"));
    expect(legend()).toBeNull();
  });

  describe("region cards", () => {
    const card = (name: string) =>
      screen.getAllByRole("button").find((button) => within(button).queryByRole("heading", { level: 4, name }));

    it("select their community in the Communities view", async () => {
      const { user } = renderSpain("/country/ES?view=communities");
      await mapLoaded();

      await user.click(card("Galicia")!);

      expect(within(panel()).getByRole("heading", { name: "Galicia" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Select Galicia" })).toHaveAttribute("aria-pressed", "true");
      expect(within(panel()).getByText(spain.regions!.find((r) => r.name === "Galicia")!.cities!)).toBeInTheDocument();
    });

    it("are not selectable in the other views", async () => {
      renderSpain();
      await mapLoaded();

      expect(card("Galicia")).toBeUndefined();
      expect(screen.getByRole("heading", { level: 4, name: "Galicia" })).toBeInTheDocument();
    });

    it("leave Ceuta and Melilla with a name only", async () => {
      const { user } = renderSpain("/country/ES?view=communities");
      await mapLoaded();

      await user.click(screen.getByRole("button", { name: "Select Ceuta" }));

      expect(within(panel()).getByRole("heading", { name: "Ceuta" })).toBeInTheDocument();
      expect(panel().querySelector(".region-detail-description")).toBeNull();
      expect(screen.queryByRole("heading", { level: 4, name: "Ceuta" })).not.toBeInTheDocument();
    });
  });
});
