# Features

Next Car Rental Service is a car catalogue built with Next.js 15, React 19, Tailwind CSS and Headless UI.
Car data comes from the [Cars by API-Ninjas](https://rapidapi.com/apininjas/api/cars-by-api-ninjas) API on RapidAPI;
car images come from the imagin.studio CDN. For the full history of changes, see [CHANGELOG.md](CHANGELOG.md).

## Pages and layout

| Feature | Where | Notes |
| --- | --- | --- |
| Navbar with logo and Sign In button | `src/components/Navbar.tsx` | Sign In is a placeholder with no action yet. |
| Hero section | `src/components/Hero.tsx` | "Explore Cars" scrolls smoothly to the catalogue. |
| Car catalogue | `src/app/page.tsx` | Server-rendered on each request from the URL query. |
| Footer with link groups | `src/components/Footer.tsx` | Links point to `/` as placeholders. |

## Search and filters

All search state lives in the URL, so results can be bookmarked and shared.

| Feature | Query parameter | Notes |
| --- | --- | --- |
| Manufacturer search | `manufacturer` | Type-ahead over 41 makes; free text is offered when nothing matches. |
| Model search | `model` | Free text. |
| Fuel filter | `fuel` | Gas or Electricity; "Fuel" clears it. |
| Year filter | `year` | 2015 to 2024; "Year" clears it. Defaults to 2024. |
| Pagination | `limit` | "Show More" adds 10 cars. Paid API plan only. |

A new search or filter change starts again from the first page. Filters show the value already in the URL after a reload.

## Cars

| Feature | Where | Notes |
| --- | --- | --- |
| Car card | `src/components/CarCard.tsx` | Make, model, daily price, transmission, drive and mileage. |
| Daily price | `calculateCarRent` in `src/utils/index.ts` | $50 base, plus mileage and age factors. |
| Details modal | `src/components/CarDetails.tsx` | Main image, three extra angles and every spec. |
| Car images | `generateCarImageUrl` in `src/utils/index.ts` | imagin.studio CDN, by make, model and year. |

## API plans

| | Free plan | Paid plan |
| --- | --- | --- |
| Cars per search | 1 | Up to `limit` |
| Mileage (city, highway, combined) | Shown as "N/A" | Shown |
| Price | Base and age only | Includes mileage |
| "Show More" | Hidden | Works |

Set `RAPIDAPI_PREMIUM=true` in `.env.local` only on a paid plan; the free plan rejects the `limit` parameter.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `RAPIDAPI_KEY`.
3. `npm run dev` and open http://localhost:3000

| Script | Does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build, including the type check |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint 9 with `next/core-web-vitals` |

## Project structure

```
.
├── public/           icons and images
├── src/
│   ├── app/          layout, home page, global styles
│   ├── components/   UI components (re-exported from index.ts)
│   ├── constants/    manufacturers, years, fuels, footer links
│   ├── types/        shared prop and data types
│   └── utils/        API client, price, image URL and URL-query helpers
├── .env.example      environment variables
├── CHANGELOG.md
└── FEATURES.md
```

## Known limitations

- The free API plan returns one car per search, so the catalogue shows a single result.
- Sign In, footer links, and the Privacy and Terms links are placeholders.
- No automated tests.
