import { expect, test } from "./fixtures";

const mapGroup = (page: import("@playwright/test").Page) =>
  page.getByRole("group", { name: /Interactive region map/ });

test("Spain opens on Zones and switches through all three views", async ({ page }) => {
  await page.goto("country/ES");
  const switcher = page.getByRole("group", { name: "Map view" });

  await expect(switcher.getByRole("radio", { name: "Zones" })).toBeChecked();
  await expect(mapGroup(page).getByRole("button")).toHaveCount(6);
  await expect(page.getByRole("listitem").filter({ hasText: "Ebro Valley" })).toBeVisible();

  await switcher.getByText("Communities").click();
  await expect(page).toHaveURL(/\?view=communities$/);
  await expect(mapGroup(page).getByRole("button")).toHaveCount(19);

  await switcher.getByText("Provinces").click();
  await expect(page).toHaveURL(/\?view=provinces$/);
  await expect(mapGroup(page).getByRole("button")).toHaveCount(52);
  await expect(page.getByText("Provinces view, 52 areas")).toBeAttached();

  await switcher.getByText("Zones").click();
  await expect(page).toHaveURL(/\?view=zones$/);
  await expect(mapGroup(page).getByRole("button")).toHaveCount(6);
});

test("clicking an area on the Spain map shows its name, and hover names the province", async ({ page }) => {
  await page.goto("country/ES");
  const meseta = page.getByRole("button", { name: "Select Meseta" });

  await meseta.click();

  await expect(meseta).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".region-detail-panel").getByRole("heading", { name: "Meseta" })).toBeVisible();

  await page.getByRole("button", { name: "Select North" }).locator(".region-shape").first().hover();
  await expect(page.locator(".region-map-hover")).toHaveText(/^North · /);
});

test("Spain's labels and Canaries inset stay inside the map", async ({ page }) => {
  for (const view of ["zones", "communities", "provinces"]) {
    await page.goto(`country/ES?view=${view}`);
    await expect(mapGroup(page)).toBeVisible();

    const outside = await page.locator(".region-map").evaluate((svg) => {
      const [minX, minY, width, height] = svg.getAttribute("viewBox")!.split(" ").map(Number);
      const inside = (box: DOMRect) =>
        box.x >= minX && box.y >= minY && box.x + box.width <= minX + width && box.y + box.height <= minY + height;
      return Array.from(svg.querySelectorAll<SVGGraphicsElement>(".region-label, .region-map-inset, .region-shape"))
        .filter((element) => getComputedStyle(element).display !== "none" && !inside(element.getBBox()))
        .map((element) => element.textContent || element.getAttribute("class"));
    });

    expect(outside, `${view}: elements outside the viewBox`).toEqual([]);
  }
});

test("on a phone, the name shown on keyboard focus stays on screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("country/ES");

  await page.getByRole("button", { name: "Select Mediterranean" }).focus();
  await page.keyboard.press("Enter");

  const hover = await page.locator(".region-map-hover").boundingBox();
  expect(hover!.x).toBeGreaterThanOrEqual(0);
  expect(hover!.x + hover!.width).toBeLessThanOrEqual(320);
});

test("Czechia's map still works, with no view switcher", async ({ page }) => {
  await page.goto("country/CZ");
  await expect(mapGroup(page)).toBeVisible();
  await expect(page.getByRole("group", { name: "Map view" })).toHaveCount(0);

  const praha = page.getByRole("button", { name: "Select Praha" });
  await praha.click();

  await expect(praha).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".region-detail-panel").getByRole("heading", { name: "Praha" })).toBeVisible();
});
