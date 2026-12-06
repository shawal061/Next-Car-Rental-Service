# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Versions 0.1.0 to 0.4.0 were reconstructed from the git history; each maps to one commit.

## [Unreleased]

## [0.5.0] - 2026-12-07

### Added
- "Show More" pagination: loads 10 more cars per click (needs a paid API plan; see README).
- `.env.example` documenting `RAPIDAPI_KEY` and `RAPIDAPI_PREMIUM`.
- ESLint 9 flat config (`eslint.config.mjs`) with `next/core-web-vitals`; `npm run lint` now runs without prompts.
- `.gitattributes` enforcing LF line endings.
- Manufacturer search offers the typed text as an option when nothing in the list matches.
- Filters show the value already in the URL after a reload.
- `CHANGELOG.md` and `FEATURES.md`; setup steps in the README.

### Changed
- Upgraded to Next.js 15.5 and React 19; the home page now awaits the async `searchParams`.
- Upgraded Headless UI to 2.2 and moved dropdown animations to its `transition` prop.
- Source moved into `src/` (`app`, `components`, `constants`, `types`, `utils`); `@/*` now maps to `src/*`.
- Image hosts are configured with `images.remotePatterns` (replaces deprecated `images.domains`).
- `npm run lint` runs `eslint .` (`next lint` is deprecated).
- The API request only sends filters that are set, and sends `limit` only when `RAPIDAPI_PREMIUM=true`.
- A new search or filter change starts again from the first page.
- Fields the free API plan withholds show as "N/A".
- Footer shows the current year automatically.

### Fixed
- Fuel and Year filters could not be selected (options were rendered inert by the Headless UI v1 `Transition` wrapper).
- Every search failed with HTTP 400 because the API now restricts `limit` to paid plans.
- "Show More" updated a `limits` parameter that nothing read, so it never loaded more cars.
- Search and filter URLs contained a stray space after `?`, which broke the first parameter.
- "Explore Cars" button did nothing; it now scrolls to the catalogue.
- Production build failed on an untyped `searchParams`.
- Manufacturer dropdown was unstyled (its options class was never applied) and could set `null`.
- Car images requested `angle=undefined`.
- API errors are now shown instead of crashing the page.
- Invalid `limit`/`year` values in the URL fall back to defaults.
- Typos in Tailwind classes broke styling: `-w-[1440px]`, `roundded-2xl`, `realtive`, `tarnsition`, `iems-center`, and the footer copyright-link class.
- Missing React `key` on car cards; `isDisabled` button prop was ignored; every car image loaded with `priority`.
- "Bussiness" typo in the footer.

### Removed
- Empty `Test.tsx` file.
- Mixed CRLF/LF line endings.

### Security
- The RapidAPI key is read from the `RAPIDAPI_KEY` environment variable instead of being hardcoded. The key in earlier commits must be treated as leaked and rotated.
- Upgrading to Next.js 15.5.29 resolves the Next.js 14 advisories, including a critical one.
- PostCSS bundled with Next.js is overridden to 8.5.x to fix several advisories; ESLint 9 replaces end-of-life ESLint 8. `npm audit` reports 0 vulnerabilities.

## [0.4.0] - 2024-08-29

### Added
- Fuel and year filters (`CustomFilter`) that update the URL query.
- Search by manufacturer and model (`SearchBar`), pushing the query into the URL.
- Home page reads filters from the URL and passes them to the API.
- `updateSearchParams` helper and filter prop types.

## [0.3.0] - 2024-08-27

### Added
- Car details modal (`CarDetails`) with the main image, three extra angles and every spec.
- `generateCarImageUrl` helper using the imagin.studio CDN, allowed in `next.config.mjs`.

## [0.2.0] - 2024-08-26

### Added
- Car catalogue fetched from the Cars by API-Ninjas API (`fetchCars`).
- Car cards (`CarCard`) with make, model, daily price, transmission, drive and mileage.
- Daily rental price calculation (`calculateCarRent`).
- Manufacturer combobox (`SearchManufacturer`) with type-ahead filtering.
- Headless UI dependency and shared prop types.

### Security
- A RapidAPI key was committed in `utils/index.ts` (removed in 0.5.0).

## [0.1.0] - 2024-08-26

### Added
- Next.js 14 app with Tailwind CSS and TypeScript.
- Navbar, Hero section and Footer with link groups.
- Reusable `CustomButton` component.
- Car manufacturer, year, fuel and footer-link constants.
- Icons and images in `public/`.

[Unreleased]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v0.5.0...HEAD
[0.5.0]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/shawal061/Next-Car-Rental-Service/releases/tag/v0.1.0
