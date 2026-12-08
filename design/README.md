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
| **Components** | Every reusable piece of UI with its variants (see below) |
| **Pages** | Home, Europe and Czechia at Desktop 1440 and Mobile 390 in light, plus Home and Czechia desktop in dark |

### Themes

Variables have two theme axes:

- **mode**: `light`, `dark`
- **viewport**: `desktop` (1rem = 18px) and `mobile` (1rem = 16px, plus the `<=600px` rules)

Switch a frame's theme to see the other values.

### Components

| Component | Variants | Code |
| --- | --- | --- |
| Logo | | `Layout.tsx`, `Layout.css` |
| Nav Link | default, hover | `Layout.tsx`, `Layout.css` |
| Theme Toggle | light, dark | `ThemeToggle.tsx`, `Layout.css` |
| Header | | `Layout.tsx`, `Layout.css` |
| Footer | | `Layout.tsx`, `Layout.css` |
| Badge / ISO | | `CountryCard.tsx`, `CountryDetail.tsx`, `CountryCard.css`, `CountryDetail.css` |
| Badge / Side | right, left | `CountryCard.tsx`, `CountryDetail.tsx`, `CountryCard.css`, `CountryDetail.css` |
| Badge / Difficulty | easy, medium, hard, very hard | `CountryCard.tsx`, `CountryDetail.tsx`, `CountryCard.css`, `CountryDetail.css` |
| Badge / Plonkit link | default, hover | `CountryDetail.tsx`, `CountryDetail.css` |
| Continent Card | default, hover | `Home.tsx`, `Home.css` |
| Country Card | default, hover | `CountryCard.tsx`, `CountryCard.css` |
| Back Arrow | default, hover | `ContinentDetail.tsx`, `CountryDetail.tsx`, `ContinentDetail.css`, `CountryDetail.css` |
| Page Hero | | `Home.tsx`, `ContinentDetail.tsx`, `CountryDetail.tsx`, `Home.css`, `ContinentDetail.css`, `CountryDetail.css` |
| Search Input | default, focus, filled | `ContinentDetail.tsx`, `ContinentDetail.css` |
| Difficulty Filter | default, focus | `ContinentDetail.tsx`, `ContinentDetail.css` |
| No Results | | `ContinentDetail.tsx`, `ContinentDetail.css` |
| Region Card | default, hover, selected, placeholder | `RegionCard.tsx`, `CountryDetail.tsx`, `RegionCard.css`, `CountryDetail.css` |
| Region Detail Panel | | `CountryDetail.tsx`, `CountryDetail.css` |
| Section Heading | | `CountryDetail.tsx`, `CountryDetail.css` |
| Regions Toggle | open, closed | `CountryDetail.tsx`, `CountryDetail.css` |
| Resource Link | default, hover | `CountryDetail.tsx`, `CountryDetail.css` |
| Key Data Item | | `CountryDetail.tsx`, `CountryDetail.css` |
| Region Map / Czechia | desktop, phone | `RegionMap.tsx`, `RegionMap.css` (imported from production as editable shapes) |

Components live in `src/components/`, pages in `src/pages/`, and styles in `src/styles/`.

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
