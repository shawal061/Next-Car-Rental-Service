# Architecture

## Overview

A Next.js App Router site with no database. The fleet is data in the repository; booking requests
are sent to a webhook. Pages are rendered on the server; the browser only runs JavaScript for the
interactive parts (date pickers, filters applying on change, the booking form, the mobile menu).

```
Browser ──► Next.js pages (server components)
              │
              ├── src/lib/fleet      fleet data, validation, search, sort, pages
              ├── src/lib/pricing    quotes in cents
              ├── src/lib/trip       dates and pickup point carried in the URL
              └── booking form ──► server action ──► src/lib/booking ──► webhook
```

## Folders

| Path                 | Holds                                                           |
| -------------------- | --------------------------------------------------------------- |
| `src/app`            | Routes, layout, metadata, sitemap, robots, error and 404 pages  |
| `src/components`     | UI. `ui/` holds the generic pieces (buttons, fields)            |
| `src/config/site.ts` | Every business detail and rental rule                           |
| `src/lib`            | Domain logic with no React in it, each module next to its tests |
| `src/env.ts`         | Environment variables, validated once, server-only              |
| `tests/e2e`          | Playwright tests and the mock webhook they use                  |

## Routes

| Route          | Rendering              | Notes                                                     |
| -------------- | ---------------------- | --------------------------------------------------------- |
| `/`            | Static, rebuilt hourly | Hourly so the date pickers' "today" stays current         |
| `/cars`        | Dynamic                | Reads filters and trip from the URL. Has a loading screen |
| `/cars/[slug]` | Dynamic                | Reads the trip from the URL to prefill the booking form   |

The catalogue lives in the `(list)` route group so its loading screen doesn't wrap car pages. If it
did, a missing car would stream a 200 response before it could return 404.

## Key decisions

**The fleet is code, behind a repository.** `src/lib/fleet/repository.ts` is the only module pages
use to read cars. Moving the fleet to a database or a headless CMS means rewriting that one file;
the functions it exports already have the shape a database query would need.

**Filters live in the URL.** Results can be bookmarked and shared, the back button works, and the
filter form is a plain GET form that works before JavaScript loads. Parsing is forgiving: values we
don't recognise are dropped, so an edited or outdated link never shows an error page.

**Money is integer cents.** Daily rates are stored in whole units for easy editing; every
calculation happens in cents, so totals never pick up floating-point errors. Formatting only happens
at the edge, in `formatMoney`.

**The server owns the price.** The browser shows a live quote, but the server action recalculates it
from the fleet data before sending anything. A tampered form can't change the price the business sees.

**Validation is shared.** One Zod schema (`src/lib/booking/schema.ts`) checks the booking form in the
browser for instant feedback and again on the server, so the rules can't drift apart. "Today" is
passed in rather than read from the clock, which keeps the rules testable, and it is today at the
rental desk (`siteConfig.timeZone`), not wherever the server happens to run.

**Booking logic doesn't know about Next.js.** `submitBooking` takes its dependencies (today's date,
how to deliver, how to make a reference) as arguments. The server action is a three-line adapter.
That makes the whole flow unit-testable, and switching from a webhook to email or a database means
writing a new `deliver` function.

**Failing loudly beats losing a customer.** Without a webhook, production refuses booking requests
and tells the customer to call, rather than accepting requests that go nowhere. Delivery failures are
logged with the booking reference.

**Spam.** A hidden field catches basic bots, which are shown a fake success so they don't adapt.
There is no rate limiting: on serverless hosts it needs a shared store such as Redis. Add it if spam
becomes a problem.

**Car pictures are drawings.** `CarIllustration` draws each body type in the car's colour. There are
no photos because the client has to supply photos of their own fleet (see the handover list). When
they do, replace the drawing with `next/image`.

## Styling

Tailwind CSS 4, configured in CSS (`src/app/globals.css`): colours, the typeface and two components
(`.road-sign`, `.lane-line`). The visual language comes from road signage: highway-sign green,
asphalt, concrete and lane-marking yellow, with Overpass, an open-source typeface derived from
highway sign lettering. Yellow is kept for the one action on the search sign and for focus outlines
on dark backgrounds.

## Testing

| Layer         | Tool                     | Covers                                                     |
| ------------- | ------------------------ | ---------------------------------------------------------- |
| Unit          | Vitest                   | Dates, pricing, filters, trip, booking rules and delivery  |
| Component     | Vitest + Testing Library | Car card prices and links, the quote breakdown             |
| End-to-end    | Playwright               | Search, filters, sorting, pages, booking, 404, mobile menu |
| Accessibility | axe in Playwright        | WCAG 2.1 A and AA rules on each main page                  |

CI (`.github/workflows/ci.yml`) runs all of it on every pull request.
