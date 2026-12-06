# Next Car Rental

The website for a car rental business with its own fleet. Customers browse the cars, see the total
price for their dates, and send a booking request. The rental desk receives each request and confirms
it by email; payment happens at pickup.

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4 and Zod.

- **Fleet catalogue** with search, filters, sorting and pages, all kept in the URL so results can be
  shared, and usable without JavaScript.
- **Trip pricing**: pick dates once and every car shows its total, weekly discount included.
- **Booking requests** with live quotes, extras, validation in the browser and again on the server,
  spam protection, and delivery to any webhook (Slack, Zapier, Make, a CRM or your own API).
- **Production basics**: security headers, sitemap, social cards, 404 and error pages, accessible
  markup checked by automated tests.

See [FEATURES.md](FEATURES.md) for the full list and [CHANGELOG.md](CHANGELOG.md) for history.

## Getting started

Requires Node.js 22 or later (see `.nvmrc`).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Without `BOOKING_WEBHOOK_URL`, booking requests are printed in the
terminal, so you can try the whole flow locally.

## Environment variables

| Variable               | Required      | What it does                                                                                       |
| ---------------------- | ------------- | -------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | In production | Public URL of the site, used for canonical links, the sitemap and social cards. Set at build time. |
| `BOOKING_WEBHOOK_URL`  | In production | Where booking requests are POSTed as JSON. Without it, production refuses requests (and says so).  |

Variables are validated at startup in `src/env.ts`; a bad value stops the server with a clear message.

## Scripts

| Script             | Does                                                    |
| ------------------ | ------------------------------------------------------- |
| `npm run dev`      | Development server                                      |
| `npm run build`    | Production build                                        |
| `npm start`        | Serve the production build                              |
| `npm run check`    | Lint, type check, formatting check and unit tests       |
| `npm test`         | Unit and component tests (Vitest)                       |
| `npm run test:e2e` | Browser tests against the production build (Playwright) |
| `npm run format`   | Format every file with Prettier                         |

End-to-end tests need a build and a browser the first time:

```bash
npm run build
npx playwright install chromium
npm run test:e2e
```

They start the app and a stand-in webhook themselves, test on a desktop and a phone-sized screen, and
fail on any accessibility violation that axe can detect.

## Common changes

| To change                                     | Edit                    |
| --------------------------------------------- | ----------------------- |
| Business name, phone, email, hours            | `src/config/site.ts`    |
| Pickup points, time zone, currency            | `src/config/site.ts`    |
| Rental rules (age, deposit, discount, limits) | `src/config/site.ts`    |
| Cars and daily prices                         | `src/lib/fleet/data.ts` |
| Extras and their prices                       | `src/lib/pricing.ts`    |
| Colours and typeface                          | `src/app/globals.css`   |

Every car is validated when the app starts, so a typo in the fleet data fails the build rather than
showing a broken page.

## Deployment

Any host that runs Next.js works (Vercel, Netlify, a Node server, a container).

1. Set `NEXT_PUBLIC_SITE_URL` and `BOOKING_WEBHOOK_URL` in the host's settings.
2. Build with `npm run build` and start with `npm start`.
3. Send a test booking and check it arrives at the webhook.

The booking webhook receives one JSON object per request; the shape is the `BookingPayload` type in
`src/lib/booking/service.ts`. Prices in it are in cents and were calculated on the server.

## Project documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the code is organised and why
- [docs/HANDOVER.md](docs/HANDOVER.md): what the client needs to provide or confirm before launch
- [CONTRIBUTING.md](CONTRIBUTING.md): branches, commits, tests and pull requests
