# geoguessr-wiki design file

The design file is made in [pen.dev](https://pen.dev). To view or edit it, open `design/geoguessr-wiki.pen` in pen.dev.

## Code is the source of truth

The design follows the code, never the other way round.

- Colour roles (light and dark) come from `src/index.css`.
- Sizes, borders and shadows come from `src/styles/*.css`.

When the CSS changes, update the `.pen` file to match.

## What is in the file

| Page | Contents |
| --- | --- |
| **Foundations** | Colours (light and dark), type scale, spacing, borders and shadows, breakpoints |
| **Components** | One board per code file, with each component and its variants (see below) |
| **Pages** | Home, Europe and Czechia at Desktop 1440 and Mobile 390 in light, plus Home and Czechia desktop in dark |

### Themes

Variables have two theme axes:

- **mode**: `light`, `dark`
- **viewport**: `desktop` (1rem = 18px) and `mobile` (1rem = 16px, plus the `<=600px` rules)

Switch a frame's theme to see the other values.

### Components

The Components page has one board per code file. Components live in `src/components/`, pages in `src/pages/`, and styles in `src/styles/`.

#### Component files

| Board | Components (variants) | Styles |
| --- | --- | --- |
| `Layout.tsx` | Logo; Nav Link (default, hover); Header; Footer | `Layout.css` |
| `ThemeToggle.tsx` | Theme Toggle (light, dark) | `Layout.css` |
| `CountryCard.tsx` | Country Card (default, hover); Badge / ISO; Badge / Side (right, left); Badge / Difficulty (easy, medium, hard, very hard) | `CountryCard.css` |
| `RegionCard.tsx` | Region Card (default, hover, selected, placeholder) | `RegionCard.css` |
| `RegionMap.tsx` | Region Map / Czechia (desktop, phone; imported from production as editable shapes) | `RegionMap.css` |

![Layout.tsx](images/design/components-layout.png)
![ThemeToggle.tsx](images/design/components-theme-toggle.png)
![CountryCard.tsx](images/design/components-country-card.png)
![RegionCard.tsx](images/design/components-region-card.png)
![RegionMap.tsx](images/design/components-region-map.png)

#### Parts written inside the pages

These parts are written inline in the page files. They are candidates to extract as components.

| Board | Parts (variants) | Styles |
| --- | --- | --- |
| `Home.tsx` | Continent Card (default, hover) | `Home.css` |
| `ContinentDetail.tsx` | Back Arrow (default, hover); Page Hero; Search Input (default, focus, filled); Difficulty Filter (default, focus); No Results | `ContinentDetail.css` |
| `CountryDetail.tsx` | Badge / Plonkit link (default, hover); Section Heading; Regions Toggle (open, closed); Region Detail Panel; Resource Link (default, hover); Key Data Item | `CountryDetail.css` |

Back Arrow and Page Hero are repeated in `CountryDetail.tsx`.

![Home.tsx](images/design/components-home.png)
![ContinentDetail.tsx](images/design/components-continent-detail.png)
![CountryDetail.tsx](images/design/components-country-detail.png)

## Explorations file

`design/geoguessr-wiki-explorations.pen` holds ideas, not approved designs. It has 4 Home redesigns, user flows, a continent page redesign and moodboards. The approved design is still `geoguessr-wiki.pen`.

Some parts look empty or may not load:

- **Moodboard photos** are left out because they are not ours. Their frames look empty.
- **Emoji images** (globe, car, roadworks) are left out because they are Apple's emoji. Their spots look empty too.
- **Lo-fi user flows** use a separate sketching library, `lofi-kit.lib.pen`. It is not in this repo, so those pieces may not load on another computer.

## Fonts

The repo has no font files.

- **Headings** use `system-ui` in production, which is SF Pro on a Mac. pen.dev can't use SF Pro, so Inter stands in for it.
- **Everything else** asks for "Inter", but no Inter file is loaded. Browsers fall back to Segoe UI, Roboto or Helvetica. On the owner's Mac that fallback is Roboto, so the design uses Roboto.

## Known pen.dev limits

- Emoji (the globe, the car, region icons) draw in one colour.
- Flags are images (`design/images/flags/`, public-domain PNGs from flagcdn.com) instead of emoji.
- pen.dev has no `text-transform`, so uppercase text is typed in uppercase.
- pen.dev has no CSS `border-box`, so paddings include the border width.
- Map labels lose their dark outline.
- Inter is wider than SF Pro, so Lithuania, Portugal and United Kingdom wrap on the phone Europe frame. In production, only United Kingdom wraps.

## Findings from production

These are not fixed here. They are listed for a later issue.

- **CSS leaks between pages.** All page CSS is bundled globally, so:
  - `CountryDetail.css` `.hero` (padding 1rem) and `.hero h1` (4rem) override `Home.css`. As a result, the Home title renders at 4rem, not 5rem.
  - `CountryDetail.css` `.iso-badge`, `.side-badge` and `.difficulty-badge` override `CountryCard.css`. As a result, country-card badges render large (1.2 to 1.5rem) instead of 0.75rem.
- **Inter is declared but never loaded.**
- **Leftover Vite starter styles.** `index.css` and `App.css` still hold unused starter styles (`#center`, `#next-steps`, `.counter`), and the purple `--accent` tokens are partly unused.

## Design compared with production

Each image shows the design export (left) next to a full-page production screenshot (right) at the same width.

- `images/design/`: the exports from pen.dev
- `images/production/`: screenshots of https://leireomadina.github.io/geoguessr-wiki/
- `images/compare/`: the side-by-side images below

### Home

![Home, desktop](images/compare/home-desktop.png)
![Home, mobile](images/compare/home-mobile.png)

### Europe

![Europe, desktop](images/compare/europe-desktop.png)
![Europe, mobile](images/compare/europe-mobile.png)

### Czechia

![Czechia, desktop](images/compare/czechia-desktop.png)
![Czechia, mobile](images/compare/czechia-mobile.png)

### Dark mode

![Home, desktop, dark](images/compare/home-desktop-dark.png)
![Czechia, desktop, dark](images/compare/czechia-desktop-dark.png)
