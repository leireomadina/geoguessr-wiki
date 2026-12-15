import type { Country } from "@/types/country";

// Skeleton only: metas and regions are still to be written from the Plonkit guide.
const country: Country = {
  id: "SN",
  name: "Senegal",
  continent: "Africa",
  // TODO: confirm the difficulty from personal experience (placeholder value).
  difficulty: "hard",
  drivingSide: "right",
  studyLinks: [
    { label: "Plonkit Guide", url: "https://www.plonkit.net/senegal" },
  ],
  // TODO: add metas from Plonkit, one entry per clue, e.g.
  // { label: "meta", value: "<clue>", tag: "easy" | "medium" | "hard" | "very_hard" },
  // The section stays hidden while this array is empty.
  meta: [],
  // TODO: add regions ({ name, icon?, cities?, description? }). While empty the
  // page shows a "Coming soon" card. If an interactive map is added later, each
  // name must match the region's `title` in the SVG (see README).
  regions: [],
};

export default country;
