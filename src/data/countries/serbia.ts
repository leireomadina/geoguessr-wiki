import type { Country } from "@/types/country";

const country: Country = {
  id: "RS",
  name: "Serbia",
  continent: "Europe",
  difficulty: "medium",
  drivingSide: "right",
  studyLinks: [
    { label: "Plonkit Guide", url: "https://www.plonkit.net/serbia" },
  ],
  meta: [
    { label: "meta", value: "Cyrillic and Latin script", tag: "easy" },
    { label: "meta", value: "Unique Serbian Cyrillic letters: Ђ ђ, Ћ ћ", tag: "medium" },
    { label: "meta", value: "Mosts bollards with red rectangle on one side", tag: "medium" },
    { label: "meta", value: "Warning yellow backgroudn signs (some)", tag: "medium" },
    { label: "meta", value: "Chevrons: black arrow on white background", tag: "medium" },
    { label: "meta", value: "B-profile guardrails", tag: "hard" },
    { label: "meta", value: "Car: 4 different colour trucks", tag: "medium" },
    { label: "meta", value: "Car: Gen 3 without antenna", tag: "medium" },
    { label: "meta", value: "Car: Gen 4 small cam (blur)", tag: "medium" },
    { label: "meta", value: "Hungarian bilingual signs (north)", tag: "easy" },
    { label: "meta", value: "Landscape: flat N, hilly centre, mountainous S & W", tag: "easy" },
  ],
  regions: [
    {
      name: "Vojvodina",
      icon: "🌻",
      cities: "Novi Sad, Subotica, Zrenjanin",
      description: "Flat northern plain with farmland and a strong Hungarian influence",
    },
    {
      name: "Belgrade",
      icon: "🏙️",
      cities: "Belgrade",
      description: "Capital at the confluence of the Sava and Danube",
    },
    {
      name: "Šumadija",
      icon: "🍎",
      cities: "Kragujevac, Jagodina, Kruševac, Smederevo",
      description: "Central hilly region with orchards and small towns",
    },
    {
      name: "Eastern Serbia",
      icon: "⛏️",
      cities: "Požarevac, Zaječar, Bor, Negotin",
      description: "Mountainous east with the Danube gorge and mining towns near the Romanian and Bulgarian borders",
    },
    {
      name: "Western Serbia",
      icon: "🏞️",
      cities: "Čačak, Užice, Valjevo, Šabac",
      description: "Mountainous region with rivers and Zlatibor",
    },
    {
      name: "Southern Serbia",
      icon: "🌶️",
      cities: "Niš, Leskovac, Vranje, Pirot",
      description: "Southern valleys and the Morava corridor",
    },
    {
      name: "Raška",
      icon: "🕌",
      cities: "Kraljevo, Novi Pazar, Tutin",
      description: "Southwestern highlands with Ottoman heritage",
    },
  ],
};

export default country;
