import type { Country } from "@/types/country";

const country: Country = {
  id: "SN",
  name: "Senegal",
  continent: "Africa",
  difficulty: "hard",
  drivingSide: "right",
  studyLinks: [
    { label: "Plonkit Guide", url: "https://www.plonkit.net/senegal" },
  ],
  meta: [
    { label: "meta", value: "Car: white or silver truck (Gen 4)", tag: "medium" },
    { label: "meta", value: "Car: Gen 3 with roof rack and visible right mirror", tag: "medium" },
    { label: "meta", value: "French road infrastructure", tag: "easy" },
    { label: "meta", value: "White bollards with red band", tag: "easy" },
    { label: "meta", value: "French language", tag: "easy" },
    { label: "meta", value: "Black lamps with solar panels", tag: "medium" },
    { label: "meta", value: "Yellow-orange taxis with black fenders", tag: "medium" },
    { label: "meta", value: "Town signs with thick pink outline", tag: "medium" },
  ],
  // The 14 administrative regions, roughly west to east. Descriptions follow
  // Plonkit's regional clues. If an interactive map is added later, each name
  // must match the region's `title` in the SVG (see README).
  regions: [
    {
      name: "Dakar",
      icon: "🏙️",
      cities: "Dakar, Pikine, Rufisque",
      description: "Dense capital on the Cap-Vert peninsula with taller, modern buildings",
    },
    {
      name: "Thiès",
      icon: "🏖️",
      cities: "Thiès, Mbour, Tivaouane",
      description: "Coastal resorts around Saly and the dry, hazy Forest of Thiès with orange dirt roads",
    },
    {
      name: "Louga",
      icon: "🏜️",
      cities: "Louga, Kébémer, Linguère",
      description: "Low vegetated dunes along the northwestern coast and dry savanna inland",
    },
    {
      name: "Diourbel",
      icon: "🕌",
      cities: "Diourbel, Touba, Mbacké",
      description: "Flat sandy plain with the only extensive rural coverage and Touba's Great Mosque",
    },
    {
      name: "Fatick",
      icon: "🌿",
      cities: "Fatick, Foundiougne",
      description: "Saloum River Delta with flat, slightly marshy land and low vegetation",
    },
    {
      name: "Kaolack",
      icon: "🥜",
      cities: "Kaolack, Nioro du Rip",
      description: "Flat, dry groundnut basin with sparse, short trees",
    },
    {
      name: "Kaffrine",
      icon: "🌳",
      cities: "Kaffrine, Koungheul",
      description: "Flat, arid savanna along the N1 heading east",
    },
    {
      name: "Saint-Louis",
      icon: "🌾",
      cities: "Saint-Louis, Richard Toll, Dagana, Podor",
      description: "Senegal River valley with irrigated rice fields and hazy, low-sun coverage on the N2",
    },
    {
      name: "Matam",
      icon: "☀️",
      cities: "Matam, Ourossogui, Kanel",
      description: "Flat desert under cloudless blue skies, with tall patches of bright yellow grass along the N3",
    },
    {
      name: "Tambacounda",
      icon: "🚂",
      cities: "Tambacounda, Bakel, Goudiry",
      description: "Dry eastern savanna with slight hills around Bakel and a railway alongside the N1",
    },
    {
      name: "Kédougou",
      icon: "⛰️",
      cities: "Kédougou, Saraya, Salémata",
      description: "Greener southeast with larger hills and hazy bushfire coverage towards Mali",
    },
    {
      name: "Kolda",
      icon: "🌅",
      cities: "Kolda, Vélingara",
      description: "Greener land south of The Gambia, with late-afternoon coverage on dirt roads near Vélingara",
    },
    {
      name: "Sédhiou",
      icon: "🌳",
      cities: "Sédhiou, Goudomp",
      description: "Lush inland Casamance south of The Gambia",
    },
    {
      name: "Ziguinchor",
      icon: "🌴",
      cities: "Ziguinchor, Bignona, Oussouye",
      description: "Tropical Casamance coast with palm trees",
    },
  ],
};

export default country;
