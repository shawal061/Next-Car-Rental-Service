# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Versions 0.1.0 to 0.4.0 were reconstructed from the git history; each maps to one commit.

## [Unreleased]

### Changed

- Dependabot proposes only minor and patch updates, grouped; major upgrades are planned by hand.

## [1.0.0] - 2026-12-07

A rebuild from a tutorial-based catalogue into a client-ready rental site. Nothing from the tutorial
remains: code, images, logo and icons are new, and the external cars API is gone.

### Added

- Booking requests: choose pickup and return points, dates and extras, see an itemised quote, and
  send the request. The server recalculates the price and POSTs the request to `BOOKING_WEBHOOK_URL`.
- Car pages at `/cars/[slug]` with specifications, included features and similar cars.
- Trip search on the home page: pick a pickup point and dates once, and every car shows the total.
- Catalogue search, filters (type, fuel, gearbox, seats, price), sorting and pages, kept in the URL
  and usable without JavaScript.
- Weekly discount, extras (full protection, additional driver, child seat) and a security deposit,
  all configured in one place.
- Our own fleet of 18 cars across six types, validated when the app starts.
- Side-profile drawings for each body type, painted in each car's colour.
- New visual identity based on road signage, with the Overpass typeface.
- 404, error and loading pages; sitemap, robots.txt, social card image and per-page metadata.
- Security headers, environment validation and spam protection on the booking form.
- Unit, component and end-to-end tests, with automated accessibility checks.
- GitHub Actions CI, Dependabot, a pull request template and a pre-commit hook.
- README, architecture guide, contributing guide and a client handover checklist.

### Changed

- Tailwind CSS 3 to 4, configured in CSS.
- Node.js 22 is now the minimum.

### Removed

- The Cars by API-Ninjas integration and `RAPIDAPI_KEY`; the fleet is now part of the site.
- Car images from the imagin.studio CDN, which used the tutorial author's account.
- Tutorial images, logo and icons, and the Headless UI dependency.

### Security

- No third-party API keys remain in the code or configuration.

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

[Unreleased]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v0.5.0...v1.0.0
[0.5.0]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/shawal061/Next-Car-Rental-Service/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/shawal061/Next-Car-Rental-Service/releases/tag/v0.1.0
